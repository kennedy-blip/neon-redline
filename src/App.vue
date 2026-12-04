<template>
  <div class="app-root">
    <!-- Slim Floating Header Controls (Never Blocks Gameplay) -->
    <header class="top-shell-bar">
      <div class="top-shell-group">
        <span class="pill-chip pink mono">⚡ NEON-REDLINE</span>
        <button
          class="pill-chip tactile-btn"
          :class="{ active: viewportMode === 'desktop' }"
          @click="viewportMode = 'desktop'"
        >
          🖥️ Full-Screen Desktop Racing
        </button>
        <button
          class="pill-chip tactile-btn"
          :class="{ active: viewportMode === 'mobile' }"
          @click="viewportMode = 'mobile'"
        >
          📱 Mobile APK Frame Preview
        </button>
      </div>

      <div class="top-shell-group">
        <select v-model="role" class="pill-chip tactile-btn" aria-label="Driver Role Tier" style="cursor: pointer">
          <option value="rookie">Street Rookie (Standard)</option>
          <option value="pro">Touge Master (Pro)</option>
          <option value="admin">Chief Race Engineer (Admin)</option>
        </select>

        <button class="pill-chip tactile-btn" @click="cycleWeather" title="Cycle Weather">
          🌧️ {{ currentWeatherLabel }}
        </button>
        <button class="pill-chip tactile-btn" @click="cycleTheme" title="Cycle Glass Theme">
          🎨 {{ themeLabel }}
        </button>
        <button class="pill-chip tactile-btn" @click="showApkModal = true">
          📲 .APK
        </button>
        <button
          v-if="role === 'admin'"
          class="pill-chip active tactile-btn"
          @click="showInspectorModal = true"
        >
          ⚙️ Inspector
        </button>
      </div>
    </header>

    <!-- Live 3D World Stage (Desktop Fullscreen OR Mobile Device Frame Preview) -->
    <main
      class="world-stage"
      :class="{
        'depth-pushed': showApkModal || showInspectorModal,
        'mobile-preview-outer': viewportMode === 'mobile'
      }"
    >
      <div :class="viewportMode === 'mobile' ? 'mobile-device-frame' : 'fullscreen-frame'">
        <RacingWorldViewport
          :profile="profile"
          :telemetry="telemetry"
          :carState="carState"
          :currentCar="currentCar"
          :hasDriven="hasDriven"
          :photoModeActive="photoModeActive"
          :activeEvent="activeEvent"
          :eventPhase="eventPhase"
          :countdownSec="countdownSec"
          :eventProgress="eventProgress"
          :toastMessage="toastMessage"
          :stuntBanner="stuntBanner"
          :heatLevel="heatLevel"
          :isCoolingDown="isCoolingDown"
          :isRewinding="isRewinding"
          :cameraModeLabel="cameraModeLabel"
          :waypoint="waypoint"
          :rivals="rivals"
          :traffic="traffic"
          :showMobileHud="viewportMode === 'mobile' || isTouchDevice"
          :gyroRealActive="sensors.gyro"
          :gyroSteer="gyroSteer"
          :springTachRpm="springSnap.tachRpm"
          :springSpeedKmh="springSnap.speedKmh"
          :springNosPct="springSnap.nitrousPct"
          :springWheelDeg="springSnap.wheelDeg"
          :heatScale="springSnap.heatScale"
          :autoAccel="autoAccel"
          :touchDrive="touchDrive"
          @canvas-ready="onCanvasReady"
          @orbit-camera="onOrbitCamera"
          @abort-event="abortEvent"
          @touch-input="onTouchInput"
          @calibrate-gyro="calibrateGyro"
          @shift-up="sim.shiftUp()"
          @shift-down="sim.shiftDown()"
          @sim-gyro="(v) => (simGyroVal = v)"
          @trigger-360="trigger360"
          @toggle-auto-accel="toggleAutoAccel"
          @toggle-touch-drive="toggleTouchDrive"
        />
      </div>
    </main>

    <!-- Gooey SVG Metaball Bottom Dock -->
    <nav class="gooey-dock-wrap glass-panel z-hud">
      <div class="gooey-bubbles">
        <button class="dock-orb tactile-btn" :class="{ active: activeDrawer === 'garage' }" @click="toggleDrawer('garage')">
          🏎️ Garage
        </button>
        <button class="dock-orb tactile-btn" :class="{ active: activeDrawer === 'map' }" @click="toggleDrawer('map')">
          🗺️ Events (M)
        </button>
        <button class="dock-orb tactile-btn" :class="{ active: activeDrawer === 'radio' }" @click="toggleDrawer('radio')">
          📻 Radio (Tab)
        </button>
        <button class="dock-orb tactile-btn" :class="{ active: activeDrawer === 'studio' }" @click="toggleDrawer('studio')">
          🎨 Studio / Photo (P)
        </button>
        <button class="dock-orb tactile-btn" @click="cycleCam">
          🎥 {{ cameraModeLabel }} (C)
        </button>
      </div>
    </nav>

    <!-- Overlay Drawers (World keeps running 60 FPS behind them!) -->
    <GarageTuningDrawer
      v-if="activeDrawer === 'garage'"
      :currentCar="currentCar"
      :tune="sim.tune"
      :assists="sim.assists"
      :role="role"
      :heatLevel="heatLevel"
      @close="activeDrawer = null"
      @select-car="onSelectCar"
      @select-assist="onSelectAssist"
      @update-tune="onUpdateTune"
      @reset-heat="onResetHeat"
    />

    <EventMapRivalsDrawer
      v-if="activeDrawer === 'map'"
      :carState="carState"
      :waypoint="waypoint"
      :customEvents="customEvents"
      :leaderboard="leaderboard"
      @close="activeDrawer = null"
      @start-event="onStartEvent"
      @set-waypoint="onSetWaypoint"
      @teleport-district="onTeleportDistrict"
      @refresh-leaderboard="fetchLeaderboard"
    />

    <EngineAudioRadioStudio
      v-if="activeDrawer === 'radio'"
      :stationId="radioStationId"
      :muted="audioMuted"
      :mix="audioMix"
      :currentCar="currentCar"
      :micActive="sensors.mic"
      :micRms="micRms"
      @close="activeDrawer = null"
      @select-station="onSelectStation"
      @toggle-mute="onToggleMute"
      @update-mix="onUpdateMix"
      @toggle-mic="onToggleMic"
      @fire-nos-pulse="fireNosPulse"
    />

    <LiveryPhotoStudio
      v-if="activeDrawer === 'studio'"
      :livery="liveryConfig"
      :photoModeActive="photoModeActive"
      :photoCam="photoCam"
      :role="role"
      :carState="carState"
      :replayFramesCount="replayFramesCount"
      :replayIndex="replayIndex"
      :replayPlaying="replayPlaying"
      @close="activeDrawer = null"
      @update-livery="onUpdateLivery"
      @toggle-photo-mode="togglePhotoMode"
      @export-photo-png="exportPhotoPng"
      @save-ghost="saveBestGhost"
      @scrub-replay="scrubReplay"
      @toggle-replay-play="replayPlaying = !replayPlaying"
      @exit-replay="exitReplay"
      @save-custom-event="onSaveCustomEvent"
    />

    <!-- Depth-Push Modals -->
    <ApkDownloadModal v-if="showApkModal" @close="showApkModal = false" />

    <PolyglotInspectorModal
      v-if="showInspectorModal"
      :sensors="sensors"
      :debugOverlays="debugOverlays"
      :weatherId="weatherId"
      :themeId="themeId"
      :pendingSyncCount="pendingSyncCount"
      :luxAuto="luxAuto"
      :luxLevel="luxLevel"
      @close="showInspectorModal = false"
      @toggle-debug="onToggleDebug"
      @set-weather="onSetWeather"
      @set-theme="setTheme"
      @flush-sync="onFlushSync"
      @export-vault="onExportVault"
      @toggle-lux-auto="luxAuto = !luxAuto"
      @set-lux="onSetLux"
      @request-persist="requestPersistentStorage"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue';
import RacingWorldViewport from './components/RacingWorldViewport.vue';
import GarageTuningDrawer from './components/GarageTuningDrawer.vue';
import EventMapRivalsDrawer from './components/EventMapRivalsDrawer.vue';
import EngineAudioRadioStudio from './components/EngineAudioRadioStudio.vue';
import LiveryPhotoStudio from './components/LiveryPhotoStudio.vue';
import ApkDownloadModal from './components/ApkDownloadModal.vue';
import PolyglotInspectorModal from './components/PolyglotInspectorModal.vue';

import { createHudSpringBank } from './composables/useSpringPhysics.js';
import { CarDynamicsSimulator, WEATHER_PROFILES } from './engines/carDynamicsEngine.js';
import { RaceEventsRivalAiEngine } from './engines/raceEventsRivalAiEngine.js';
import { OpenWorldRacingRenderer } from './engines/openWorldRacingRenderer.js';
import { EngineProceduralAudioEngine } from './engines/engineProceduralAudioEngine.js';
import {
  renderLiveryDecalCanvas,
  ReplayGhostRecorder
} from './engines/liveryReplayBuilderEngine.js';
import { redlineVault, DEFAULT_DRIVER_PROFILE } from './db/indexedDbRedlineVault.js';

// Core Systems
const sim = new CarDynamicsSimulator();
const eventsEngine = new RaceEventsRivalAiEngine();
const audioEngine = new EngineProceduralAudioEngine();
const replayRecorder = new ReplayGhostRecorder();
const springBank = createHudSpringBank();
let renderer = null;

// UI & State Refs
const viewportMode = ref('desktop'); // 'desktop' | 'mobile'
const role = ref('pro'); // 'rookie' | 'pro' | 'admin' (Pro default or switchable live)
const activeDrawer = ref(null);
const showApkModal = ref(false);
const showInspectorModal = ref(false);
const isTouchDevice = ref('ontouchstart' in window || navigator.maxTouchPoints > 0);

const themeId = ref('obsidian');
const weatherId = ref('midnight_clear');
const hasDriven = ref(false);
const photoModeActive = ref(false);
const toastMessage = ref('');
const stuntBanner = ref('');
const autoAccel = ref(false);
const touchDrive = ref(false);
let toastTimer = 0;
let stuntTimer = 0;
let spin360Queued = false;
let prevNitroMode = 'off';

const profile = reactive({ ...DEFAULT_DRIVER_PROFILE });
const telemetry = ref({ ...sim.lastTelemetry });
const carState = ref({ ...sim.state });
const currentCar = ref(sim.car);
const activeEvent = ref(null);
const eventPhase = ref('idle');
const countdownSec = ref('3.0');
const eventProgress = ref({ ...eventsEngine.eventProgress });
const heatLevel = ref(0);
const isCoolingDown = ref(false);
const isRewinding = ref(false);
const cameraModeLabel = ref('Chase');
const waypoint = ref({ ...eventsEngine.waypoint });
const rivals = ref(eventsEngine.rivals);
const traffic = ref(eventsEngine.traffic);

// Audio & Radio UI refs
const radioStationId = ref(audioEngine.stationId);
const audioMuted = ref(false);
const audioMix = reactive({ ...audioEngine.mix });
const micRms = ref(0);

// Livery & Photo & Replay UI refs
const liveryConfig = reactive({
  finishType: 0,
  primaryColor: sim.car.defaultPrimary,
  secondaryColor: sim.car.defaultSecondary,
  underglowOn: true,
  underglowColor: sim.car.defaultUnderglow,
  windowTint: 0.72,
  wheelStyle: 'sport5',
  layers: []
});
const photoCam = reactive({
  fovDeg: 52,
  dofStrength: 0.35,
  exposure: 1.08,
  filterMode: 0,
  longExposure: false
});
const replayFramesCount = ref(0);
const replayIndex = ref(0);
const replayPlaying = ref(false);
const customEvents = ref([]);
const leaderboard = ref([]);
const pendingSyncCount = ref(0);

// Hardware Gatekeeper state
const sensors = reactive({
  gyro: false,
  gamepad: false,
  mic: false,
  haptics: typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function',
  persistentStorage: false
});
const gyroSteer = ref(0);
const gyroZeroGamma = ref(0);
const simGyroVal = ref(0);
const luxAuto = ref(false);
const luxLevel = ref(20);
const debugOverlays = reactive({ showTireVectors: false, showRacingLine: false });

const springSnap = reactive({
  tachRpm: 920,
  speedKmh: 0,
  nitrousPct: 100,
  wheelDeg: 0,
  heatScale: 1
});

// Input State
const keys = reactive({});
const touchState = reactive({
  steer: 0,
  throttle: 0,
  brake: 0,
  handbrake: false,
  nitrous: false
});
let nosPulseTimer = 0;

const weatherOrder = Object.keys(WEATHER_PROFILES);
const themeOrder = ['obsidian', 'frost', 'darkroom', 'eco'];

const currentWeatherLabel = computed(() => WEATHER_PROFILES[weatherId.value]?.label || 'Clear');
const themeLabel = computed(() => {
  const map = {
    obsidian: 'Obsidian',
    frost: 'Day Frost',
    darkroom: '620nm Dark',
    eco: 'Eco 60FPS'
  };
  return map[themeId.value] || 'Obsidian';
});

function showToast(msg, ms = 2600) {
  toastMessage.value = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastMessage.value = '';
  }, ms);
}

function showStuntBanner(msg, ms = 1900) {
  stuntBanner.value = msg;
  clearTimeout(stuntTimer);
  stuntTimer = setTimeout(() => {
    stuntBanner.value = '';
  }, ms);
}

function trigger360() {
  hasDriven.value = true;
  audioEngine.ensureInit();
  spin360Queued = true;
  audioEngine.trigger360Whoosh();
}

function toggleAutoAccel() {
  autoAccel.value = !autoAccel.value;
  sim.assists.autoAccel = autoAccel.value;
  if (autoAccel.value) {
    hasDriven.value = true;
    audioEngine.ensureInit();
  }
  showStuntBanner(autoAccel.value ? '⚡ AUTO-GAS ENABLED' : 'MANUAL THROTTLE');
}

function toggleTouchDrive() {
  touchDrive.value = !touchDrive.value;
  sim.assists.touchDrive = touchDrive.value;
  showStuntBanner(touchDrive.value ? '🛣️ TOUCHDRIVE ASSIST ON' : 'MANUAL STEERING');
}

function toggleDrawer(name) {
  activeDrawer.value = activeDrawer.value === name ? null : name;
}

function cycleCam() {
  if (!renderer) return;
  cameraModeLabel.value = renderer.cycleCamera();
}

function setTheme(id) {
  themeId.value = id;
  document.body.className = `theme-${id}`;
  if (renderer) {
    renderer.setEcoMode(id === 'eco');
  }
}

function cycleTheme() {
  const idx = themeOrder.indexOf(themeId.value);
  setTheme(themeOrder[(idx + 1) % themeOrder.length]);
}

function onSetWeather(id) {
  weatherId.value = id;
  sim.setWeather(id);
}

function cycleWeather() {
  const idx = weatherOrder.indexOf(weatherId.value);
  onSetWeather(weatherOrder[(idx + 1) % weatherOrder.length]);
}

function onCanvasReady(canvas) {
  renderer = new OpenWorldRacingRenderer(canvas);
  Object.assign(renderer.liveryState, liveryConfig);
  renderer.resize(canvas.clientWidth, canvas.clientHeight);
}

function onOrbitCamera({ dx, dy }) {
  if (!renderer) return;
  if (photoModeActive.value) {
    renderer.photoCam.yaw -= dx * 0.005;
    renderer.photoCam.pitch = Math.max(-0.8, Math.min(0.8, renderer.photoCam.pitch + dy * 0.005));
  } else {
    renderer.orbitYaw -= dx * 0.006;
    renderer.orbitPitch = Math.max(0.02, Math.min(0.65, renderer.orbitPitch + dy * 0.004));
  }
}

function onTouchInput(ev) {
  Object.assign(touchState, ev);
  if (ev.throttle > 0.1) {
    hasDriven.value = true;
    audioEngine.ensureInit();
  }
}

function calibrateGyro() {
  gyroZeroGamma.value = lastRawGamma;
  showToast('Gyro Neutral Calibrated');
}

// Vehicle, Garage, Events, Audio & Studio Handlers
function onSelectCar(carId) {
  sim.selectCar(carId, true);
  currentCar.value = sim.car;
  liveryConfig.primaryColor = sim.car.defaultPrimary;
  liveryConfig.secondaryColor = sim.car.defaultSecondary;
  liveryConfig.underglowColor = sim.car.defaultUnderglow;
  if (renderer) Object.assign(renderer.liveryState, liveryConfig);
  redlineVault.saveCarConfig(carId, sim.tune, liveryConfig);
  showToast(`Swapped to ${sim.car.name}`);
}

function onSelectAssist(presetId) {
  sim.setAssistPreset(presetId);
  autoAccel.value = Boolean(sim.assists.autoAccel);
  touchDrive.value = Boolean(sim.assists.touchDrive);
  showToast(`Assists: ${sim.assists.label}`);
}

function onUpdateTune(nextTune) {
  sim.applyTune(nextTune);
  redlineVault.saveCarConfig(sim.car.id, sim.tune, liveryConfig);
}

function onResetHeat() {
  eventsEngine.resetHeat();
  heatLevel.value = 0;
  showToast('Garage Bay Entered — Heat Cleared');
}

function onStartEvent(eventId) {
  const ev = eventsEngine.startEvent(eventId, sim);
  activeEvent.value = ev;
  activeDrawer.value = null;
  hasDriven.value = true;
  audioEngine.ensureInit();
  showToast(`${ev.icon} ${ev.name} Started!`);
}

function abortEvent() {
  eventsEngine.abortEvent();
  activeEvent.value = null;
  eventPhase.value = 'idle';
}

function onSetWaypoint(ev) {
  eventsEngine.setWaypoint(ev.startX, ev.startZ, ev.name, ev.id);
  waypoint.value = { ...eventsEngine.waypoint };
  showToast(`GPS Locked: ${ev.name}`);
}

function onTeleportDistrict(d) {
  const spawns = {
    expressway: [0, 0, 0],
    downtown: [40, -280, -Math.PI * 0.5],
    touge: [-780, -980, Math.PI * 0.55],
    harbor: [-460, 1150, Math.PI * 0.5]
  };
  const [x, z, h] = spawns[d.id] || [0, 0, 0];
  sim.teleport(x, z, h);
  activeDrawer.value = null;
  showToast(`Fast Traveled: ${d.name}`);
}

function onSelectStation(id) {
  audioEngine.ensureInit();
  audioEngine.setStation(id);
  radioStationId.value = id;
}

function onToggleMute() {
  audioEngine.ensureInit();
  audioMuted.value = !audioMuted.value;
  audioEngine.muted = audioMuted.value;
  audioEngine.setMix('master', audioMix.master);
}

function onUpdateMix({ key, value }) {
  audioEngine.ensureInit();
  audioMix[key] = value;
  audioEngine.setMix(key, value);
}

async function onToggleMic() {
  sensors.mic = await audioEngine.toggleVoiceNitrous();
}

function fireNosPulse() {
  nosPulseTimer = 1.6;
  hasDriven.value = true;
  audioEngine.ensureInit();
}

function onUpdateLivery(next) {
  Object.assign(liveryConfig, next);
  if (renderer) {
    Object.assign(renderer.liveryState, liveryConfig);
    const canvas = renderLiveryDecalCanvas(liveryConfig.layers, liveryConfig.secondaryColor);
    renderer.createLiveryTexture(liveryConfig.layers.length ? canvas : null);
  }
  redlineVault.saveCarConfig(sim.car.id, sim.tune, liveryConfig);
}

function togglePhotoMode() {
  photoModeActive.value = !photoModeActive.value;
  if (renderer) {
    renderer.photoMode = photoModeActive.value;
    if (photoModeActive.value) {
      const s = sim.state;
      renderer.photoCam.x = s.x - Math.sin(s.heading) * 5.2 + Math.cos(s.heading) * 2.4;
      renderer.photoCam.y = s.y + 1.8;
      renderer.photoCam.z = s.z + Math.cos(s.heading) * 5.2 + Math.sin(s.heading) * 2.4;
      renderer.photoCam.yaw = s.heading + 0.35;
      renderer.photoCam.pitch = 0.1;
    }
  }
}

function exportPhotoPng() {
  if (!renderer) return;
  const url = renderer.capturePhotoPng();
  if (!url) return;
  const a = document.createElement('a');
  a.href = url;
  a.download = `neon-redline-photo-${Date.now()}.png`;
  a.click();
  showToast('Photo Mode PNG Exported!');
}

async function saveBestGhost() {
  const count = replayRecorder.saveCurrentAsGhost();
  await redlineVault.saveReplayGhost(`ghost-${Date.now()}`, `${sim.car.name} Ghost`, replayRecorder.bestGhost);
  showToast(`Saved ${count}-frame Personal Best Ghost!`);
}

function scrubReplay(idx) {
  replayPlaying.value = false;
  replayIndex.value = idx;
  const frame = replayRecorder.getPlaybackFrame(idx);
  if (frame) {
    sim.state.x = frame.x;
    sim.state.y = frame.y;
    sim.state.z = frame.z;
    sim.state.heading = frame.heading;
  }
}

function exitReplay() {
  replayPlaying.value = false;
}

async function onSaveCustomEvent(ev) {
  customEvents.value.push(ev);
  await redlineVault.saveCustomEvent(ev);
  showToast(`Saved Custom Event: ${ev.name}`);
}

function onToggleDebug(key) {
  debugOverlays[key] = !debugOverlays[key];
  if (renderer) {
    renderer.debugOverlays[key] = debugOverlays[key];
  }
}

function onSetLux(val) {
  luxLevel.value = val;
  if (luxAuto.value) {
    setTheme(val > 65 ? 'frost' : 'obsidian');
  }
}

async function requestPersistentStorage() {
  if (navigator.storage?.persist) {
    sensors.persistentStorage = await navigator.storage.persist();
  }
}

async function fetchLeaderboard() {
  try {
    const res = await fetch('/api/redline_events');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.leaderboard)) {
        leaderboard.value = data.leaderboard;
        return;
      }
    }
  } catch {
    // Offline fallback below
  }
  leaderboard.value = [
    { id: 'off-1', driver: 'AKIRA_K', carId: 'raiden-gtx', timeMs: 74210, elo: 1840 },
    { id: 'off-2', driver: 'REI_TOUGE', carId: 'hachi-touge', timeMs: 88940, elo: 1795 },
    { id: 'off-3', driver: 'KAI_ROTARY', carId: 'kitsune-rx', timeMs: 65400, elo: 1730 }
  ];
}

async function onFlushSync() {
  const res = await redlineVault.flushSyncQueue();
  pendingSyncCount.value = res.pendingCount;
  showToast(`Synced ${res.syncedCount} queued runs`);
  await fetchLeaderboard();
}

async function onExportVault() {
  const json = await redlineVault.exportAllJson();
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `neon-redline-vault-${Date.now()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// Keyboard Listeners
function onKeyDown(e) {
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
  const code = e.code;
  keys[code] = true;

  if (code === 'KeyW' || code === 'ArrowUp') {
    hasDriven.value = true;
    audioEngine.ensureInit();
  }
  if (code === 'KeyZ') {
    trigger360();
  }
  if (code === 'ShiftLeft' || code === 'ShiftRight') {
    hasDriven.value = true;
    audioEngine.ensureInit();
  }
  if (code === 'KeyC') cycleCam();
  if (code === 'KeyE') sim.shiftUp();
  if (code === 'KeyQ') sim.shiftDown();
  if (code === 'KeyH') {
    sim.state.highBeamFlash = 0.45;
    audioEngine.triggerHorn();
  }
  if (code === 'KeyP') {
    e.preventDefault();
    togglePhotoMode();
  }
  if (code === 'KeyM') {
    e.preventDefault();
    toggleDrawer('map');
  }
  if (code === 'Tab') {
    e.preventDefault();
    audioEngine.ensureInit();
    const next = audioEngine.cycleStation();
    radioStationId.value = next.id;
    showToast(`${next.icon} ${next.name}`);
  }
}

function onKeyUp(e) {
  keys[e.code] = false;
}

// 200 Hz / DeviceOrientation Gyro Handler
let lastRawGamma = 0;
function onDeviceOrientation(e) {
  if (typeof e.gamma === 'number') {
    sensors.gyro = true;
    lastRawGamma = e.gamma;
    const norm = Math.max(-1, Math.min(1, (e.gamma - gyroZeroGamma.value) / 32));
    gyroSteer.value = norm;
  }
}

// Gamepad Polling (W3C Gamepad API, 0.08 deadzone, cubic steering curve, dual-rumble)
function pollGamepad() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const pad of pads) {
    if (!pad) continue;
    sensors.gamepad = true;
    const rawX = pad.axes[0] || 0;
    const dz = 0.08;
    const adj = Math.abs(rawX) < dz ? 0 : (rawX - Math.sign(rawX) * dz) / (1 - dz);
    const cubicSteer = adj * adj * adj * 0.65 + adj * 0.35;
    const throttle = pad.buttons[7]?.value || 0;
    const brake = pad.buttons[6]?.value || 0;
    const handbrake = Boolean(pad.buttons[0]?.pressed);
    const nitrous = Boolean(pad.buttons[2]?.pressed);
    return { steer: cubicSteer, throttle, brake, handbrake, nitrous, pad };
  }
  return null;
}

// Main 60 FPS Game Loop
let rafId = 0;
let lastFrameTime = performance.now();

function mainLoop(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) * 0.001));
  lastFrameTime = now;

  if (nosPulseTimer > 0) nosPulseTimer = Math.max(0, nosPulseTimer - dt);
  if (sim.state.highBeamFlash > 0) sim.state.highBeamFlash = Math.max(0, sim.state.highBeamFlash - dt);

  const micShout = audioEngine.sampleMicShout();
  micRms.value = audioEngine.micRms;

  const gp = pollGamepad();

  const kbSteer = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  const kbThrottle = keys.KeyW || keys.ArrowUp ? 1 : 0;
  const kbBrake = keys.KeyS || keys.ArrowDown ? 1 : 0;
  const kbHandbrake = Boolean(keys.Space);
  const kbNitrous = Boolean(keys.ShiftLeft || keys.ShiftRight);
  const kbRewind = Boolean(keys.KeyR);

  const effectiveGyro = sensors.gyro ? gyroSteer.value : simGyroVal.value;
  const inputs = {
    steer: Math.max(-1, Math.min(1, kbSteer + touchState.steer + (gp?.steer || 0) + (viewportMode.value === 'mobile' ? effectiveGyro * 0.6 : 0))),
    throttle: Math.max(kbThrottle, touchState.throttle, gp?.throttle || 0),
    brake: Math.max(kbBrake, touchState.brake, gp?.brake || 0),
    handbrake: kbHandbrake || touchState.handbrake || Boolean(gp?.handbrake),
    nitrous: kbNitrous || touchState.nitrous || Boolean(gp?.nitrous) || nosPulseTimer > 0 || micShout,
    spin360: spin360Queued,
    rewind: kbRewind
  };
  spin360Queued = false;

  if (photoModeActive.value && renderer) {
    // Photo Mode Free-Fly Camera WASD
    const flySpeed = 14 * dt;
    const sy = Math.sin(renderer.photoCam.yaw);
    const cy = Math.cos(renderer.photoCam.yaw);
    if (kbThrottle) {
      renderer.photoCam.x += sy * flySpeed;
      renderer.photoCam.z -= cy * flySpeed;
    }
    if (kbBrake) {
      renderer.photoCam.x -= sy * flySpeed;
      renderer.photoCam.z += cy * flySpeed;
    }
    if (kbSteer !== 0) {
      renderer.photoCam.x += cy * kbSteer * flySpeed;
      renderer.photoCam.z += sy * kbSteer * flySpeed;
    }
    Object.assign(renderer.photoCam, photoCam);
  } else if (replayPlaying.value && replayRecorder.frames.length > 0) {
    replayIndex.value = (replayIndex.value + 1) % replayRecorder.frames.length;
    scrubReplay(replayIndex.value);
  } else {
    // Asphalt Slow-Mo Hitstop during Knockdowns!
    const simDt = eventsEngine.slowMoTimer > 0 ? dt * 0.28 : dt;

    const evCallbacks = {
      onKnockdown: (label, cash, rep) => {
        profile.cash += cash;
        profile.reputation += rep;
        profile.repLevel = 1 + Math.floor(profile.reputation / 350);
        audioEngine.triggerKnockdownCrunch();
        showStuntBanner(`${label} +$${cash}`, 2400);
      },
      onStunt: (st) => {
        if (st.cash) profile.cash += st.cash;
        if (st.type === 'nitro_bottle') {
          audioEngine.triggerNitroBottlePickup(st.label.includes('BLUE'));
        } else if (st.type === 'spin360') {
          audioEngine.trigger360Whoosh();
        }
        showStuntBanner(st.cash ? `${st.label} +$${st.cash}` : st.label, 1800);
      },
      onCloseCall: (cash, combo) => {
        profile.cash += cash;
        audioEngine.triggerTrafficPassbyDoppler(telemetry.value?.speedMs || 42);
        showStuntBanner(`⚡ NEAR MISS ${combo}x +$${cash}`, 1600);
      },
      onSpeedCamera: (cam, kmh) => {
        showToast(`📸 ${cam.name}: ${kmh} km/h!`);
      },
      onHeatEvaded: () => {
        showToast('🕶️ Patrol Evaded — Heat Cleared');
      },
      onEventFinish: async (banner, ev) => {
        profile.cash += banner.rewardCash;
        profile.reputation += banner.rewardRep;
        profile.repLevel = 1 + Math.floor(profile.reputation / 350);
        if (banner.topSpeedKmh > profile.topSpeedKmh) profile.topSpeedKmh = banner.topSpeedKmh;
        if (banner.driftScore > profile.bestDriftScore) profile.bestDriftScore = banner.driftScore;
        await redlineVault.saveProfile(profile);
        await redlineVault.queueLeaderboardSubmission({
          driver: profile.driverName,
          carId: sim.car.id,
          eventId: ev.id,
          timeMs: banner.timeMs || 60000,
          topSpeedKmh: banner.topSpeedKmh,
          elo: profile.elo
        });
        const syncRes = await redlineVault.flushSyncQueue();
        pendingSyncCount.value = syncRes.pendingCount;
        fetchLeaderboard();
        showToast(
          `${banner.won ? '🏆 VICTORY' : '🏁 FINISHED'}: ${banner.eventName} (+$${banner.rewardCash.toLocaleString()})`,
          4200
        );
      }
    };

    // Step 120 Hz Asphalt Car Physics + Rival AI + Knockdowns + Stunts
    const obstacles = eventsEngine.getCollisionObstacles(sim, evCallbacks);
    const tel = sim.step(simDt, inputs, obstacles);
    eventsEngine.step(simDt, sim, tel, evCallbacks);

    if (tel.nitroMode !== prevNitroMode) {
      if (tel.nitroMode !== 'off') {
        audioEngine.triggerNitroIgnition(tel.nitroMode);
      }
      prevNitroMode = tel.nitroMode;
    }

    replayRecorder.recordFrame(sim.state, tel, inputs);
    replayFramesCount.value = replayRecorder.frames.length;

    // Step Hooke's-Law Spring Bank
    springBank.tachRpm.setTarget(tel.rpm);
    springBank.speedKmh.setTarget(tel.speedKmh);
    springBank.nitrousPct.setTarget(tel.nitrousTank);
    springBank.wheelAngle.setTarget(inputs.steer * 115);
    springBank.heatScale.setTarget(eventsEngine.heatLevel > 0 ? 1.0 + Math.sin(now * 0.008) * 0.08 : 1);
    springBank.camLagYaw.setTarget(-sim.state.yawRate * 0.09);
    springBank.camDriftSwing.setTarget((tel.driftAngleDeg * Math.PI) / 180 * 1.4);

    for (const key of Object.keys(springBank)) {
      springBank[key].step(dt);
    }

    springSnap.tachRpm = springBank.tachRpm.value;
    springSnap.speedKmh = springBank.speedKmh.value;
    springSnap.nitrousPct = springBank.nitrousPct.value;
    springSnap.wheelDeg = springBank.wheelAngle.value;
    springSnap.heatScale = springBank.heatScale.value;

    // Gamepad dual-rumble & mobile haptics feedback
    if (gp?.pad?.vibrationActuator && (tel.collisionImpact > 0.2 || tel.slipRatio > 0.35)) {
      gp.pad.vibrationActuator.playEffect?.('dual-rumble', {
        duration: 80,
        strongMagnitude: Math.min(1, tel.collisionImpact),
        weakMagnitude: Math.min(1, tel.slipRatio)
      }).catch?.(() => {});
    }
    if (hasDriven.value && sensors.haptics && (tel.collisionImpact > 0.45 || tel.shiftKick > 0.75)) {
      navigator.vibrate?.(tel.collisionImpact > 0.45 ? [45, 20, 35] : 18);
    }

    // Update Procedural Web Audio
    audioEngine.update(dt, sim.car, sim.state, tel, sim.weather);

    // Update Vue HUD snapshots
    telemetry.value = tel;
    carState.value = { ...sim.state };
    eventPhase.value = eventsEngine.eventPhase;
    countdownSec.value = Math.max(0, eventsEngine.countdownTimer).toFixed(1);
    eventProgress.value = { ...eventsEngine.eventProgress };
    heatLevel.value = eventsEngine.heatLevel;
    isCoolingDown.value = eventsEngine.isCoolingDown;
    isRewinding.value = sim.isRewinding;
    waypoint.value = { ...eventsEngine.waypoint };
  }

  if (renderer) {
    renderer.resize(renderer.canvas.clientWidth, renderer.canvas.clientHeight);
    renderer.render(dt, sim, eventsEngine, telemetry.value, springBank);
  }

  rafId = requestAnimationFrame(mainLoop);
}

function onOnline() {
  redlineVault.flushSyncQueue().then((res) => {
    pendingSyncCount.value = res.pendingCount;
  });
}

onMounted(async () => {
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('deviceorientation', onDeviceOrientation);
  window.addEventListener('online', onOnline);

  const loaded = await redlineVault.loadProfile();
  Object.assign(profile, loaded);
  const savedCustom = await redlineVault.getAll('custom_events');
  customEvents.value = savedCustom;
  const syncItems = await redlineVault.getAll('offline_sync_queue');
  pendingSyncCount.value = syncItems.filter((i) => i.status === 'PENDING_SYNC').length;

  await fetchLeaderboard();
  lastFrameTime = performance.now();
  rafId = requestAnimationFrame(mainLoop);
});

onUnmounted(() => {
  cancelAnimationFrame(rafId);
  window.removeEventListener('keydown', onKeyDown);
  window.removeEventListener('keyup', onKeyUp);
  window.removeEventListener('deviceorientation', onDeviceOrientation);
  window.removeEventListener('online', onOnline);
});
</script>

<style scoped>
.app-root {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.fullscreen-frame {
  width: 100%;
  height: 100%;
}
</style>
