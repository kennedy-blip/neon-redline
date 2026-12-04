<template>
  <aside class="glass-drawer left glass-panel glass-strong wide z-drawer">
    <div class="row-between">
      <h3 class="section-title">OPEN WORLD MAP, 6 EVENTS & RIVALS</h3>
      <button class="pill-chip tactile-btn" @click="$emit('close')">✕ Close</button>
    </div>

    <!-- Interactive 40 km² 4-District Map -->
    <div class="map-wrap">
      <canvas ref="mapCanvasEl" width="560" height="250" class="world-map-canvas" @click="onMapClick"></canvas>
      <div class="district-chips">
        <button
          v-for="d in districts"
          :key="d.id"
          class="pill-chip tactile-btn"
          @click="$emit('teleport-district', d)"
        >
          <span :style="{ color: d.color }">●</span> {{ d.name }}
        </button>
      </div>
    </div>

    <!-- All 6 Event Types + Custom Events -->
    <div>
      <div class="sub-label">6 STREET RACING EVENT DISCIPLINES (CLICK TO TELEPORT & START)</div>
      <div class="events-grid">
        <div v-for="ev in allEvents" :key="ev.id" class="event-card">
          <div class="row-between">
            <strong>{{ ev.icon }} {{ ev.name }}</strong>
            <span class="mono reward">+${{ ev.rewardCash.toLocaleString() }}</span>
          </div>
          <div class="ev-type">{{ ev.typeLabel }} · {{ ev.district.toUpperCase() }}</div>
          <p class="ev-desc">{{ ev.description }}</p>
          <div class="row-between">
            <button class="pill-chip tactile-btn" @click="$emit('set-waypoint', ev)">📍 GPS Route</button>
            <button class="neon-btn primary tactile-btn" @click="$emit('start-event', ev.id)">Start Event</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Go 1.22 / Offline JS Leaderboard -->
    <div>
      <div class="row-between" style="margin-bottom: 6px">
        <span class="sub-label" style="margin: 0">VERIFIED GHOST LEADERBOARD (GO API + OFFLINE MIRROR)</span>
        <button class="pill-chip tactile-btn" @click="$emit('refresh-leaderboard')">↻ Refresh</button>
      </div>
      <div class="lb-table mono">
        <div v-for="(row, idx) in leaderboard" :key="row.id" class="lb-row">
          <span>#{{ idx + 1 }} {{ row.driver }}</span>
          <span>{{ row.carId }}</span>
          <span>{{ (row.timeMs / 1000).toFixed(2) }}s</span>
          <span style="color: var(--neon-cyan)">Elo {{ row.elo }}</span>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { WORLD_DISTRICTS, WORLD_ROAD_NETWORK } from '../engines/carDynamicsEngine.js';
import { EVENT_CATALOG } from '../engines/raceEventsRivalAiEngine.js';

const props = defineProps({
  carState: { type: Object, required: true },
  waypoint: { type: Object, required: true },
  customEvents: { type: Array, default: () => [] },
  leaderboard: { type: Array, default: () => [] }
});

const emit = defineEmits([
  'close',
  'start-event',
  'set-waypoint',
  'teleport-district',
  'refresh-leaderboard'
]);

const mapCanvasEl = ref(null);
const districts = WORLD_DISTRICTS;
const allEvents = computed(() => [...EVENT_CATALOG, ...props.customEvents]);

let drawTimer = null;

function worldToCanvas(wx, wz, w, h) {
  const x = ((wx + 2800) / 5000) * w;
  const y = ((wz + 2600) / 5000) * h;
  return [x, y];
}

function drawWorldMap() {
  const canvas = mapCanvasEl.value;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = '#050914';
  ctx.fillRect(0, 0, w, h);

  // Subtle grid
  ctx.strokeStyle = 'rgba(0, 240, 255, 0.06)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < w; gx += 40) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke();
  }
  for (let gy = 0; gy < h; gy += 40) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke();
  }

  // Draw all 4 district road splines
  const roadColors = {
    expressway: '#00F0FF',
    touge: '#F59E0B',
    harbor: '#10B981',
    downtown: '#FF2A85'
  };
  for (const road of WORLD_ROAD_NETWORK.allRoads) {
    ctx.strokeStyle = roadColors[road.id] || '#94A3B8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    road.pts.forEach((pt, idx) => {
      const [cx, cy] = worldToCanvas(pt.x, pt.z, w, h);
      if (idx === 0) ctx.moveTo(cx, cy);
      else ctx.lineTo(cx, cy);
    });
    ctx.closePath();
    ctx.stroke();
  }

  // Event Markers
  for (const ev of allEvents.value) {
    const [ex, ey] = worldToCanvas(ev.startX, ev.startZ, w, h);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ex, ey, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Waypoint ping
  if (props.waypoint) {
    const [wx, wy] = worldToCanvas(props.waypoint.x, props.waypoint.z, w, h);
    ctx.strokeStyle = '#00F0FF';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(wx, wy, 9, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Player dot
  const [px, py] = worldToCanvas(props.carState.x || 0, props.carState.z || 0, w, h);
  ctx.fillStyle = '#FF2A85';
  ctx.beginPath();
  ctx.arc(px, py, 6, 0, Math.PI * 2);
  ctx.fill();
}

function onMapClick(e) {
  const rect = e.currentTarget.getBoundingClientRect();
  const rx = (e.clientX - rect.left) / rect.width;
  const ry = (e.clientY - rect.top) / rect.height;
  const wx = rx * 5000 - 2800;
  const wz = ry * 5000 - 2600;
  emit('set-waypoint', { startX: wx, startZ: wz, name: 'Custom Map Pin', id: 'custom-pin' });
}

onMounted(() => {
  drawWorldMap();
  drawTimer = setInterval(drawWorldMap, 120);
});

onUnmounted(() => {
  if (drawTimer) clearInterval(drawTimer);
});
</script>

<style scoped>
.sub-label {
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  margin-bottom: 6px;
}

.map-wrap {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.world-map-canvas {
  width: 100%;
  height: auto;
  border-radius: 14px;
  border: 1px solid var(--glass-border);
  cursor: crosshair;
}

.district-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.events-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 8px;
}

.event-card {
  padding: 10px;
  border-radius: 14px;
  border: 1px solid var(--glass-border);
  background: rgba(255, 255, 255, 0.04);
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 12px;
}

.reward {
  color: #34d399;
  font-size: 11px;
  font-weight: 700;
}

.ev-type {
  font-size: 10px;
  color: var(--neon-cyan);
  font-weight: 700;
}

.ev-desc {
  margin: 0;
  font-size: 11px;
  color: var(--text-muted);
  line-height: 1.35;
}

.lb-table {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 11px;
}

.lb-row {
  display: grid;
  grid-template-columns: 1.3fr 1fr 0.7fr 0.8fr;
  padding: 6px 9px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.04);
}
</style>
