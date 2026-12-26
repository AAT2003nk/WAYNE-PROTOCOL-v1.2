package com.wayneprotocol.health;

import android.Manifest;
import android.app.Activity;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Android-only features. All file selection and permissions are user initiated. */
@CapacitorPlugin(name = "WayneDevice", permissions = {
    @Permission(alias = "camera", strings = {Manifest.permission.CAMERA}),
    @Permission(alias = "notifications", strings = {Manifest.permission.POST_NOTIFICATIONS})
})
public class WayneDevicePlugin extends Plugin {
    private static final int MAX_BACKUP = 15 * 1024 * 1024;
    private static final String CHANNEL = "wayne_reminders_v1";
    private final ExecutorService io = Executors.newSingleThreadExecutor();

    private JSObject status(String value) { JSObject obj = new JSObject(); obj.put("status", value); return obj; }
    private String camera() {
        PermissionState s = getPermissionState("camera");
        if (s == PermissionState.GRANTED) return "granted";
        if (s == PermissionState.DENIED) return "denied";
        return "prompt";
    }
    @PluginMethod public void cameraStatus(PluginCall call) { call.resolve(status(camera())); }
    @PluginMethod public void requestCamera(PluginCall call) {
        if (getPermissionState("camera") == PermissionState.GRANTED) call.resolve(status("granted"));
        else requestPermissionForAlias("camera", call, "cameraResult");
    }
    @PermissionCallback private void cameraResult(PluginCall call) { if (call != null) call.resolve(status(camera())); }

    @PluginMethod public void openAppSettings(PluginCall call) {
        try {
            getActivity().startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                Uri.fromParts("package", getContext().getPackageName(), null)));
            call.resolve(status("opened"));
        } catch (Exception e) { call.resolve(status("error")); }
    }

    private NotificationManager manager() {
        return getContext().getSystemService(NotificationManager.class);
    }
    private void createChannel() {
        NotificationChannel c = new NotificationChannel(CHANNEL, "Recordatorios de Wayne Protocol", NotificationManager.IMPORTANCE_DEFAULT);
        c.setDescription("Avisos opcionales del diario");
        c.setLockscreenVisibility(Notification.VISIBILITY_PRIVATE);
        manager().createNotificationChannel(c);
    }
    private String notificationState() {
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notifications") != PermissionState.GRANTED) {
            return getPermissionState("notifications") == PermissionState.DENIED ? "denied" : "prompt";
        }
        if (!manager().areNotificationsEnabled()) return "denied";
        NotificationChannel c = manager().getNotificationChannel(CHANNEL);
        return c != null && c.getImportance() == NotificationManager.IMPORTANCE_NONE ? "denied" : "granted";
    }
    @PluginMethod public void notificationStatus(PluginCall call) { call.resolve(status(notificationState())); }
    @PluginMethod public void requestNotifications(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notifications") != PermissionState.GRANTED) {
            requestPermissionForAlias("notifications", call, "notificationsResult");
        } else {
            createChannel();
            call.resolve(status(notificationState()));
        }
    }
    @PermissionCallback private void notificationsResult(PluginCall call) {
        if (call != null) { createChannel(); call.resolve(status(notificationState())); }
    }
    @PluginMethod public void showReminder(PluginCall call) {
        if (!"granted".equals(notificationState())) { call.resolve(status("denied")); return; }
        try {
            createChannel();
            Intent launch = getContext().getPackageManager().getLaunchIntentForPackage(getContext().getPackageName());
            Notification.Builder n = new Notification.Builder(getContext(), CHANNEL)
                .setSmallIcon(R.drawable.ic_wayne_notification).setContentTitle("Wayne Protocol")
                .setContentText("Tu diario está disponible cuando quieras registrar tu progreso.")
                .setVisibility(Notification.VISIBILITY_PRIVATE).setAutoCancel(true);
            if (launch != null) {
                PendingIntent open = PendingIntent.getActivity(getContext(), 0, launch,
                    PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                n.setContentIntent(open);
            }
            manager().notify(410, n.build());
            call.resolve(status("sent"));
        } catch (SecurityException e) { call.resolve(status("denied")); }
        catch (Exception e) { call.resolve(status("error")); }
    }

    @PluginMethod public void exportBackup(PluginCall call) {
        String json = call.getString("json");
        if (json == null || json.length() == 0 || json.getBytes(StandardCharsets.UTF_8).length > MAX_BACKUP) {
            call.reject("Copia vacía o demasiado grande"); return;
        }
        // Never allow an arbitrary path passed by JavaScript.
        String name = call.getString("name", "wayne-protocol-backup.json");
        if (!name.matches("wayne-protocol-backup(?:-[0-9]{4}-[0-9]{2}-[0-9]{2})?\\.json")) name = "wayne-protocol-backup.json";
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
            .setType("application/json").putExtra(Intent.EXTRA_TITLE, name);
        try { startActivityForResult(call, intent, "writeBackup"); }
        catch (Exception e) { call.reject("No hay selector de documentos"); }
    }
    @ActivityCallback private void writeBackup(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Uri uri = result.getData() == null ? null : result.getData().getData();
        if (result.getResultCode() != Activity.RESULT_OK || uri == null) { call.resolve(status("cancelled")); return; }
        if (!"content".equals(uri.getScheme())) { call.reject("Documento no válido"); return; }
        io.execute(() -> {
            try (OutputStream out = getContext().getContentResolver().openOutputStream(uri, "wt")) {
                if (out == null) throw new IllegalStateException("Sin acceso");
                out.write(call.getString("json", "").getBytes(StandardCharsets.UTF_8));
                out.flush();
            } catch (Exception e) { call.reject("No se pudo guardar la copia"); return; }
            call.resolve(status("saved"));
        });
    }

    @PluginMethod public void importBackup(PluginCall call) {
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*")
            .putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"application/json", "text/plain", "application/octet-stream"});
        try { startActivityForResult(call, intent, "readBackup"); }
        catch (Exception e) { call.reject("No hay selector de documentos"); }
    }
    @ActivityCallback private void readBackup(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Uri uri = result.getData() == null ? null : result.getData().getData();
        if (result.getResultCode() != Activity.RESULT_OK || uri == null) { call.resolve(status("cancelled")); return; }
        if (!"content".equals(uri.getScheme())) { call.reject("Documento no válido"); return; }
        io.execute(() -> {
            try (InputStream in = getContext().getContentResolver().openInputStream(uri);
                 ByteArrayOutputStream out = new ByteArrayOutputStream()) {
                if (in == null) throw new IllegalStateException("Sin acceso");
                byte[] buffer = new byte[8192];
                int n;
                while ((n = in.read(buffer)) != -1) {
                    if (out.size() + n > MAX_BACKUP) throw new IllegalArgumentException("Copia demasiado grande");
                    out.write(buffer, 0, n);
                }
                String json = StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(out.toByteArray())).toString();
                JSObject answer = status("selected"); answer.put("json", json); call.resolve(answer);
            } catch (Exception e) { call.reject("No se pudo abrir la copia"); }
        });
    }
    @Override protected void handleOnDestroy() { io.shutdown(); super.handleOnDestroy(); }
}
