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

    <!-- Instant Drop-In Prompt (No Menus Before Gameplay!) -->
    <transition name="fade">
      <div v-if="!hasDriven && !photoModeActive" class="dropin-prompt glass-panel z-hud">
        <div class="dropin-title">RAIDEN GT-X // NEON BAY EXPRESSWAY</div>
        <div class="dropin-cta">[ Hold <b>W / ↑</b> or Tap <b>GAS</b> to Drive ]</div>
        <div class="dropin-keys mono">
          A/D Steer · Space Handbrake · Shift Nitrous · C Camera · R Rewind · Tab Radio · P Photo
        </div>
      </div>
    </transition>

    <!-- Top-Center Event Banner (shown ONLY during active event or combo toast) -->
    <div v-if="activeEvent || toastMessage" class="hud-top-center glass-panel z-hud">
      <template v-if="activeEvent">
        <div class="row-between" style="gap: 14px">
          <span class="event-pill">{{ activeEvent.icon }} {{ activeEvent.name }}</span>
          <span v-if="eventPhase === 'countdown'" class="mono" style="color: var(--neon-amber); font-weight: 800">
            LAUNCH {{ countdownSec }}s {{ eventProgress.dragSweetSpotHeld ? '● GREEN RPM' : '○ HOLD 4–5K RPM' }}
          </span>
          <span v-else-if="activeEvent.type === 'touge'" class="mono" style="font-weight: 800">
            GAP {{ eventProgress.tougeGapSec >= 0 ? '+' : '' }}{{ eventProgress.tougeGapSec }}s
          </span>
          <span v-else-if="activeEvent.type === 'drift'" class="mono" style="color: var(--neon-primary); font-weight: 800">
            DRIFT {{ Math.round(eventProgress.driftScore + eventProgress.driftChain * eventProgress.driftMult) }}
            <span v-if="eventProgress.driftChain > 0">({{ eventProgress.driftMult }}x)</span>
          </span>
          <span v-else-if="activeEvent.type === 'topspeed'" class="mono" style="color: var(--neon-cyan); font-weight: 800">
            PEAK {{ eventProgress.topSpeedPeakKmh }} km/h · CLOSE CALLS {{ eventProgress.closeCalls }}
          </span>
          <span v-else class="mono" style="font-weight: 800">
            POS {{ eventProgress.position }}/{{ eventProgress.totalRacers }} · CP {{ eventProgress.checkpointIdx }}/{{ eventProgress.totalCheckpoints }} · {{ formattedEventTime }}
          </span>
          <button class="abort-mini tactile-btn" @click="$emit('abort-event')">✕</button>
        </div>
      </template>
      <div v-if="toastMessage" class="toast-line mono">{{ toastMessage }}</div>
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
        <span v-if="telemetry.hydroplaning" style="color: var(--neon-amber)"> · HYDROPLANE</span>
        <span v-if="isRewinding" style="color: var(--neon-cyan)"> · ⏪ REWINDING</span>
      </div>
    </div>

    <!-- Bottom-Left Circular Rotating Minimap with Cyan GPS Racing-Line -->
    <div class="hud-bottom-left glass-panel z-hud">
      <canvas ref="minimapEl" width="132" height="132" class="minimap-canvas"></canvas>
      <div class="minimap-label mono">GPS: {{ waypointLabel }}</div>
    </div>

    <!-- Bottom-Right Glass Tachometer Arc + Digital Speed + Gear + Nitrous Bar -->
    <div class="hud-bottom-right glass-panel z-hud">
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
          :stroke="rpmRatio > 0.88 ? '#FF2A85' : '#00F0FF'"
          stroke-width="10"
          stroke-linecap="round"
          :stroke-dasharray="`${rpmRatio * 298} 320`"
        />
        <!-- Spring-driven Tachometer Needle with Redline Shake -->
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

      <div class="nos-bar-wrap">
        <div class="nos-bar-fill" :style="{ width: `${Math.max(0, Math.min(100, springNosPct))}%` }"></div>
      </div>
      <div class="nos-meta mono">
        <span>NOS {{ Math.round(springNosPct) }}%</span>
        <span>BOOST {{ Math.max(0, telemetry.boostBar || 0).toFixed(2) }}b</span>
      </div>
    </div>

    <!-- Mobile Touch / 200Hz Gyro Controls -->
    <MobileDrivingTouchHud
      v-if="showMobileHud"
      v-model:steerMode="steerMode"
      :gyroRealActive="gyroRealActive"
      :gyroSteer="gyroSteer"
      :springWheelDeg="springWheelDeg"
      @touch-input="$emit('touch-input', $event)"
      @calibrate-gyro="$emit('calibrate-gyro')"
      @shift-up="$emit('shift-up')"
      @shift-down="$emit('shift-down')"
      @sim-gyro="$emit('sim-gyro', $event)"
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
  heatScale: { type: Number, default: 1 }
});

const emit = defineEmits([
  'canvas-ready',
  'orbit-camera',
  'abort-event',
  'touch-input',
  'calibrate-gyro',
  'shift-up',
  'shift-down',
  'sim-gyro'
]);

const canvasEl = ref(null);
const minimapEl = ref(null);
const steerMode = ref('wheel');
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
  const max = props.currentCar?.redlineRpm || 8000;
  return Math.max(0, Math.min(1, props.springTachRpm / max));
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
  const scale = 0.082; // pixels per meter

  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, cx - 2, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = 'rgba(4, 8, 18, 0.72)';
  ctx.fillRect(0, 0, w, h);

  // Rotate world around player heading so Up is always forward
  const px = props.carState.x || 0;
  const pz = props.carState.z || 0;
  const heading = props.carState.heading || 0;

  ctx.translate(cx, cy);
  ctx.rotate(-heading);

  const toMap = (wx, wz) => [(wx - px) * scale, (wz - pz) * scale];

  // Draw road loops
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

  // Draw Cyan GPS Racing-Line Route to Waypoint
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

  // Traffic & Rival dots
  ctx.fillStyle = 'rgba(248, 250, 252, 0.55)';
  for (const t of props.traffic) {
    const [mx, my] = toMap(t.x, t.z);
    if (mx * mx + my * my < cx * cx) {
      ctx.fillRect(mx - 1.5, my - 1.5, 3, 3);
    }
  }
  ctx.fillStyle = '#FF2A85';
  for (const r of props.rivals) {
    const [mx, my] = toMap(r.x, r.z);
    ctx.beginPath();
    ctx.arc(mx, my, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Player arrow centered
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
  top: 24%;
  left: 50%;
  transform: translateX(-50%);
  padding: 14px 24px;
  border-radius: 18px;
  text-align: center;
  pointer-events: none;
  border-color: rgba(0, 240, 255, 0.55);
  box-shadow: 0 0 36px rgba(0, 240, 255, 0.25);
}

.dropin-title {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.16em;
  color: var(--neon-cyan);
  margin-bottom: 4px;
}

.dropin-cta {
  font-size: 18px;
  font-weight: 800;
  letter-spacing: 0.03em;
  text-shadow: 0 0 14px rgba(255, 42, 133, 0.5);
}

.dropin-keys {
  margin-top: 6px;
  font-size: 10px;
  color: var(--text-muted);
}

.hud-top-center {
  position: absolute;
  top: 52px;
  left: 50%;
  transform: translateX(-50%);
  padding: 7px 14px;
  border-radius: 14px;
  font-size: 12px;
  max-width: 90vw;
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

.toast-line {
  font-size: 11px;
  color: var(--neon-amber);
  text-align: center;
}

.hud-top-right {
  position: absolute;
  top: 52px;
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
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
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
  font-size: 32px;
  font-weight: 900;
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

.nos-bar-wrap {
  width: 100%;
  height: 5px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.14);
  margin-top: 8px;
  overflow: hidden;
}

.nos-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--neon-cyan), var(--neon-primary));
  transition: width 0.05s linear;
}

.nos-meta {
  width: 100%;
  display: flex;
  justify-content: space-between;
  font-size: 9px;
  color: var(--text-muted);
  margin-top: 3px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
