package com.employeeportal.attendance;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Intent;
import android.os.IBinder;
import android.util.Log;
import androidx.core.app.NotificationCompat;
import okhttp3.*;
import org.json.JSONObject;
import java.io.IOException;

public class AttendanceUploadService extends Service {
    private static final String TAG = "AttendanceService";
    private static final String API_URL = "https://your-api-domain.com/hr/self/attendance/signal";

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String eventType = intent.getStringExtra("event_type");
        long timestamp = intent.getLongExtra("timestamp", System.currentTimeMillis());

        startForeground(1, createNotification("Updating attendance..."));

        uploadSignal(eventType, timestamp);

        return START_NOT_STICKY;
    }

    private void uploadSignal(String event, long ts) {
        OkHttpClient client = new OkHttpClient();
        
        try {
            JSONObject json = new JSONObject();
            json.put("event", event);
            json.put("method", "gps_native");
            json.put("device_created_at", new java.text.SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'").format(new java.util.Date(ts)));
            // Coordinates would be fetched here or passed from receiver

            RequestBody body = RequestBody.create(json.toString(), MediaType.parse("application/json; charset=utf-8"));
            Request request = new Request.Builder()
                .url(API_URL)
                .post(body)
                .addHeader("Authorization", "Bearer " + getStoredToken()) // Implementation for getting saved JWT
                .build();

            client.newCall(request).enqueue(new Callback() {
                @Override
                public void onFailure(Call call, IOException e) {
                    Log.e(TAG, "Failed to upload signal", e);
                    stopSelf();
                }

                @Override
                public void onResponse(Call call, Response response) throws IOException {
                    Log.i(TAG, "Signal uploaded: " + response.code());
                    stopSelf();
                }
            });
        } catch (Exception e) {
            Log.e(TAG, "JSON error", e);
            stopSelf();
        }
    }

    private Notification createNotification(String text) {
        String channelId = "attendance_channel";
        NotificationManager manager = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(channelId, "Attendance Tracking", NotificationManager.IMPORTANCE_LOW);
            manager.createNotificationChannel(channel);
        }

        return new NotificationCompat.Builder(this, channelId)
            .setContentTitle("Attendance System")
            .setContentText(text)
            .setSmallIcon(android.R.drawable.ic_menu_mylocation)
            .build();
    }

    private String getStoredToken() {
        // This would read from EncryptedSharedPreferences shared with the React Native side
        return "DYNAMIC_TOKEN_HERE";
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }
}
