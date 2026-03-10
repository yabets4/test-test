package com.employeeportal.attendance;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.util.Log;

public class BootReceiver extends BroadcastReceiver {
    private static final String TAG = "BootReceiver";

    @Override
    public void onReceive(Context context, Intent intent) {
        if (Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())) {
            Log.i(TAG, "Device rebooted. Re-registering geofences...");
            
            // In a real app, we'd fetch the last known office location from 
            // SharedPreferences and call the GeofenceHelper to re-register.
            // For now, we trigger the background service to check state.
            Intent serviceIntent = new Intent(context, AttendanceUploadService.class);
            serviceIntent.putExtra("event_type", "reboot_sync");
            context.startForegroundService(serviceIntent);
        }
    }
}
