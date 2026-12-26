package com.wayneprotocol.health

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.health.connect.client.PermissionController

class HealthPermissionActivity : ComponentActivity() {
    private val request = registerForActivityResult(PermissionController.createRequestPermissionResultContract()) { granted ->
        setResult(if (granted.containsAll(stepPermissions)) RESULT_OK else RESULT_CANCELED)
        finish()
    }
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        if (savedInstanceState == null) {
            try { request.launch(stepPermissions) }
            catch (_: Exception) { setResult(RESULT_CANCELED); finish() }
        }
    }
}
