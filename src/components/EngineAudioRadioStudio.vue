<template>
  <aside class="glass-drawer glass-panel glass-strong z-drawer">
    <div class="row-between">
      <h3 class="section-title">NIGHT RADIO & ENGINE AUDIO</h3>
      <button class="pill-chip tactile-btn" @click="$emit('close')">✕ Close</button>
    </div>

    <!-- 4-Station Procedural Night Radio Dial -->
    <div>
      <div class="sub-label">4-STATION PROCEDURAL RADIO (100% WEB AUDIO API)</div>
      <div class="station-grid">
        <button
          v-for="st in stations"
          :key="st.id"
          class="station-card tactile-btn"
          :class="{ active: stationId === st.id }"
          @click="$emit('select-station', st.id)"
        >
          <div class="station-head">
            <span>{{ st.icon }} {{ st.name }}</span>
            <span v-if="st.bpm > 0" class="mono">{{ st.bpm }} BPM</span>
          </div>
          <div class="station-genre">{{ st.genre }}</div>
        </button>
      </div>
    </div>

    <!-- Audio Synth Mixer -->
    <div class="mixer-box">
      <div class="row-between">
        <span class="sub-label" style="margin: 0">PROCEDURAL AUDIO MIXER</span>
        <button class="pill-chip tactile-btn" @click="$emit('toggle-mute')">
          {{ muted ? '🔇 Unmute' : '🔊 Active' }}
        </button>
      </div>

      <label class="slider-item">
        <div class="row-between"><span>Master Gain</span><span class="mono">{{ Math.round(mix.master * 100) }}%</span></div>
        <input type="range" min="0" max="1" step="0.02" :value="mix.master" class="neon-range" @input="updateMix('master', $event)" />
      </label>

      <label class="slider-item">
        <div class="row-between"><span>Engine Harmonics ({{ currentCar.engineType }})</span><span class="mono">{{ Math.round(mix.engine * 100) }}%</span></div>
        <input type="range" min="0" max="1" step="0.02" :value="mix.engine" class="neon-range" @input="updateMix('engine', $event)" />
      </label>

      <label class="slider-item">
        <div class="row-between"><span>Turbo Whistle & BOV / Pops</span><span class="mono">{{ Math.round(mix.turboExhaust * 100) }}%</span></div>
        <input type="range" min="0" max="1" step="0.02" :value="mix.turboExhaust" class="neon-range" @input="updateMix('turboExhaust', $event)" />
      </label>

      <label class="slider-item">
        <div class="row-between"><span>Tire Squeal & Rain Roof</span><span class="mono">{{ Math.round(mix.tiresEnv * 100) }}%</span></div>
        <input type="range" min="0" max="1" step="0.02" :value="mix.tiresEnv" class="neon-range" @input="updateMix('tiresEnv', $event)" />
      </label>

      <label class="slider-item">
        <div class="row-between"><span>Night Radio Level</span><span class="mono">{{ Math.round(mix.radio * 100) }}%</span></div>
        <input type="range" min="0" max="1" step="0.02" :value="mix.radio" class="neon-range" @input="updateMix('radio', $event)" />
      </label>
    </div>

    <!-- Hardware Gatekeeper: Microphone Voice-Shout Nitrous -->
    <div class="voice-box">
      <div class="row-between">
        <span class="sub-label" style="margin: 0">VOICE-SHOUT NITROUS TRIGGER</span>
        <span class="badge-status" :class="micActive ? 'badge-active' : 'badge-sim'">
          {{ micActive ? 'ACTIVE' : 'TAP FALLBACK' }}
        </span>
      </div>
      <p class="hint">
        Shout into your mic above threshold to fire Nitrous, or use the 1-tap pulse fallback below.
      </p>
      <div class="rms-bar-wrap">
        <div class="rms-bar-fill" :style="{ width: `${Math.min(100, micRms * 220)}%` }"></div>
      </div>
      <div class="grid-2" style="margin-top: 8px">
        <button class="neon-btn tactile-btn" @click="$emit('toggle-mic')">
          {{ micActive ? 'Disable Mic Gate' : 'Enable Mic Shout' }}
        </button>
        <button class="neon-btn primary tactile-btn" @click="$emit('fire-nos-pulse')">
          🔥 1-Tap Nitrous Boost
        </button>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { RADIO_STATIONS } from '../engines/engineProceduralAudioEngine.js';

defineProps({
  stationId: { type: String, default: 'neon_drive' },
  muted: { type: Boolean, default: false },
  mix: { type: Object, required: true },
  currentCar: { type: Object, required: true },
  micActive: { type: Boolean, default: false },
  micRms: { type: Number, default: 0 }
});

const emit = defineEmits(['close', 'select-station', 'toggle-mute', 'update-mix', 'toggle-mic', 'fire-nos-pulse']);

const stations = RADIO_STATIONS;

function updateMix(key, e) {
  emit('update-mix', { key, value: Number(e.target.value) });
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

.station-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.station-card {
  text-align: left;
  padding: 10px;
  border-radius: 13px;
  border: 1px solid var(--glass-border);
  background: rgba(255, 255, 255, 0.04);
  color: var(--text-main);
}

.station-card.active {
  border-color: var(--neon-cyan);
  background: rgba(0, 240, 255, 0.14);
}

.station-head {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  font-weight: 800;
}

.station-genre {
  font-size: 10px;
  color: var(--text-muted);
  margin-top: 3px;
}

.mixer-box,
.voice-box {
  padding: 12px;
  border-radius: 14px;
  border: 1px solid var(--glass-border);
  background: rgba(0, 0, 0, 0.24);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.slider-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-size: 11px;
}

.hint {
  margin: 0;
  font-size: 11px;
  color: var(--text-muted);
}

.rms-bar-wrap {
  width: 100%;
  height: 7px;
  border-radius: 99px;
  background: rgba(255, 255, 255, 0.12);
  overflow: hidden;
}

.rms-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--neon-cyan), var(--neon-primary));
}
</style>
