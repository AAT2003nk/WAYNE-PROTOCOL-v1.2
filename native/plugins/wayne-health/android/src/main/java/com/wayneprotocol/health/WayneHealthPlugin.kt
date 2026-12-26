package com.wayneprotocol.health

import android.content.Intent
import androidx.activity.result.ActivityResult
import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.permission.HealthPermission
import androidx.health.connect.client.records.StepsRecord
import androidx.health.connect.client.request.AggregateRequest
import androidx.health.connect.client.time.TimeRangeFilter
import com.getcapacitor.JSArray
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.ActivityCallback
import com.getcapacitor.annotation.CapacitorPlugin
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch
import org.json.JSONObject
import java.time.Instant
import java.time.ZoneId

internal val stepPermissions = setOf(HealthPermission.getReadPermission(StepsRecord::class))

@CapacitorPlugin(name = "WayneHealth")
class WayneHealthPlugin : Plugin() {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private fun response(status: String) = JSObject().put("provider", "health-connect").put("status", status)
    private fun sdkStatus(): String = when (HealthConnectClient.getSdkStatus(context)) {
        HealthConnectClient.SDK_AVAILABLE -> "available"
        HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED -> "update-required"
        else -> "unavailable"
    }
    private suspend fun permissionStatus(): String {
        val status = sdkStatus()
        if (status != "available") return status
        val client = HealthConnectClient.getOrCreate(context)
        return if (client.permissionController.getGrantedPermissions().containsAll(stepPermissions)) "granted" else "not-granted"
    }

    @PluginMethod
    fun availability(call: PluginCall) {
        scope.launch {
            try { call.resolve(response(permissionStatus())) }
            catch (e: CancellationException) { throw e }
            catch (_: Exception) { call.resolve(response("error")) }
        }
    }

    @PluginMethod
    fun requestAccess(call: PluginCall) {
        scope.launch {
            try {
                when (val status = permissionStatus()) {
                    "not-granted" -> startActivityForResult(call, Intent(activity, HealthPermissionActivity::class.java), "accessResult")
                    else -> call.resolve(response(status))
                }
            } catch (e: CancellationException) { throw e }
            catch (_: Exception) { call.resolve(response("error")) }
        }
    }

    @ActivityCallback
    private fun accessResult(call: PluginCall?, result: ActivityResult) {
        // Re-read the actual OS permission, not the result code alone.
        call?.let { availability(it) }
    }

    @PluginMethod
    fun openHealthSettings(call: PluginCall) {
        try {
            if (sdkStatus() == "update-required") {
                val packageName = "com.google.android.apps.healthdata"
                val market = Intent(Intent.ACTION_VIEW, android.net.Uri.parse("market://details?id=" + packageName))
                try { activity.startActivity(market) }
                catch (_: Exception) { activity.startActivity(Intent(Intent.ACTION_VIEW, android.net.Uri.parse("https://play.google.com/store/apps/details?id=" + packageName))) }
            } else {
                activity.startActivity(Intent(HealthConnectClient.getHealthConnectSettingsAction()))
            }
            call.resolve(response("opened"))
        } catch (_: Exception) { call.resolve(response("error")) }
    }

    @PluginMethod
    fun readSteps(call: PluginCall) {
        scope.launch {
            try {
                val status = permissionStatus()
                if (status != "granted") { call.resolve(response(status)); return@launch }
                val client = HealthConnectClient.getOrCreate(context)
                val now = Instant.now()
                val zone = ZoneId.systemDefault()
                val day = now.atZone(zone).toLocalDate()
                val days = JSArray()
                for (offset in 6 downTo 0) {
                    val date = day.minusDays(offset.toLong())
                    val start = date.atStartOfDay(zone).toInstant()
                    val end = minOf(date.plusDays(1).atStartOfDay(zone).toInstant(), now)
                    val value = if (start < end) client.aggregate(
                        AggregateRequest(metrics = setOf(StepsRecord.COUNT_TOTAL),
                            timeRangeFilter = TimeRangeFilter.between(start, end))
                    )[StepsRecord.COUNT_TOTAL] else null
                    // Aggregation follows Health Connect's source priorities.
                    // A missing value is null, not an invented count of zero.
                    days.put(JSObject().put("date", date.toString()).put("steps", value ?: JSONObject.NULL))
                }
                call.resolve(response("ok").put("days", days).put("timeZone", zone.id))
            } catch (e: CancellationException) { throw e }
            catch (_: SecurityException) { call.resolve(response("not-granted")) }
            catch (_: Exception) { call.resolve(response("error")) }
        }
    }
    override fun handleOnDestroy() {
        scope.cancel()
        super.handleOnDestroy()
    }
}
