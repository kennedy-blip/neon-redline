<template>
  <div class="viewport-wrap" @mousemove="onMouseMoveLight">
    <!-- Full-Bleed Live 60 FPS WebGL2 World Canvas -->
    <canvas
      ref="canvasEl"
      class="world-canvas z-world"
      @mousedown="onCanvasMouseDown"
      @mousemove="onCanvasMouseMove"
      @mouseup="onCanvasMouseUp"
      @mouseleave="onCanvasMouseUp"
    ></canvas>

    <!-- Instant Drop-In Prompt (Asphalt Quick-Action Onboarding) -->
    <transition name="fade">
      <div v-if="!hasDriven && !photoModeActive" class="dropin-prompt glass-panel z-hud">
        <div class="dropin-title">
          {{ currentCar.carClass }}-CLASS {{ currentCar.rank }} · {{ currentCar.name.toUpperCase() }}
        </div>
        <div class="dropin-cta">[ Hold <b>W / ↑</b> or Enable <b>AUTO-GAS</b> · Double-Tap <b>SHIFT</b> at 100% for <b>SHOCKWAVE</b> ]</div>
        <div class="dropin-keys mono">
          A/D Steer · Space/S Drift (Charges Nitro) · Z 360° Spin · Shift Nitro/Shockwave · C Cam · P Photo
        </div>
      </div>
    </transition>

    <!-- Top-Left Asphalt Class, Rank & Quick Arcade Assist Toggles -->
    <div class="hud-top-left glass-panel z-hud">
      <div class="asphalt-rank-row">
        <span class="class-badge" :class="`cls-${(currentCar.carClass || 'A').toLowerCase()}`">
          {{ currentCar.carClass || 'A' }}
        </span>
        <div class="rank-meta">
          <div class="car-name-mini">{{ currentCar.name }}</div>
          <div class="mono rank-num">RANK {{ currentCar.rank || 3620 }} · {{ activeEvent ? `POS ${eventProgress.position}/${eventProgress.totalRacers}` : 'FREE ROAM' }}</div>
        </div>
      </div>
      <div class="quick-toggles">
        <button
          class="mini-toggle tactile-btn"
          :class="{ on: autoAccel }"
          @click="$emit('toggle-auto-accel')"
          title="Asphalt Auto-Accelerate"
        >
          ⚡ AUTO-GAS {{ autoAccel ? 'ON' : 'OFF' }}
        </button>
        <button
          class="mini-toggle tactile-btn"
          :class="{ on: touchDrive }"
          @click="$emit('toggle-touch-drive')"
          title="Asphalt TouchDrive Lane Assist"
        >
          🛣️ TD {{ touchDrive ? 'ON' : 'OFF' }}
        </button>
        <button
          class="mini-toggle tactile-btn"
          @click="$emit('trigger-360')"
          title="360° Flat Spin (Key Z)"
        >
          🌀 360° (Z)
        </button>
      </div>
    </div>

    <!-- Top-Center Asphalt Segmented Nitro Bar + Active Event & Stunt Callouts -->
    <div class="hud-top-center z-hud">
      <div class="asphalt-nitro-shell glass-panel" :class="`nitro-${telemetry.nitroMode || 'off'}`">
        <div class="nitro-bar-track">
          <!-- Blue Perfect-Nitro Sweet-Spot Window (36% - 66%) -->
          <div class="perfect-zone-marker" title="Tap Nitro again inside this window for Blue Perfect Nitro!"></div>
          <div
            class="nitro-bar-fill"
            :class="`mode-${telemetry.nitroMode || 'off'}`"
            :style="{ width: `${Math.max(0, Math.min(100, springNosPct))}%` }"
          ></div>
        </div>
        <div class="nitro-status-row mono">
          <span v-if="telemetry.nitroMode === 'shockwave'" class="sw-label">⚡ SHOCKWAVE OVERDRIVE</span>
          <span v-else-if="telemetry.nitroMode === 'blue'" class="blue-label">💎 PERFECT NITRO</span>
          <span v-else-if="telemetry.nitroMode === 'red'" class="red-label">🔥 DOUBLE NITRO</span>
          <span v-else-if="telemetry.nitroMode === 'yellow' && telemetry.perfectWindow" class="blue-label">TAP SHIFT NOW → PERFECT!</span>
          <span v-else-if="springNosPct >= 98" class="sw-ready">2× SHIFT → SHOCKWAVE READY!</span>
          <span v-else>NITRO {{ Math.round(springNosPct) }}%</span>
          <span>KD {{ eventProgress.knockdowns || 0 }}</span>
        </div>
      </div>

      <div v-if="activeEvent" class="event-banner glass-panel">
        <span class="event-pill">{{ activeEvent.icon }} {{ activeEvent.name }}</span>
        <span v-if="eventPhase === 'countdown'" class="mono" style="color: var(--neon-amber); font-weight: 800">
          LAUNCH {{ countdownSec }}s {{ eventProgress.dragSweetSpotHeld ? '● GREEN RPM' : '○ HOLD 4–5K' }}
        </span>
        <span v-else-if="activeEvent.type === 'touge'" class="mono" style="font-weight: 800">
          GAP {{ eventProgress.tougeGapSec >= 0 ? '+' : '' }}{{ eventProgress.tougeGapSec }}s
        </span>
        <span v-else-if="activeEvent.type === 'drift'" class="mono" style="color: var(--neon-primary); font-weight: 800">
          DRIFT {{ Math.round(eventProgress.driftScore + eventProgress.driftChain * eventProgress.driftMult) }}
          <span v-if="eventProgress.driftChain > 0">({{ eventProgress.driftMult }}x)</span>
        </span>
        <span v-else-if="activeEvent.type === 'topspeed'" class="mono" style="color: var(--neon-cyan); font-weight: 800">
          PEAK {{ eventProgress.topSpeedPeakKmh }} km/h · CLOSE {{ eventProgress.closeCalls }}
        </span>
        <span v-else class="mono" style="font-weight: 800">
          POS {{ eventProgress.position }}/{{ eventProgress.totalRacers }} · CP {{ eventProgress.checkpointIdx }}/{{ eventProgress.totalCheckpoints }} · {{ formattedEventTime }}
        </span>
        <button class="abort-mini tactile-btn" @click="$emit('abort-event')">✕</button>
      </div>

      <transition name="pop">
        <div v-if="stuntBanner || toastMessage" class="stunt-callout glass-panel mono">
          {{ stuntBanner || toastMessage }}
        </div>
      </transition>
    </div>

    <!-- Top-Right Subtle Driver Wallet & Heat Indicator -->
    <div class="hud-top-right glass-panel z-hud">
      <div class="wallet-row mono">
        <span class="cash">${{ profile.cash.toLocaleString() }}</span>
        <span class="sep">·</span>
        <span class="rep">REP LV.{{ profile.repLevel }}</span>
        <template v-if="heatLevel > 0">
          <span class="sep">·</span>
          <span class="heat-pill" :style="{ transform: `scale(${heatScale})` }">
            🔥 {{ heatLevel }}
            <span v-if="isCoolingDown" style="font-size: 9px; color: var(--neon-cyan)">EVADE</span>
          </span>
        </template>
      </div>
      <div class="district-sub mono">
        {{ currentDistrictName }} · {{ cameraModeLabel }}
        <span v-if="telemetry.isDrifting" style="color: var(--neon-amber)"> · DRIFTING +NOS</span>
        <span v-if="telemetry.isAirborne" style="color: var(--neon-cyan)"> · AIR {{ (telemetry.airtimeSec || 0).toFixed(1) }}s</span>
        <span v-if="isRewinding" style="color: var(--neon-cyan)"> · ⏪ REWINDING</span>
      </div>
    </div>

    <!-- Bottom-Left Circular Rotating Minimap with Cyan GPS Racing-Line -->
    <div class="hud-bottom-left glass-panel z-hud">
      <canvas ref="minimapEl" width="132" height="132" class="minimap-canvas"></canvas>
      <div class="minimap-label mono">GPS: {{ waypointLabel }}</div>
    </div>

    <!-- Bottom-Right Asphalt Skewed Speedometer + Tachometer Arc + Nitro Trigger -->
    <div class="hud-bottom-right glass-panel z-hud" :class="`nitro-glow-${telemetry.nitroMode || 'off'}`">
      <svg viewBox="0 0 180 120" class="tach-svg">
        <path
          d="M 24 102 A 68 68 0 1 1 156 102"
          fill="none"
          stroke="rgba(255,255,255,0.14)"
          stroke-width="10"
          stroke-linecap="round"
        />
        <path
          d="M 24 102 A 68 68 0 1 1 156 102"
          fill="none"
          :stroke="tachStrokeColor"
          stroke-width="10"
          stroke-linecap="round"
          :stroke-dasharray="`${rpmRatio * 298} 320`"
        />
        <g :transform="`rotate(${needleAngleDeg} 90 88)`">
          <line x1="90" y1="88" x2="90" y2="28" stroke="#FF2A85" stroke-width="3" stroke-linecap="round" />
          <circle cx="90" cy="88" r="5" fill="#F8FAFC" />
        </g>
      </svg>

      <div class="speed-readout">
        <div class="speed-num mono" @click="useMph = !useMph" title="Tap to toggle km/h / mph">
          {{ displayedSpeed }}
        </div>
        <div class="speed-meta">
          <span class="unit">{{ useMph ? 'MPH' : 'KM/H' }}</span>
          <span class="gear-badge mono">{{ gearLabel }}</span>
        </div>
      </div>

      <div class="nos-meta mono">
        <span>{{ telemetry.nitroMode === 'shockwave' ? 'SHOCKWAVE' : 'TURBO' }}</span>
        <span>{{ Math.max(0, telemetry.boostBar || 0).toFixed(2) }}b</span>
      </div>
    </div>

    <!-- Mobile Touch / Asphalt Tap / 200Hz Gyro Controls -->
    <MobileDrivingTouchHud
      v-if="showMobileHud"
      v-model:steerMode="steerMode"
      :gyroRealActive="gyroRealActive"
      :gyroSteer="gyroSteer"
      :springWheelDeg="springWheelDeg"
      :autoAccel="autoAccel"
      :nitroMode="telemetry.nitroMode || 'off'"
      :nitroPct="springNosPct"
      @touch-input="$emit('touch-input', $event)"
      @calibrate-gyro="$emit('calibrate-gyro')"
      @shift-up="$emit('shift-up')"
      @shift-down="$emit('shift-down')"
      @sim-gyro="$emit('sim-gyro', $event)"
      @trigger-360="$emit('trigger-360')"
      @toggle-auto-accel="$emit('toggle-auto-accel')"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import MobileDrivingTouchHud from './MobileDrivingTouchHud.vue';
import { WORLD_ROAD_NETWORK } from '../engines/carDynamicsEngine.js';
import { computeGpsRoute } from '../engines/raceEventsRivalAiEngine.js';

const props = defineProps({
  profile: { type: Object, required: true },
  telemetry: { type: Object, required: true },
  carState: { type: Object, required: true },
  currentCar: { type: Object, required: true },
  hasDriven: { type: Boolean, default: false },
  photoModeActive: { type: Boolean, default: false },
  activeEvent: { type: Object, default: null },
  eventPhase: { type: String, default: 'idle' },
  countdownSec: { type: String, default: '3.0' },
  eventProgress: { type: Object, required: true },
  toastMessage: { type: String, default: '' },
  stuntBanner: { type: String, default: '' },
  heatLevel: { type: Number, default: 0 },
  isCoolingDown: { type: Boolean, default: false },
  isRewinding: { type: Boolean, default: false },
  cameraModeLabel: { type: String, default: 'Chase' },
  waypoint: { type: Object, required: true },
  rivals: { type: Array, default: () => [] },
  traffic: { type: Array, default: () => [] },
  showMobileHud: { type: Boolean, default: false },
  gyroRealActive: { type: Boolean, default: false },
  gyroSteer: { type: Number, default: 0 },
  springTachRpm: { type: Number, default: 920 },
  springSpeedKmh: { type: Number, default: 0 },
  springNosPct: { type: Number, default: 100 },
  springWheelDeg: { type: Number, default: 0 },
  heatScale: { type: Number, default: 1 },
  autoAccel: { type: Boolean, default: false },
  touchDrive: { type: Boolean, default: false }
});

const emit = defineEmits([
  'canvas-ready',
  'orbit-camera',
  'abort-event',
  'touch-input',
  'calibrate-gyro',
  'shift-up',
  'shift-down',
  'sim-gyro',
  'trigger-360',
  'toggle-auto-accel',
  'toggle-touch-drive'
]);

const canvasEl = ref(null);
const minimapEl = ref(null);
const steerMode = ref('asphalt');
const useMph = ref(false);

let draggingOrbit = false;
let lastMouseX = 0;
let lastMouseY = 0;
let minimapInterval = null;

const displayedSpeed = computed(() => {
  const kmh = Math.max(0, props.springSpeedKmh || 0);
  return Math.round(useMph.value ? kmh * 0.621371 : kmh);
});

const gearLabel = computed(() => {
  const g = props.telemetry.gear;
  if (g === -1) return 'R';
  if (g === 0) return 'N';
  return String(g || 1);
});

const rpmRatio = computed(() => {
  const max = props.currentCar?.redlineRpm || 8400;
  return Math.max(0, Math.min(1, props.springTachRpm / max));
});

const tachStrokeColor = computed(() => {
  if (props.telemetry.nitroMode === 'shockwave') return '#E879F9';
  if (props.telemetry.nitroMode === 'blue') return '#00F0FF';
  if (props.telemetry.nitroMode === 'red') return '#FF5500';
  return rpmRatio.value > 0.88 ? '#FF2A85' : '#00F0FF';
});

const needleAngleDeg = computed(() => {
  const shake = rpmRatio.value > 0.93 ? Math.sin(performance.now() * 0.09) * 3.5 : 0;
  return -122 + rpmRatio.value * 244 + shake;
});

const formattedEventTime = computed(() => {
  const ms = props.eventProgress?.elapsedMs || 0;
  const sec = (ms / 1000).toFixed(1);
  return `${sec}s`;
});

const currentDistrictName = computed(() => {
  const map = {
    expressway: 'NEON BAY EXPRESSWAY',
    downtown: 'KURO DOWNTOWN',
    touge: 'CRIMSON RIDGE TOUGE',
    harbor: 'HARBOR AIRFIELD'
  };
  return map[props.carState?.district] || 'NEON BAY';
});

const waypointLabel = computed(() => props.waypoint?.label || 'Expressway Free Roam');

function onMouseMoveLight(e) {
  const x = ((e.clientX / Math.max(1, window.innerWidth)) * 100).toFixed(1);
  const y = ((e.clientY / Math.max(1, window.innerHeight)) * 100).toFixed(1);
  document.documentElement.style.setProperty('--light-x', `${x}%`);
  document.documentElement.style.setProperty('--light-y', `${y}%`);
}

function onCanvasMouseDown(e) {
  draggingOrbit = true;
  lastMouseX = e.clientX;
  lastMouseY = e.clientY;
}

function onCanvasMouseMove(e) {
  if (!draggingOrbit) return;
  const dx = e.clientX - lastMouseX;
  const dy = e.clientY - lastMouseY;
  lastMouseX = e.clientX;
  lastMouseY = e.clientY;
  emit('orbit-camera', { dx, dy });
}

function onCanvasMouseUp() {
  draggingOrbit = false;
}

function drawMinimap() {
  const canvas = minimapEl.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const cx = w * 0.5;
  const cy = h * 0.5;
  const scale = 0.082;

  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, cx - 2, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = 'rgba(4, 8, 18, 0.72)';
  ctx.fillRect(0, 0, w, h);

  const px = props.carState.x || 0;
  const pz = props.carState.z || 0;
  const heading = props.carState.heading || 0;

  ctx.translate(cx, cy);
  ctx.rotate(-heading);

  const toMap = (wx, wz) => [(wx - px) * scale, (wz - pz) * scale];

  ctx.lineWidth = 4;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.36)';
  for (const road of WORLD_ROAD_NETWORK.allRoads) {
    ctx.beginPath();
    road.pts.forEach((pt, idx) => {
      const [mx, my] = toMap(pt.x, pt.z);
      if (idx === 0) ctx.moveTo(mx, my);
      else ctx.lineTo(mx, my);
    });
    ctx.closePath();
    ctx.stroke();
  }

  if (props.waypoint) {
    const gps = computeGpsRoute(px, pz, props.waypoint.x, props.waypoint.z);
    if (gps.length > 1) {
      ctx.strokeStyle = '#00F0FF';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      gps.forEach((pt, i) => {
        const [mx, my] = toMap(pt.x, pt.z);
        if (i === 0) ctx.moveTo(mx, my);
        else ctx.lineTo(mx, my);
      });
      ctx.stroke();
    }
    const [wx, wy] = toMap(props.waypoint.x, props.waypoint.z);
    ctx.fillStyle = '#00F0FF';
    ctx.beginPath();
    ctx.arc(wx, wy, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = 'rgba(248, 250, 252, 0.55)';
  for (const t of props.traffic) {
    const [mx, my] = toMap(t.x, t.z);
    if (mx * mx + my * my < cx * cx) {
      ctx.fillRect(mx - 1.5, my - 1.5, 3, 3);
    }
  }
  ctx.fillStyle = '#FF2A85';
  for (const r of props.rivals) {
    if (r.kdTimer > 0) continue;
    const [mx, my] = toMap(r.x, r.z);
    ctx.beginPath();
    ctx.arc(mx, my, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(cx, cy - 6);
  ctx.lineTo(cx - 4.5, cy + 5);
  ctx.lineTo(cx + 4.5, cy + 5);
  ctx.closePath();
  ctx.fill();
}

onMounted(() => {
  if (canvasEl.value) {
    emit('canvas-ready', canvasEl.value);
  }
  minimapInterval = setInterval(drawMinimap, 50);
});

onUnmounted(() => {
  if (minimapInterval) clearInterval(minimapInterval);
});
</script>

<style scoped>
.viewport-wrap {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.world-canvas {
  display: block;
  width: 100%;
  height: 100%;
  cursor: grab;
}

.world-canvas:active {
  cursor: grabbing;
}

.dropin-prompt {
  position: absolute;
  top: 32%;
  left: 50%;
  transform: translateX(-50%) skewX(-6deg);
  padding: 13px 22px;
  border-radius: 14px;
  text-align: center;
  pointer-events: none;
  border-color: rgba(0, 240, 255, 0.6);
  box-shadow: 0 0 38px rgba(232, 121, 249, 0.28);
}

.dropin-title {
  font-size: 11px;
  font-weight: 900;
  letter-spacing: 0.14em;
  color: var(--neon-cyan);
  margin-bottom: 4px;
}

.dropin-cta {
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 0.02em;
  text-shadow: 0 0 14px rgba(255, 42, 133, 0.6);
}

.dropin-keys {
  margin-top: 5px;
  font-size: 10px;
  color: var(--text-muted);
}

.hud-top-left {
  position: absolute;
  top: 50px;
  left: 14px;
  padding: 7px 11px;
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.asphalt-rank-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.class-badge {
  width: 28px;
  height: 28px;
  border-radius: 7px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 900;
  font-size: 15px;
  font-style: italic;
  color: #05070e;
  background: linear-gradient(135deg, #facc15, #f59e0b);
}

.class-badge.cls-s {
  background: linear-gradient(135deg, #e879f9, #ff2a85);
  color: #fff;
}

.class-badge.cls-a {
  background: linear-gradient(135deg, #00f0ff, #3b82f6);
  color: #05070e;
}

.car-name-mini {
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.rank-num {
  font-size: 9px;
  color: var(--neon-cyan);
}

.quick-toggles {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.mini-toggle {
  padding: 2px 7px;
  border-radius: 6px;
  border: 1px solid var(--glass-border);
  background: rgba(255, 255, 255, 0.06);
  color: var(--text-muted);
  font-size: 9px;
  font-weight: 800;
}

.mini-toggle.on {
  border-color: var(--neon-cyan);
  color: #05070e;
  background: var(--neon-cyan);
}

.hud-top-center {
  position: absolute;
  top: 50px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  max-width: 90vw;
}

.asphalt-nitro-shell {
  width: min(360px, 64vw);
  padding: 7px 12px;
  border-radius: 12px;
  transform: skewX(-10deg);
  transition: box-shadow 0.15s ease, border-color 0.15s ease;
}

.asphalt-nitro-shell.nitro-shockwave {
  border-color: #e879f9;
  box-shadow: 0 0 28px rgba(232, 121, 249, 0.65);
}

.asphalt-nitro-shell.nitro-blue {
  border-color: #00f0ff;
  box-shadow: 0 0 22px rgba(0, 240, 255, 0.55);
}

.nitro-bar-track {
  position: relative;
  width: 100%;
  height: 11px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.14);
  overflow: hidden;
}

.perfect-zone-marker {
  position: absolute;
  left: 36%;
  width: 30%;
  top: 0;
  bottom: 0;
  background: rgba(0, 240, 255, 0.24);
  border-left: 2px solid rgba(0, 240, 255, 0.9);
  border-right: 2px solid rgba(0, 240, 255, 0.9);
  z-index: 2;
}

.nitro-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #facc15, #f59e0b);
  transition: width 0.04s linear;
}

.nitro-bar-fill.mode-blue {
  background: linear-gradient(90deg, #0284c7, #00f0ff);
}

.nitro-bar-fill.mode-red {
  background: linear-gradient(90deg, #f97316, #ef4444);
}

.nitro-bar-fill.mode-shockwave {
  background: linear-gradient(90deg, #a855f7, #ff2a85, #00f0ff);
}

.nitro-status-row {
  display: flex;
  justify-content: space-between;
  font-size: 9px;
  font-weight: 800;
  margin-top: 3px;
}

.sw-label,
.sw-ready {
  color: #f0abfc;
  text-shadow: 0 0 8px rgba(232, 121, 249, 0.8);
}

.blue-label {
  color: #00f0ff;
}

.red-label {
  color: #fb923c;
}

.event-banner {
  padding: 5px 12px;
  border-radius: 10px;
  font-size: 11px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.event-pill {
  font-weight: 800;
  color: var(--neon-cyan);
}

.abort-mini {
  background: rgba(255, 42, 133, 0.25);
  border: 1px solid rgba(255, 42, 133, 0.55);
  color: #fff;
  border-radius: 6px;
  padding: 2px 6px;
  font-size: 10px;
}

.stunt-callout {
  padding: 7px 16px;
  border-radius: 10px;
  transform: skewX(-10deg);
  font-size: 13px;
  font-weight: 900;
  letter-spacing: 0.06em;
  color: #facc15;
  border-color: rgba(232, 121, 249, 0.65);
  text-shadow: 0 0 12px rgba(232, 121, 249, 0.65);
}

.hud-top-right {
  position: absolute;
  top: 50px;
  right: 14px;
  padding: 8px 13px;
  border-radius: 14px;
  text-align: right;
}

.wallet-row {
  font-size: 13px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}

.cash {
  color: #34d399;
}

.rep {
  color: var(--neon-cyan);
}

.heat-pill {
  display: inline-block;
  padding: 1px 6px;
  border-radius: 6px;
  background: rgba(255, 42, 133, 0.26);
  border: 1px solid rgba(255, 42, 133, 0.65);
  color: #fb7185;
  transition: transform 0.1s linear;
}

.district-sub {
  font-size: 9px;
  color: var(--text-muted);
  margin-top: 2px;
}

.hud-bottom-left {
  position: absolute;
  bottom: 14px;
  left: 14px;
  padding: 6px;
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.minimap-canvas {
  border-radius: 50%;
  border: 1px solid rgba(0, 240, 255, 0.38);
}

.minimap-label {
  font-size: 9px;
  color: var(--neon-cyan);
  max-width: 128px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.hud-bottom-right {
  position: absolute;
  bottom: 14px;
  right: 14px;
  width: 174px;
  padding: 8px 12px 10px;
  border-radius: 18px;
  transform: skewX(-4deg);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.hud-bottom-right.nitro-glow-shockwave {
  border-color: #e879f9;
  box-shadow: 0 0 28px rgba(232, 121, 249, 0.55);
}

.hud-bottom-right.nitro-glow-blue {
  border-color: #00f0ff;
  box-shadow: 0 0 20px rgba(0, 240, 255, 0.45);
}

.tach-svg {
  width: 148px;
  height: 92px;
}

.speed-readout {
  margin-top: -30px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.speed-num {
  font-size: 34px;
  font-weight: 900;
  font-style: italic;
  line-height: 1;
  letter-spacing: -0.02em;
  cursor: pointer;
}

.speed-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 2px;
}

.unit {
  font-size: 9px;
  font-weight: 700;
  color: var(--text-muted);
}

.gear-badge {
  padding: 1px 7px;
  border-radius: 6px;
  background: var(--neon-primary);
  color: #fff;
  font-size: 11px;
  font-weight: 800;
}

.nos-meta {
  width: 100%;
  display: flex;
  justify-content: space-between;
  font-size: 9px;
  color: var(--text-muted);
  margin-top: 6px;
}

.fade-enter-active,
.fade-leave-active,
.pop-enter-active,
.pop-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.fade-enter-from,
.fade-leave-to,
.pop-enter-from,
.pop-leave-to {
  opacity: 0;
}
</style>
