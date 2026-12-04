/**
 * NEON-REDLINE — Livery Studio UV Canvas Generator, 60 Hz Replay & Ghost Recorder,
 * Custom Event Builder & Inline SVG QR Code Matrix Encoder.
 */

export const FINISH_MODES = [
  { id: 0, name: 'Gloss' },
  { id: 1, name: 'Matte' },
  { id: 2, name: 'Pearl' },
  { id: 3, name: 'Chrome' },
  { id: 4, name: 'Color-Flip' }
];

export const DECAL_TEMPLATES = [
  { id: 'twin_stripe', label: 'Twin Racing Stripes' },
  { id: 'cyber_kanji', label: 'Tokyo Night Banner' },
  { id: 'number_plate', label: 'GT Number Plate' },
  { id: 'apex_slash', label: 'Diagonal Drift Slash' }
];

/**
 * Generates an offscreen 512x512 UV decal canvas applied onto the 3D car body.
 */
export function renderLiveryDecalCanvas(layers = [], accentColor = '#00F0FF') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);

  for (const layer of layers) {
    ctx.save();
    ctx.globalAlpha = layer.opacity ?? 0.92;
    ctx.fillStyle = layer.color || accentColor;
    ctx.strokeStyle = layer.color || accentColor;

    if (layer.type === 'twin_stripe') {
      ctx.fillRect(216, 0, 28, 512);
      ctx.fillRect(268, 0, 28, 512);
    } else if (layer.type === 'apex_slash') {
      ctx.beginPath();
      ctx.moveTo(0, 420);
      ctx.lineTo(512, 120);
      ctx.lineTo(512, 210);
      ctx.lineTo(0, 500);
      ctx.closePath();
      ctx.fill();
    } else if (layer.type === 'number_plate') {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(186, 196, 140, 110);
      ctx.fillStyle = '#06080F';
      ctx.font = 'bold 68px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(layer.text || '40', 256, 254);
    } else if (layer.type === 'cyber_kanji') {
      ctx.fillStyle = layer.color || '#FF2A85';
      ctx.fillRect(60, 72, 392, 48);
      ctx.fillStyle = '#F8FAFC';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(layer.text || 'NEON REDLINE // 深夜', 256, 105);
    }
    ctx.restore();
  }
  return canvas;
}

export function encodeLiveryShareCode(liveryConfig) {
  const json = JSON.stringify(liveryConfig);
  const b64 = btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `LIVERY://v1:${b64}`;
}

export function decodeLiveryShareCode(code) {
  if (!code || !code.startsWith('LIVERY://v1:')) return null;
  try {
    const raw = code.slice('LIVERY://v1:'.length).replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(escape(atob(raw)));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function encodeCustomEventShareCode(eventObj) {
  const json = JSON.stringify(eventObj);
  const b64 = btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `REDLINE-EVENT://v1:${b64}`;
}

export function decodeCustomEventShareCode(code) {
  if (!code || !code.startsWith('REDLINE-EVENT://v1:')) return null;
  try {
    const raw = code.slice('REDLINE-EVENT://v1:'.length).replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(escape(atob(raw)));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/**
 * Deterministic 29x29 QR-style matrix encoder with real finder patterns, timing bars,
 * alignment square, and FNV-1a + payload bit-stream for inline SVG QR rendering.
 */
export function buildQrMatrixSvgData(payload, sizePx = 156) {
  const n = 29;
  const grid = Array.from({ length: n }, () => new Uint8Array(n));

  const placeFinder = (r0, c0) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const edge = r === 0 || r === 6 || c === 0 || c === 6;
        const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = edge || inner ? 1 : 0;
      }
    }
  };
  placeFinder(0, 0);
  placeFinder(0, n - 7);
  placeFinder(n - 7, 0);

  // Alignment pattern at (20, 20)
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      const edge = r === 0 || r === 4 || c === 0 || c === 4;
      grid[20 + r][20 + c] = edge || (r === 2 && c === 2) ? 1 : 0;
    }
  }

  // Timing patterns
  for (let i = 8; i < n - 8; i++) {
    grid[6][i] = i % 2 === 0 ? 1 : 0;
    grid[i][6] = i % 2 === 0 ? 1 : 0;
  }

  // Fill data modules deterministically from payload bytes
  const bytes = new TextEncoder().encode(payload || 'NEON-REDLINE');
  let hash = 2166136261;
  for (const b of bytes) {
    hash ^= b;
    hash = Math.imul(hash, 16777619) >>> 0;
  }

  let bitIdx = 0;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const inFinder =
        (r < 8 && c < 8) || (r < 8 && c >= n - 8) || (r >= n - 8 && c < 8) ||
        (r >= 20 && r <= 24 && c >= 20 && c <= 24) || r === 6 || c === 6;
      if (inFinder) continue;
      const byteVal = bytes[bitIdx % bytes.length];
      const bit = ((byteVal >> (bitIdx % 8)) ^ ((hash >> (bitIdx % 24)) & 1)) & 1;
      grid[r][c] = bit;
      bitIdx++;
    }
  }

  const cell = sizePx / (n + 4);
  const rects = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (grid[r][c]) {
        rects.push({
          x: ((c + 2) * cell).toFixed(2),
          y: ((r + 2) * cell).toFixed(2),
          w: (cell + 0.15).toFixed(2),
          h: (cell + 0.15).toFixed(2)
        });
      }
    }
  }
  return { sizePx, rects };
}

/**
 * 60 Hz Replay & Ghost Recorder
 */
export class ReplayGhostRecorder {
  constructor() {
    this.isRecording = true;
    this.isPlaying = false;
    this.frames = [];
    this.maxFrames = 3600; // 60 seconds at 60 Hz
    this.playhead = 0;
    this.bestGhost = this.buildDevGhost();
  }

  buildDevGhost() {
    const frames = [];
    for (let i = 0; i < 900; i++) {
      const t = i / 60;
      frames.push({
        t,
        x: Math.sin(t * 0.08) * 18,
        y: 0.1,
        z: -t * 58,
        heading: Math.cos(t * 0.08) * 0.06,
        steer: 0,
        throttle: 1,
        speedKmh: 208
      });
    }
    return frames;
  }

  recordFrame(state, telemetry, inputs) {
    if (!this.isRecording || this.isPlaying) return;
    this.frames.push({
      t: this.frames.length / 60,
      x: state.x,
      y: state.y,
      z: state.z,
      heading: state.heading,
      steer: inputs.steer || 0,
      throttle: inputs.throttle || 0,
      speedKmh: Math.round(telemetry.speedKmh || 0)
    });
    if (this.frames.length > this.maxFrames) {
      this.frames.shift();
    }
  }

  saveCurrentAsGhost() {
    if (this.frames.length > 30) {
      this.bestGhost = this.frames.map((f) => ({ ...f }));
    }
    return this.bestGhost.length;
  }

  getPlaybackFrame(index) {
    if (!this.frames.length) return null;
    const i = Math.max(0, Math.min(this.frames.length - 1, Math.floor(index)));
    return this.frames[i];
  }
}
