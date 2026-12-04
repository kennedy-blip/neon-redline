package com.neonredline.app.plugins;

import android.content.Context;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.os.VibratorManager;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * NEON-REDLINE — Native Android Vehicle Haptics Plugin
 * Generates VibrationEffect waveforms for RPM engine thrum, gear-shift kick,
 * curb rumble, tire-squeal buzz, and collision impact.
 */
@CapacitorPlugin(name = "EngineHaptic")
public class EngineHapticPlugin extends Plugin {

    private Vibrator vibrator;

    @Override
    public void load() {
        Context ctx = getContext();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            VibratorManager vm = (VibratorManager) ctx.getSystemService(Context.VIBRATOR_MANAGER_SERVICE);
            if (vm != null) {
                vibrator = vm.getDefaultVibrator();
            }
        } else {
            vibrator = (Vibrator) ctx.getSystemService(Context.VIBRATOR_SERVICE);
        }
    }

    private void playWaveform(long[] timings, int[] amplitudes) {
        if (vibrator == null || !vibrator.hasVibrator()) {
            return;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            VibrationEffect effect = VibrationEffect.createWaveform(timings, amplitudes, -1);
            vibrator.vibrate(effect);
        } else {
            vibrator.vibrate(timings[0]);
        }
    }

    @PluginMethod
    public void pulseEngineThrum(PluginCall call) {
        double rpmNorm = Math.max(0.0, Math.min(1.0, call.getDouble("rpmNorm", 0.3)));
        int amp = Math.max(18, Math.min(160, (int) (24 + rpmNorm * 120)));
        playWaveform(new long[]{0, 28}, new int[]{0, amp});
        call.resolve();
    }

    @PluginMethod
    public void triggerShiftKick(PluginCall call) {
        playWaveform(new long[]{0, 24, 14, 36}, new int[]{0, 210, 0, 140});
        call.resolve();
    }

    @PluginMethod
    public void triggerCurbRumble(PluginCall call) {
        playWaveform(new long[]{0, 18, 12, 18, 12, 18}, new int[]{0, 145, 0, 145, 0, 145});
        call.resolve();
    }

    @PluginMethod
    public void triggerTireSqueal(PluginCall call) {
        double slip = Math.max(0.0, Math.min(1.0, call.getDouble("slip", 0.5)));
        int amp = (int) (45 + slip * 130);
        playWaveform(new long[]{0, 40}, new int[]{0, amp});
        call.resolve();
    }

    @PluginMethod
    public void triggerCollisionImpact(PluginCall call) {
        double severity = Math.max(0.1, Math.min(1.0, call.getDouble("severity", 0.8)));
        int peak = (int) (130 + severity * 125);
        playWaveform(new long[]{0, 65, 22, 42}, new int[]{0, peak, 0, peak / 2});
        call.resolve();
    }
}
