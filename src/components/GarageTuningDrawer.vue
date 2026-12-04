<template>
  <aside class="glass-drawer glass-panel glass-strong z-drawer">
    <div class="row-between">
      <h3 class="section-title">GARAGE & DYNO TUNING</h3>
      <button class="pill-chip tactile-btn" @click="$emit('close')">✕ Close</button>
    </div>

    <!-- 5 Hero Cars Instant Swap -->
    <div>
      <div class="sub-label">5 HERO CARS (INSTANT SWAP)</div>
      <div class="car-list">
        <button
          v-for="c in heroCars"
          :key="c.id"
          class="car-card tactile-btn"
          :class="{ active: c.id === currentCar.id }"
          @click="$emit('select-car', c.id)"
        >
          <div class="row-between">
            <strong>
              <span class="mono" style="color: var(--neon-amber); margin-right: 4px">[{{ c.carClass }} · {{ c.rank }}]</span>
              {{ c.name }}
            </strong>
            <span class="mono badge-dt">{{ c.drivetrain }} · {{ c.engineType }}</span>
          </div>
          <div class="car-tag">{{ c.tagline }}</div>
        </button>
      </div>
    </div>

    <!-- Driving Assist Presets (1-Tap) -->
    <div>
      <div class="sub-label">DRIVING ASSISTS (1-TAP PRESET)</div>
      <div class="grid-3">
        <button
          v-for="p in assistPresetsList"
          :key="p.id"
          class="neon-btn tactile-btn"
          :class="{ primary: assists.id === p.id }"
          :disabled="p.id === 'pro' && role === 'rookie'"
          @click="$emit('select-assist', p.id)"
        >
          {{ p.label }}
        </button>
      </div>
      <div v-if="role === 'rookie'" class="hint-text">
        Pro Sim & advanced sliders unlock in Touge Master (Pro) or Chief Race Engineer (Admin).
      </div>
    </div>

    <!-- Live Dyno Chart (HP & Torque vs RPM) -->
    <div class="dyno-box">
      <div class="row-between">
        <span class="sub-label" style="margin: 0">LIVE DYNO CURVE</span>
        <span class="mono" style="font-size: 11px; color: var(--neon-cyan)">
          {{ predicted.peakHp }} HP · {{ predicted.zeroTo100 }}s (0–100) · {{ predicted.topSpeedKmh }} km/h
        </span>
      </div>
      <svg viewBox="0 0 320 110" class="dyno-svg">
        <line x1="10" y1="95" x2="310" y2="95" stroke="rgba(255,255,255,0.18)" />
        <polyline :points="hpPolyline" fill="none" stroke="#00F0FF" stroke-width="2.4" />
        <polyline :points="tqPolyline" fill="none" stroke="#FF2A85" stroke-width="2.0" stroke-dasharray="4 3" />
      </svg>
      <div class="row-between mono" style="font-size: 10px; color: var(--text-muted)">
        <span style="color: #00F0FF">━ HP Curve</span>
        <span style="color: #FF2A85">┄ Torque Nm</span>
        <span>Lat Grip: {{ predicted.lateralG }}g</span>
      </div>
    </div>

    <!-- 1-Tap Tune Presets + Compare Tune -->
    <div>
      <div class="row-between" style="margin-bottom: 6px">
        <span class="sub-label" style="margin: 0">1-TAP TUNE PRESETS</span>
        <button class="pill-chip tactile-btn" @click="showCompare = !showCompare">
          {{ showCompare ? 'Hide Compare' : 'Compare Tune' }}
        </button>
      </div>
      <div class="preset-row">
        <button
          v-for="(preset, key) in tunePresets"
          :key="key"
          class="pill-chip tactile-btn"
          :class="{ active: activePresetKey === key }"
          @click="applyPreset(key)"
        >
          {{ preset.name }}
        </button>
      </div>
      <div v-if="showCompare" class="compare-box mono">
        <div>Baseline Stock → Current Tune</div>
        <div>0–100 km/h: {{ basePredicted.zeroTo100 }}s → <b>{{ predicted.zeroTo100 }}s</b></div>
        <div>Top Speed: {{ basePredicted.topSpeedKmh }} → <b>{{ predicted.topSpeedKmh }} km/h</b></div>
        <div>Lateral Grip: {{ basePredicted.lateralG }}g → <b>{{ predicted.lateralG }}g</b></div>
      </div>
    </div>

    <!-- Pro+ Garage Tuning Sliders -->
    <div class="tuning-grid" :class="{ locked: role === 'rookie' }">
      <div class="sub-label">PRO CHASSIS, DRIVETRAIN & TIRE SETUP</div>

      <label class="slider-item">
        <div class="row-between"><span>Tire Compound</span><span class="mono">{{ tune.tireCompound.toUpperCase() }}</span></div>
        <select v-model="localTune.tireCompound" class="neon-select" :disabled="role === 'rookie'" @change="pushTune">
          <option v-for="(tc, k) in tireCompounds" :key="k" :value="k">{{ tc.name }} (μ={{ tc.muDry }})</option>
        </select>
      </label>

      <label class="slider-item">
        <div class="row-between"><span>Tire Pressure</span><span class="mono">{{ localTune.tirePressurePsi }} PSI</span></div>
        <input v-model.number="localTune.tirePressurePsi" type="range" min="20" max="44" step="1" class="neon-range" :disabled="role === 'rookie'" @input="pushTune" />
      </label>

      <label class="slider-item">
        <div class="row-between"><span>Turbo Boost Scale</span><span class="mono">{{ localTune.boostScale.toFixed(2) }}x</span></div>
        <input v-model.number="localTune.boostScale" type="range" min="0.8" max="1.35" step="0.02" class="neon-range" :disabled="role === 'rookie'" @input="pushTune" />
      </label>

      <label class="slider-item">
        <div class="row-between"><span>Final Drive Ratio</span><span class="mono">{{ localTune.finalDriveScale.toFixed(2) }}x</span></div>
        <input v-model.number="localTune.finalDriveScale" type="range" min="0.80" max="1.25" step="0.01" class="neon-range" :disabled="role === 'rookie'" @input="pushTune" />
      </label>

      <label class="slider-item">
        <div class="row-between"><span>LSD Lock Ratio</span><span class="mono">{{ Math.round(localTune.lsdLock * 100) }}%</span></div>
        <input v-model.number="localTune.lsdLock" type="range" min="0.1" max="1.0" step="0.02" class="neon-range" :disabled="role === 'rookie'" @input="pushTune" />
      </label>

      <label class="slider-item" v-if="currentCar.drivetrain === 'AWD'">
        <div class="row-between"><span>AWD Front Torque Split</span><span class="mono">{{ Math.round(localTune.awdFrontSplit * 100) }}% F</span></div>
        <input v-model.number="localTune.awdFrontSplit" type="range" min="0.05" max="0.55" step="0.01" class="neon-range" :disabled="role === 'rookie'" @input="pushTune" />
      </label>

      <label class="slider-item">
        <div class="row-between"><span>Spring Stiffness</span><span class="mono">{{ localTune.suspensionStiffness.toFixed(2) }}x</span></div>
        <input v-model.number="localTune.suspensionStiffness" type="range" min="0.7" max="1.45" step="0.02" class="neon-range" :disabled="role === 'rookie'" @input="pushTune" />
      </label>

      <label class="slider-item">
        <div class="row-between"><span>Camber Angle</span><span class="mono">{{ localTune.camberDeg.toFixed(1) }}°</span></div>
        <input v-model.number="localTune.camberDeg" type="range" min="-5.0" max="0" step="0.2" class="neon-range" :disabled="role === 'rookie'" @input="pushTune" />
      </label>

      <label class="slider-item">
        <div class="row-between"><span>Rear Wing Aero</span><span class="mono">{{ Math.round(localTune.wingAngle * 100) }}%</span></div>
        <input v-model.number="localTune.wingAngle" type="range" min="0" max="1" step="0.02" class="neon-range" :disabled="role === 'rookie'" @input="pushTune" />
      </label>

      <label class="slider-item">
        <div class="row-between"><span>Brake Bias (Front)</span><span class="mono">{{ Math.round(localTune.brakeBias * 100) }}%</span></div>
        <input v-model.number="localTune.brakeBias" type="range" min="0.45" max="0.75" step="0.01" class="neon-range" :disabled="role === 'rookie'" @input="pushTune" />
      </label>
    </div>

    <!-- Cool off Heat at Garage -->
    <button v-if="heatLevel > 0" class="neon-btn cyan tactile-btn" @click="$emit('reset-heat')">
      🧼 Enter Garage Bay — Clear Heat ({{ heatLevel }} 🔥)
    </button>
  </aside>
</template>

<script setup>
import { reactive, ref, computed, watch } from 'vue';
import {
  HERO_CARS,
  TIRE_COMPOUNDS,
  TUNE_PRESETS,
  ASSIST_PRESETS,
  computeDynoCurve,
  predictTuneMetrics
} from '../engines/carDynamicsEngine.js';

const props = defineProps({
  currentCar: { type: Object, required: true },
  tune: { type: Object, required: true },
  assists: { type: Object, required: true },
  role: { type: String, default: 'rookie' },
  heatLevel: { type: Number, default: 0 }
});

const emit = defineEmits(['close', 'select-car', 'select-assist', 'update-tune', 'reset-heat']);

const heroCars = HERO_CARS;
const tireCompounds = TIRE_COMPOUNDS;
const tunePresets = TUNE_PRESETS;
const assistPresetsList = Object.values(ASSIST_PRESETS);

const localTune = reactive({ ...props.tune });
const activePresetKey = ref('grip');
const showCompare = ref(false);

watch(
  () => props.tune,
  (val) => {
    Object.assign(localTune, val);
  },
  { deep: true }
);

const dynoPoints = computed(() => computeDynoCurve(props.currentCar, localTune));
const predicted = computed(() => predictTuneMetrics(props.currentCar, localTune));
const basePredicted = computed(() => predictTuneMetrics(props.currentCar, TUNE_PRESETS.grip));

const hpPolyline = computed(() => {
  const pts = dynoPoints.value;
  const maxHp = Math.max(400, ...pts.map((p) => p.hp));
  return pts
    .map((p, i) => {
      const x = 10 + (i / (pts.length - 1)) * 300;
      const y = 95 - (p.hp / maxHp) * 82;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
});

const tqPolyline = computed(() => {
  const pts = dynoPoints.value;
  const maxTq = Math.max(400, ...pts.map((p) => p.torqueNm));
  return pts
    .map((p, i) => {
      const x = 10 + (i / (pts.length - 1)) * 300;
      const y = 95 - (p.torqueNm / maxTq) * 82;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
});

function pushTune() {
  emit('update-tune', { ...localTune });
}

function applyPreset(key) {
  activePresetKey.value = key;
  Object.assign(localTune, TUNE_PRESETS[key]);
  pushTune();
}
</script>

<style scoped>
.sub-label {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  margin-bottom: 6px;
}

.car-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.car-card {
  width: 100%;
  text-align: left;
  padding: 8px 11px;
  border-radius: 12px;
  border: 1px solid var(--glass-border);
  background: rgba(255, 255, 255, 0.04);
  color: var(--text-main);
}

.car-card.active {
  border-color: var(--neon-cyan);
  background: rgba(0, 240, 255, 0.14);
}

.badge-dt {
  font-size: 10px;
  color: var(--neon-cyan);
}

.car-tag {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 2px;
}

.dyno-box {
  padding: 10px;
  border-radius: 14px;
  background: rgba(0, 0, 0, 0.28);
  border: 1px solid var(--glass-border);
}

.dyno-svg {
  width: 100%;
  height: 92px;
  margin-top: 4px;
}

.preset-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.compare-box {
  margin-top: 8px;
  padding: 8px 10px;
  border-radius: 10px;
  background: rgba(0, 240, 255, 0.08);
  border: 1px solid rgba(0, 240, 255, 0.28);
  font-size: 11px;
  line-height: 1.5;
}

.tuning-grid {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.tuning-grid.locked {
  opacity: 0.55;
}

.slider-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-size: 11px;
}

.hint-text {
  font-size: 10px;
  color: var(--neon-amber);
  margin-top: 5px;
}
</style>
