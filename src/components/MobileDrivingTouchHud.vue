<template>
  <div class="mobile-touch-overlay">
    <!-- Left Side Steering / Drift Zone -->
    <div class="touch-left-zone">
      <div class="steer-mode-pills">
        <button
          v-for="mode in steerModes"
          :key="mode.id"
          class="mode-mini-pill tactile-btn"
          :class="{ active: steerMode === mode.id }"
          @click="$emit('update:steerMode', mode.id)"
        >
          {{ mode.label }}
        </button>
      </div>

      <!-- Mode 0: Classic Asphalt Tap Controls (Left-Side Steer Arrows + Big Drift / 360°) -->
      <div v-if="steerMode === 'asphalt'" class="asphalt-left-cluster">
        <div class="arrow-pads">
          <button
            class="arrow-btn glass-panel tactile-btn"
            @pointerdown.prevent="arrowSteer = -1"
            @pointerup="arrowSteer = 0"
            @pointerleave="arrowSteer = 0"
            @pointercancel="arrowSteer = 0"
          >
            ◀
          </button>
          <button
            class="arrow-btn glass-panel tactile-btn"
            @pointerdown.prevent="arrowSteer = 1"
            @pointerup="arrowSteer = 0"
            @pointerleave="arrowSteer = 0"
            @pointercancel="arrowSteer = 0"
          >
            ▶
          </button>
        </div>
        <div class="asphalt-drift-row">
          <button
            class="asphalt-pad drift glass-panel tactile-btn"
            :class="{ pressed: brakeActive }"
            @pointerdown.prevent="setAction('brake', true)"
            @pointerup="setAction('brake', false)"
            @pointerleave="setAction('brake', false)"
            @pointercancel="setAction('brake', false)"
          >
            DRIFT / BRAKE
          </button>
          <button
            class="asphalt-pad spin glass-panel tactile-btn"
            @pointerdown.prevent="$emit('trigger-360')"
          >
            🌀 360°
          </button>
        </div>
      </div>

      <!-- Mode 1: On-Screen Spring-Self-Centering Steering Wheel -->
      <div
        v-else-if="steerMode === 'wheel'"
        ref="wheelEl"
        class="virtual-wheel glass-panel"
        :style="{ transform: `rotate(${wheelDeg}deg)` }"
        @pointerdown="onWheelDown"
        @pointermove="onWheelMove"
        @pointerup="onWheelUp"
        @pointercancel="onWheelUp"
      >
        <div class="wheel-ring">
          <div class="wheel-spoke spoke-left"></div>
          <div class="wheel-spoke spoke-right"></div>
          <div class="wheel-spoke spoke-bottom"></div>
          <div class="wheel-hub">
            <span class="mono">{{ Math.round(steerValue * 100) }}%</span>
          </div>
          <div class="wheel-top-marker"></div>
        </div>
      </div>

      <!-- Mode 2: 200 Hz Gyro Tilt-to-Steer + Calibrate + Desktop Simulator Slider -->
      <div v-else-if="steerMode === 'gyro'" class="gyro-panel glass-panel">
        <div class="row-between" style="width: 100%">
          <span class="mono" style="font-size: 10px; color: var(--neon-cyan)">200 Hz GYRO</span>
          <span class="badge-status" :class="gyroRealActive ? 'badge-active' : 'badge-sim'">
            {{ gyroRealActive ? 'ACTIVE' : 'SIMULATOR' }}
          </span>
        </div>
        <div class="gyro-horizon">
          <div
            class="gyro-bar"
            :style="{ transform: `rotate(${steerValue * 38}deg)` }"
          ></div>
        </div>
        <input
          type="range"
          min="-1"
          max="1"
          step="0.02"
          :value="gyroSimValue"
          class="neon-range"
          title="Desktop Gyro Tilt Simulator"
          @input="onSimGyroInput"
        />
        <button class="neon-btn tactile-btn" style="padding: 4px 10px; font-size: 10px" @click="$emit('calibrate-gyro')">
          Calibrate Neutral
        </button>
      </div>

      <!-- Mode 3: Left / Right Arrow Pads -->
      <div v-else class="arrow-pads">
        <button
          class="arrow-btn glass-panel tactile-btn"
          @pointerdown.prevent="arrowSteer = -1"
          @pointerup="arrowSteer = 0"
          @pointerleave="arrowSteer = 0"
          @pointercancel="arrowSteer = 0"
        >
          ◀
        </button>
        <button
          class="arrow-btn glass-panel tactile-btn"
          @pointerdown.prevent="arrowSteer = 1"
          @pointerup="arrowSteer = 0"
          @pointerleave="arrowSteer = 0"
          @pointercancel="arrowSteer = 0"
        >
          ▶
        </button>
      </div>
    </div>

    <!-- Right Side Pedals + Shockwave Nitro / 360° / Shift Paddles -->
    <div class="touch-right-zone">
      <div class="action-mini-row">
        <button
          class="mini-action glass-panel tactile-btn"
          :class="{ lit: autoAccel }"
          @click="$emit('toggle-auto-accel')"
        >
          AUTO
        </button>
        <button
          class="mini-action glass-panel tactile-btn"
          @pointerdown.prevent="$emit('trigger-360')"
        >
          360°
        </button>
        <button class="mini-action glass-panel tactile-btn" @click="$emit('shift-down')">-</button>
        <button class="mini-action glass-panel tactile-btn" @click="$emit('shift-up')">+</button>
      </div>

      <div class="pedals-row">
        <button
          class="pedal-btn nos glass-panel tactile-btn"
          :class="{ pressed: nitrousActive, 'sw-ready': nitroPct >= 98 }"
          @pointerdown.prevent="setAction('nitrous', true)"
          @pointerup="setAction('nitrous', false)"
          @pointerleave="setAction('nitrous', false)"
          @pointercancel="setAction('nitrous', false)"
        >
          <span>{{ nitroPct >= 98 ? 'SHOCKWAVE' : 'NITRO' }}</span>
        </button>
        <button
          v-if="!autoAccel"
          class="pedal-btn gas glass-panel tactile-btn"
          :class="{ pressed: gasActive }"
          @pointerdown.prevent="setAction('throttle', true)"
          @pointerup="setAction('throttle', false)"
          @pointerleave="setAction('throttle', false)"
          @pointercancel="setAction('throttle', false)"
        >
          <span>GAS</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';

const props = defineProps({
  steerMode: { type: String, default: 'asphalt' },
  gyroRealActive: { type: Boolean, default: false },
  gyroSteer: { type: Number, default: 0 },
  springWheelDeg: { type: Number, default: 0 },
  autoAccel: { type: Boolean, default: false },
  nitroMode: { type: String, default: 'off' },
  nitroPct: { type: Number, default: 85 }
});

const emit = defineEmits([
  'update:steerMode',
  'touch-input',
  'calibrate-gyro',
  'shift-up',
  'shift-down',
  'sim-gyro',
  'trigger-360',
  'toggle-auto-accel'
]);

const steerModes = [
  { id: 'asphalt', label: 'Asphalt' },
  { id: 'wheel', label: 'Wheel' },
  { id: 'gyro', label: 'Gyro' },
  { id: 'arrows', label: 'Arrows' }
];

const wheelEl = ref(null);
const wheelDragging = ref(false);
const wheelSteer = ref(0);
const arrowSteer = ref(0);
const gyroSimValue = ref(0);

const gasActive = ref(false);
const brakeActive = ref(false);
const handbrakeActive = ref(false);
const nitrousActive = ref(false);

const steerValue = computed(() => {
  if (props.steerMode === 'wheel') return wheelSteer.value;
  if (props.steerMode === 'arrows' || props.steerMode === 'asphalt') return arrowSteer.value;
  return props.gyroRealActive ? props.gyroSteer : gyroSimValue.value;
});

const wheelDeg = computed(() => {
  if (wheelDragging.value) return wheelSteer.value * 115;
  return props.springWheelDeg;
});

function emitInputs() {
  emit('touch-input', {
    steer: steerValue.value,
    throttle: gasActive.value ? 1 : 0,
    brake: brakeActive.value ? 1 : 0,
    handbrake: handbrakeActive.value,
    nitrous: nitrousActive.value
  });
}

watch([steerValue, gasActive, brakeActive, handbrakeActive, nitrousActive], emitInputs);

function updateWheelFromPointer(e) {
  if (!wheelEl.value) return;
  const rect = wheelEl.value.getBoundingClientRect();
  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.5;
  const dx = e.clientX - cx;
  const dy = e.clientY - cy;
  const angle = Math.atan2(dx, -dy);
  wheelSteer.value = Math.max(-1, Math.min(1, angle / 1.35));
}

function onWheelDown(e) {
  wheelDragging.value = true;
  e.currentTarget.setPointerCapture?.(e.pointerId);
  updateWheelFromPointer(e);
}

function onWheelMove(e) {
  if (!wheelDragging.value) return;
  updateWheelFromPointer(e);
}

function onWheelUp() {
  wheelDragging.value = false;
  wheelSteer.value = 0;
}

function onSimGyroInput(e) {
  gyroSimValue.value = Number(e.target.value);
  emit('sim-gyro', gyroSimValue.value);
}

function setAction(kind, val) {
  if (kind === 'throttle') gasActive.value = val;
  if (kind === 'brake') brakeActive.value = val;
  if (kind === 'handbrake') handbrakeActive.value = val;
  if (kind === 'nitrous') nitrousActive.value = val;
}
</script>

<style scoped>
.mobile-touch-overlay {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 25;
}

.touch-left-zone {
  position: absolute;
  left: 14px;
  bottom: 148px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  pointer-events: auto;
}

.steer-mode-pills {
  display: flex;
  gap: 4px;
}

.mode-mini-pill {
  padding: 3px 8px;
  border-radius: 999px;
  border: 1px solid var(--glass-border);
  background: rgba(8, 12, 24, 0.72);
  color: var(--text-muted);
  font-size: 10px;
  font-weight: 700;
}

.mode-mini-pill.active {
  color: #fff;
  border-color: var(--neon-cyan);
  background: rgba(0, 240, 255, 0.22);
}

.asphalt-left-cluster {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.asphalt-drift-row {
  display: flex;
  gap: 6px;
}

.asphalt-pad {
  height: 44px;
  padding: 0 12px;
  border-radius: 12px;
  color: var(--text-main);
  font-size: 10px;
  font-weight: 900;
  letter-spacing: 0.05em;
  touch-action: none;
}

.asphalt-pad.drift {
  border-color: rgba(255, 42, 133, 0.55);
}

.asphalt-pad.spin {
  border-color: rgba(0, 240, 255, 0.55);
}

.asphalt-pad.pressed {
  background: rgba(255, 42, 133, 0.35);
}

.virtual-wheel {
  width: 124px;
  height: 124px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  touch-action: none;
}

.wheel-ring {
  position: relative;
  width: 104px;
  height: 104px;
  border-radius: 50%;
  border: 8px solid rgba(226, 232, 240, 0.85);
  box-shadow: inset 0 0 12px rgba(0, 240, 255, 0.35);
}

.wheel-top-marker {
  position: absolute;
  top: -8px;
  left: 50%;
  transform: translateX(-50%);
  width: 12px;
  height: 8px;
  background: var(--neon-primary);
  border-radius: 2px;
}

.wheel-spoke {
  position: absolute;
  background: rgba(148, 163, 184, 0.8);
}

.spoke-left {
  left: 0;
  top: 42px;
  width: 34px;
  height: 8px;
}

.spoke-right {
  right: 0;
  top: 42px;
  width: 34px;
  height: 8px;
}

.spoke-bottom {
  left: 40px;
  bottom: 0;
  width: 8px;
  height: 36px;
}

.wheel-hub {
  position: absolute;
  inset: 28px;
  border-radius: 50%;
  background: rgba(6, 8, 15, 0.9);
  border: 2px solid var(--neon-cyan);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
}

.gyro-panel {
  width: 164px;
  padding: 10px;
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.gyro-horizon {
  width: 100%;
  height: 22px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.gyro-bar {
  width: 84px;
  height: 4px;
  border-radius: 99px;
  background: linear-gradient(90deg, var(--neon-primary), var(--neon-cyan));
  transition: transform 0.05s linear;
}

.arrow-pads {
  display: flex;
  gap: 10px;
}

.arrow-btn {
  width: 58px;
  height: 54px;
  border-radius: 14px;
  color: var(--text-main);
  font-size: 20px;
  font-weight: 800;
  touch-action: none;
}

.touch-right-zone {
  position: absolute;
  right: 14px;
  bottom: 148px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  pointer-events: auto;
}

.action-mini-row {
  display: flex;
  gap: 6px;
}

.mini-action {
  min-width: 38px;
  height: 30px;
  padding: 0 8px;
  border-radius: 9px;
  color: var(--text-main);
  font-size: 10px;
  font-weight: 800;
}

.mini-action.lit {
  background: var(--neon-cyan);
  color: #05070e;
}

.pedals-row {
  display: flex;
  gap: 10px;
}

.pedal-btn {
  width: 78px;
  height: 88px;
  border-radius: 16px;
  color: var(--text-main);
  font-size: 10px;
  font-weight: 900;
  letter-spacing: 0.05em;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 12px;
  touch-action: none;
}

.pedal-btn.gas {
  border-color: rgba(0, 240, 255, 0.55);
}

.pedal-btn.nos {
  border-color: rgba(232, 121, 249, 0.65);
}

.pedal-btn.nos.sw-ready {
  background: rgba(232, 121, 249, 0.28);
  box-shadow: 0 0 18px rgba(232, 121, 249, 0.6);
}

.pedal-btn.pressed {
  transform: scale(0.94);
  box-shadow: 0 0 18px rgba(0, 240, 255, 0.45);
}
</style>
