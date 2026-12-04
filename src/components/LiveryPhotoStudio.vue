<template>
  <aside class="glass-drawer glass-panel glass-strong wide z-drawer">
    <div class="row-between">
      <h3 class="section-title">LIVERY, PHOTO MODE, REPLAY & EVENT BUILDER</h3>
      <button class="pill-chip tactile-btn" @click="$emit('close')">✕ Close</button>
    </div>

    <div class="tab-strip">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        class="pill-chip tactile-btn"
        :class="{ active: activeTab === tab.id }"
        @click="activeTab = tab.id"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- TAB 1: LIVERY STUDIO -->
    <div v-if="activeTab === 'livery'" class="tab-body">
      <div class="grid-2">
        <label class="slider-item">
          <span>Paint Finish</span>
          <select v-model.number="localLivery.finishType" class="neon-select" @change="applyLivery">
            <option v-for="f in finishes" :key="f.id" :value="f.id">{{ f.name }}</option>
          </select>
        </label>
        <label class="slider-item">
          <span>Underglow Neon</span>
          <div class="row-between">
            <input v-model="localLivery.underglowOn" type="checkbox" @change="applyLivery" />
            <input v-model="localLivery.underglowColor" type="color" @input="applyLivery" />
          </div>
        </label>
      </div>

      <div class="grid-2">
        <label class="slider-item">
          <span>Primary Paint</span>
          <input v-model="localLivery.primaryColor" type="color" @input="applyLivery" />
        </label>
        <label class="slider-item">
          <span>Secondary / Flip Accent</span>
          <input v-model="localLivery.secondaryColor" type="color" @input="applyLivery" />
        </label>
      </div>

      <div class="grid-2">
        <label class="slider-item">
          <div class="row-between"><span>Window Tint</span><span class="mono">{{ Math.round(localLivery.windowTint * 100) }}%</span></div>
          <input v-model.number="localLivery.windowTint" type="range" min="0.1" max="0.95" step="0.05" class="neon-range" @input="applyLivery" />
        </label>
        <label class="slider-item">
          <span>Wheel Style</span>
          <select v-model="localLivery.wheelStyle" class="neon-select" @change="applyLivery">
            <option value="sport5">TE-37 Sport 5-Spoke</option>
            <option value="dish">Deep-Dish Drift Mesh</option>
            <option value="turbofan">Night Aero Turbofan</option>
            <option value="forged">Gold Forged Touge</option>
          </select>
        </label>
      </div>

      <div>
        <div class="sub-label">UV DECAL LAYERS (PRO+)</div>
        <div class="row-between" style="flex-wrap: wrap; gap: 6px">
          <button
            v-for="tpl in decalTemplates"
            :key="tpl.id"
            class="pill-chip tactile-btn"
            :disabled="role === 'rookie'"
            @click="addDecal(tpl.id)"
          >
            + {{ tpl.label }}
          </button>
          <button class="pill-chip tactile-btn" @click="clearDecals">Clear Decals</button>
        </div>
      </div>

      <div class="share-box">
        <div class="sub-label">LIVERY SHARE CODE (SAVED TO INDEXEDDB)</div>
        <div class="row-between" style="gap: 6px">
          <input v-model="liveryShareInput" class="neon-input" placeholder="LIVERY://v1:..." />
          <button class="neon-btn tactile-btn" @click="importLiveryCode">Import</button>
        </div>
      </div>
    </div>

    <!-- TAB 2: PHOTO MODE -->
    <div v-else-if="activeTab === 'photo'" class="tab-body">
      <div class="row-between">
        <span>Freeze World & Free-Fly Camera (P)</span>
        <button class="neon-btn primary tactile-btn" @click="$emit('toggle-photo-mode')">
          {{ photoModeActive ? 'Resume Driving' : 'Enter Photo Mode' }}
        </button>
      </div>

      <label class="slider-item">
        <div class="row-between"><span>Focal Length / FOV</span><span class="mono">{{ photoCam.fovDeg }}°</span></div>
        <input v-model.number="photoCam.fovDeg" type="range" min="22" max="92" step="1" class="neon-range" />
      </label>

      <label class="slider-item">
        <div class="row-between"><span>Aperture DoF Blur</span><span class="mono">{{ photoCam.dofStrength.toFixed(2) }}</span></div>
        <input v-model.number="photoCam.dofStrength" type="range" min="0" max="1" step="0.05" class="neon-range" />
      </label>

      <label class="slider-item">
        <div class="row-between"><span>Exposure</span><span class="mono">{{ photoCam.exposure.toFixed(2) }} EV</span></div>
        <input v-model.number="photoCam.exposure" type="range" min="0.5" max="1.8" step="0.04" class="neon-range" />
      </label>

      <label class="slider-item">
        <span>Color Grading Filter</span>
        <select v-model.number="photoCam.filterMode" class="neon-select">
          <option :value="0">Obsidian Standard</option>
          <option :value="1">Cyber Neon Boost</option>
          <option :value="2">Tokyo Night Film</option>
          <option :value="3">Noir Monochrome</option>
          <option :value="4">Pre-Dawn Warmth</option>
        </select>
      </label>

      <div class="row-between">
        <label class="row-between" style="gap: 8px">
          <input v-model="photoCam.longExposure" type="checkbox" />
          <span>Long-Exposure Light Trails</span>
        </label>
        <button class="neon-btn cyan tactile-btn" @click="$emit('export-photo-png')">
          📸 Export PNG Snapshot
        </button>
      </div>
    </div>

    <!-- TAB 3: 60 HZ REPLAY & GHOST -->
    <div v-else-if="activeTab === 'replay'" class="tab-body">
      <div class="row-between">
        <span class="mono">60 Hz Replay Buffer: {{ replayFramesCount }} frames ({{ (replayFramesCount / 60).toFixed(1) }}s)</span>
        <button class="neon-btn tactile-btn" @click="$emit('save-ghost')">Save Best Ghost</button>
      </div>
      <label class="slider-item">
        <div class="row-between"><span>Scrub Timeline</span><span class="mono">Frame {{ replayIndex }}</span></div>
        <input
          type="range"
          min="0"
          :max="Math.max(0, replayFramesCount - 1)"
          :value="replayIndex"
          class="neon-range"
          @input="$emit('scrub-replay', Number($event.target.value))"
        />
      </label>
      <div class="grid-2">
        <button class="neon-btn primary tactile-btn" @click="$emit('toggle-replay-play')">
          {{ replayPlaying ? '⏸ Pause Replay' : '▶ Play Replay' }}
        </button>
        <button class="neon-btn tactile-btn" @click="$emit('exit-replay')">Return to Live Car</button>
      </div>
    </div>

    <!-- TAB 4: PRO EVENT BUILDER + INLINE SVG QR -->
    <div v-else class="tab-body">
      <div v-if="role === 'rookie'" class="hint-text">
        Switch header role to Touge Master (Pro) or Chief Race Engineer (Admin) to build & share custom events.
      </div>
      <div class="grid-2">
        <input v-model="builderName" class="neon-input" placeholder="Custom Event Name" />
        <select v-model="builderType" class="neon-select">
          <option value="circuit">Sprint / Circuit</option>
          <option value="drift">Drift Zone</option>
          <option value="touge">Touge Duel</option>
        </select>
      </div>
      <div class="grid-2">
        <button class="neon-btn tactile-btn" :disabled="role === 'rookie'" @click="dropCheckpoint">
          + Drop Checkpoint Here ({{ builderCheckpoints.length }})
        </button>
        <button class="neon-btn primary tactile-btn" :disabled="role === 'rookie'" @click="publishCustomEvent">
          Generate Share Code & QR
        </button>
      </div>

      <div v-if="eventShareCode" class="qr-share-row">
        <svg :width="qrData.sizePx" :height="qrData.sizePx" viewBox="0 0 156 156" class="qr-svg">
          <rect width="156" height="156" rx="10" fill="#F8FAFC" />
          <rect
            v-for="(r, idx) in qrData.rects"
            :key="idx"
            :x="r.x"
            :y="r.y"
            :width="r.w"
            :height="r.h"
            fill="#06080F"
          />
        </svg>
        <div style="flex: 1; display: flex; flex-direction: column; gap: 6px">
          <div class="sub-label" style="margin: 0">SCAN ON ANDROID .APK OR COPY CODE</div>
          <textarea :value="eventShareCode" readonly rows="3" class="neon-input"></textarea>
        </div>
      </div>

      <div class="row-between" style="gap: 6px">
        <input v-model="importEventCode" class="neon-input" placeholder="Paste REDLINE-EVENT://v1:..." />
        <button class="neon-btn tactile-btn" @click="importCustomEvent">Import Event</button>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import {
  FINISH_MODES,
  DECAL_TEMPLATES,
  encodeLiveryShareCode,
  decodeLiveryShareCode,
  encodeCustomEventShareCode,
  decodeCustomEventShareCode,
  buildQrMatrixSvgData
} from '../engines/liveryReplayBuilderEngine.js';

const props = defineProps({
  livery: { type: Object, required: true },
  photoModeActive: { type: Boolean, default: false },
  photoCam: { type: Object, required: true },
  role: { type: String, default: 'rookie' },
  carState: { type: Object, required: true },
  replayFramesCount: { type: Number, default: 0 },
  replayIndex: { type: Number, default: 0 },
  replayPlaying: { type: Boolean, default: false }
});

const emit = defineEmits([
  'close',
  'update-livery',
  'toggle-photo-mode',
  'export-photo-png',
  'save-ghost',
  'scrub-replay',
  'toggle-replay-play',
  'exit-replay',
  'save-custom-event'
]);

const tabs = [
  { id: 'livery', label: '🎨 Livery Studio' },
  { id: 'photo', label: '📸 Photo Mode' },
  { id: 'replay', label: '⏪ Replay & Ghost' },
  { id: 'builder', label: '🛠️ Event Builder QR' }
];

const activeTab = ref('livery');
const finishes = FINISH_MODES;
const decalTemplates = DECAL_TEMPLATES;

const localLivery = reactive({
  finishType: props.livery.finishType ?? 0,
  primaryColor: props.livery.primaryColor ?? '#FF2A85',
  secondaryColor: props.livery.secondaryColor ?? '#00F0FF',
  underglowOn: props.livery.underglowOn ?? true,
  underglowColor: props.livery.underglowColor ?? '#00F0FF',
  windowTint: props.livery.windowTint ?? 0.72,
  wheelStyle: props.livery.wheelStyle ?? 'sport5',
  layers: [...(props.livery.layers || [])]
});

const liveryShareInput = ref(encodeLiveryShareCode(localLivery));

function applyLivery() {
  liveryShareInput.value = encodeLiveryShareCode(localLivery);
  emit('update-livery', { ...localLivery, layers: [...localLivery.layers] });
}

function addDecal(type) {
  localLivery.layers.push({
    type,
    color: localLivery.secondaryColor,
    text: type === 'number_plate' ? '40' : 'NEON REDLINE',
    opacity: 0.92
  });
  applyLivery();
}

function clearDecals() {
  localLivery.layers = [];
  applyLivery();
}

function importLiveryCode() {
  const decoded = decodeLiveryShareCode(liveryShareInput.value.trim());
  if (!decoded) return;
  Object.assign(localLivery, decoded);
  applyLivery();
}

// Event Builder state
const builderName = ref('Midnight Custom Run');
const builderType = ref('circuit');
const builderCheckpoints = ref([]);
const eventShareCode = ref('');
const importEventCode = ref('');

const qrData = computed(() => buildQrMatrixSvgData(eventShareCode.value || 'REDLINE-EVENT://v1:DEMO', 156));

function dropCheckpoint() {
  builderCheckpoints.value.push({
    x: Math.round(props.carState.x || 0),
    z: Math.round(props.carState.z || 0)
  });
}

function publishCustomEvent() {
  const start = builderCheckpoints.value[0] || {
    x: Math.round(props.carState.x || 0),
    z: Math.round(props.carState.z || 0)
  };
  const customEv = {
    id: `custom-${Date.now()}`,
    type: builderType.value,
    typeLabel: `Custom ${builderType.value.toUpperCase()}`,
    icon: '📍',
    name: builderName.value || 'Custom Night Run',
    district: props.carState.district || 'expressway',
    roadId: 'expressway',
    startX: start.x,
    startZ: start.z,
    startHeading: props.carState.heading || 0,
    checkpoints: builderCheckpoints.value,
    rivalsCount: builderType.value === 'drift' ? 0 : 1,
    rewardCash: 12000,
    rewardRep: 300,
    description: 'Player-created custom route shared via QR / REDLINE-EVENT code.'
  };
  eventShareCode.value = encodeCustomEventShareCode(customEv);
  emit('save-custom-event', customEv);
}

function importCustomEvent() {
  const decoded = decodeCustomEventShareCode(importEventCode.value.trim());
  if (!decoded) return;
  eventShareCode.value = importEventCode.value.trim();
  emit('save-custom-event', decoded);
}
</script>

<style scoped>
.tab-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tab-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: 12px;
}

.sub-label {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  margin-bottom: 5px;
}

.slider-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.share-box {
  padding: 10px;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid var(--glass-border);
}

.qr-share-row {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 10px;
  border-radius: 14px;
  background: rgba(0, 0, 0, 0.25);
  border: 1px solid var(--glass-border);
}

.qr-svg {
  border-radius: 10px;
  flex-shrink: 0;
}

.hint-text {
  font-size: 11px;
  color: var(--neon-amber);
}
</style>
