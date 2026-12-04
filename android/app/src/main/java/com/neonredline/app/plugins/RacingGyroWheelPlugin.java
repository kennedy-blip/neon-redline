package com.neonredline.app.plugins;

import android.content.Context;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * NEON-REDLINE — 200 Hz Native Android Gyro Tilt-to-Steer Plugin
 * Uses Sensor.TYPE_GAME_ROTATION_VECTOR with neutral calibration & low-pass smoothing.
 */
@CapacitorPlugin(name = "RacingGyroWheel")
public class RacingGyroWheelPlugin extends Plugin implements SensorEventListener {

    private SensorManager sensorManager;
    private Sensor gameRotationSensor;
    private final float[] rotationMatrix = new float[9];
    private final float[] orientationAngles = new float[3];

    private boolean listening = false;
    private float neutralRollRad = 0.0f;
    private float smoothedSteer = 0.0f;
    private float lastRawRollRad = 0.0f;
    private static final float SMOOTH_ALPHA = 0.28f;
    private static final float MAX_TILT_RAD = 0.62f; // ~35.5 deg full steering lock

    @Override
    public void load() {
        sensorManager = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
        if (sensorManager != null) {
            gameRotationSensor = sensorManager.getDefaultSensor(Sensor.TYPE_GAME_ROTATION_VECTOR);
        }
    }

    @PluginMethod
    public void startGyroWheel(PluginCall call) {
        if (sensorManager == null || gameRotationSensor == null) {
            JSObject res = new JSObject();
            res.put("active", false);
            res.put("reason", "TYPE_GAME_ROTATION_VECTOR unavailable");
            call.resolve(res);
            return;
        }
        if (!listening) {
            // 5000 microseconds = 200 Hz sensor sampling
            sensorManager.registerListener(this, gameRotationSensor, 5000);
            listening = true;
        }
        JSObject res = new JSObject();
        res.put("active", true);
        res.put("sampleRateHz", 200);
        call.resolve(res);
    }

    @PluginMethod
    public void stopGyroWheel(PluginCall call) {
        if (sensorManager != null && listening) {
            sensorManager.unregisterListener(this);
            listening = false;
        }
        call.resolve();
    }

    @PluginMethod
    public void calibrateNeutral(PluginCall call) {
        neutralRollRad = lastRawRollRad;
        JSObject res = new JSObject();
        res.put("neutralRollRad", neutralRollRad);
        call.resolve(res);
    }

    @Override
    public void onSensorChanged(SensorEvent event) {
        if (event.sensor.getType() != Sensor.TYPE_GAME_ROTATION_VECTOR) {
            return;
        }
        SensorManager.getRotationMatrixFromVector(rotationMatrix, event.values);
        SensorManager.getOrientation(rotationMatrix, orientationAngles);

        // Landscape steering tilt uses pitch/roll depending on orientation
        lastRawRollRad = orientationAngles[1];
        float delta = lastRawRollRad - neutralRollRad;
        float normalized = Math.max(-1.0f, Math.min(1.0f, delta / MAX_TILT_RAD));
        smoothedSteer = smoothedSteer + SMOOTH_ALPHA * (normalized - smoothedSteer);

        JSObject payload = new JSObject();
        payload.put("steer", smoothedSteer);
        payload.put("rawRollRad", lastRawRollRad);
        payload.put("timestampNs", event.timestamp);
        notifyListeners("gyroSteerUpdate", payload);
    }

    @Override
    public void onAccuracyChanged(Sensor sensor, int accuracy) {
        // No-op
    }
}
