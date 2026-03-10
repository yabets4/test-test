package com.employeeportal.attendance;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.util.Log;
import com.google.android.gms.location.Geofence;
import com.google.android.gms.location.GeofencingEvent;
import java.util.List;

public class GeofenceBroadcastReceiver extends BroadcastReceiver {
    private static final String TAG = "GeofenceReceiver";

    @Override
    public void onReceive(Context context, Intent intent) {
        GeofencingEvent geofencingEvent = GeofencingEvent.fromIntent(intent);
        if (geofencingEvent.hasError()) {
            Log.e(TAG, "Geofencing error: " + geofencingEvent.getErrorCode());
            return;
        }

        int geofenceTransition = geofencingEvent.getGeofenceTransition();

        if (geofenceTransition == Geofence.GEOFENCE_TRANSITION_ENTER ||
            geofenceTransition == Geofence.GEOFENCE_TRANSITION_EXIT) {

            String transitionType = (geofenceTransition == Geofence.GEOFENCE_TRANSITION_ENTER) ? "enter" : "exit";
            Log.i(TAG, "Geofence transition detected: " + transitionType);

            // Trigger Background Service to notify backend
            Intent serviceIntent = new Intent(context, AttendanceUploadService.class);
            serviceIntent.putExtra("event_type", transitionType);
            serviceIntent.putExtra("timestamp", System.currentTimeMillis());
            context.startForegroundService(serviceIntent);
        }
    }
}
