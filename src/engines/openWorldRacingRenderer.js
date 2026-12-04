/**
 * NEON-REDLINE — WebGL2 60 FPS Open-World Night Racing Renderer
 * Wet-Asphalt Reflections, Volumetric Headlights, 4 Districts, Taillight Trails,
 * Particle Smoke/Rain/Flames, Post-FX & Photo Mode.
 */

import shaderSource from '../shaders/neonRedlineWorldPbr.glsl';
import { WORLD_ROAD_NETWORK, SPEED_CAMERAS, JUMP_RAMPS } from './carDynamicsEngine.js';

function parseShaderStages(src) {
  const markers = [
    'VERTEX_WORLD',
    'FRAGMENT_WORLD',
    'VERTEX_PARTICLE',
    'FRAGMENT_PARTICLE',
    'VERTEX_POST',
    'FRAGMENT_POST'
  ];
  const stages = {};
  for (let i = 0; i < markers.length; i++) {
    const key = markers[i];
    const token = `// === ${key} ===`;
    const start = src.indexOf(token);
    if (start === -1) continue;
    let end = src.length;
    for (let j = i + 1; j < markers.length; j++) {
      const nextIdx = src.indexOf(`// === ${markers[j]} ===`, start + token.length);
      if (nextIdx !== -1) {
        end = nextIdx;
        break;
      }
    }
    stages[key] = src.slice(start + token.length, end).trim();
  }
  return stages;
}

function compileShader(gl, type, source) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, source);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(`Shader compile error: ${info}`);
  }
  return sh;
}

function createProgram(gl, vertSrc, fragSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(prog);
    gl.deleteProgram(prog);
    throw new Error(`Program link error: ${info}`);
  }
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  return prog;
}

// ============================================================================
// COMPACT COLUMN-MAJOR MATRIX MATH (ZERO ALLOCATION IN HOT LOOP)
// ============================================================================

function mat4Identity(out) {
  out.fill(0);
  out[0] = out[5] = out[10] = out[15] = 1;
  return out;
}

function mat4Perspective(out, fovyRad, aspect, near, far) {
  const f = 1.0 / Math.tan(fovyRad * 0.5);
  const nf = 1 / (near - far);
  out.fill(0);
  out[0] = f / Math.max(0.1, aspect);
  out[5] = f;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
  return out;
}

function mat4LookAt(out, eye, target, up) {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len;
  zy /= len;
  zz /= len;

  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  len = Math.hypot(xx, xy, xz) || 1;
  xx /= len;
  xy /= len;
  xz /= len;

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  out[0] = xx; out[4] = xy; out[8] = xz; out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
  out[1] = yx; out[5] = yy; out[9] = yz; out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  out[2] = zx; out[6] = zy; out[10] = zz; out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  out[3] = 0; out[7] = 0; out[11] = 0; out[15] = 1;
  return out;
}

function mat4Multiply(out, a, b) {
  for (let col = 0; col < 4; col++) {
    const b0 = b[col * 4];
    const b1 = b[col * 4 + 1];
    const b2 = b[col * 4 + 2];
    const b3 = b[col * 4 + 3];
    out[col * 4] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

function mat4FromTransform(out, tx, ty, tz, rotY, rotX = 0, rotZ = 0, sx = 1, sy = 1, sz = 1) {
  const cy = Math.cos(rotY);
  const sy_ = Math.sin(rotY);
  const cx = Math.cos(rotX);
  const sx_ = Math.sin(rotX);
  const cz = Math.cos(rotZ);
  const sz_ = Math.sin(rotZ);

  // R = Ry * Rx * Rz
  const m00 = cy * cz + sy_ * sx_ * sz_;
  const m01 = cy * (-sz_) + sy_ * sx_ * cz;
  const m02 = sy_ * cx;

  const m10 = cx * sz_;
  const m11 = cx * cz;
  const m12 = -sx_;

  const m20 = -sy_ * cz + cy * sx_ * sz_;
  const m21 = sy_ * sz_ + cy * sx_ * cz;
  const m22 = cy * cx;

  out[0] = m00 * sx; out[4] = m01 * sy; out[8] = m02 * sz; out[12] = tx;
  out[1] = m10 * sx; out[5] = m11 * sy; out[9] = m12 * sz; out[13] = ty;
  out[2] = m20 * sx; out[6] = m21 * sy; out[10] = m22 * sz; out[14] = tz;
  out[3] = 0; out[7] = 0; out[11] = 0; out[15] = 1;
  return out;
}

function mat3FromMat4Upper(out, m) {
  out[0] = m[0]; out[1] = m[1]; out[2] = m[2];
  out[3] = m[4]; out[4] = m[5]; out[5] = m[6];
  out[6] = m[8]; out[7] = m[9]; out[8] = m[10];
  return out;
}

function hexToRgb01(hex) {
  const clean = (hex || '#ffffff').replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16) || 0xffffff;
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

// ============================================================================
// GEOMETRY BUILDER (POSITION + NORMAL + UV + RGBA VERTEX ATTRIBUTES)
// ============================================================================

class MeshBuilder {
  constructor() {
    this.data = [];
    this.count = 0;
  }

  pushVertex(x, y, z, nx, ny, nz, u, v, r, g, b, a = 1) {
    this.data.push(x, y, z, nx, ny, nz, u, v, r, g, b, a);
    this.count += 1;
  }

  addQuad(p0, p1, p2, p3, nx, ny, nz, r, g, b, a = 1, uvScaleU = 1, uvScaleV = 1) {
    this.pushVertex(p0[0], p0[1], p0[2], nx, ny, nz, 0, 0, r, g, b, a);
    this.pushVertex(p1[0], p1[1], p1[2], nx, ny, nz, uvScaleU, 0, r, g, b, a);
    this.pushVertex(p2[0], p2[1], p2[2], nx, ny, nz, uvScaleU, uvScaleV, r, g, b, a);

    this.pushVertex(p0[0], p0[1], p0[2], nx, ny, nz, 0, 0, r, g, b, a);
    this.pushVertex(p2[0], p2[1], p2[2], nx, ny, nz, uvScaleU, uvScaleV, r, g, b, a);
    this.pushVertex(p3[0], p3[1], p3[2], nx, ny, nz, 0, uvScaleV, r, g, b, a);
  }

  addCarBodyBox(cx, cy, cz, w, h, d, r, g, b, a = 1) {
    const hw = w * 0.5;
    const hh = h * 0.5;
    const hd = d * 0.5;
    const x0 = cx - hw, x1 = cx + hw;
    const y0 = cy - hh, y1 = cy + hh;
    const z0 = cz - hd, z1 = cz + hd;
    const u0 = Math.max(0, Math.min(1, (x0 + 1.0) / 2.0));
    const u1 = Math.max(0, Math.min(1, (x1 + 1.0) / 2.0));
    const v0 = Math.max(0, Math.min(1, (z0 + 2.3) / 4.6));
    const v1 = Math.max(0, Math.min(1, (z1 + 2.3) / 4.6));

    const pushUvQuad = (p0, p1, p2, p3, nx, ny, nz, qu0, qv0, qu1, qv1) => {
      this.pushVertex(p0[0], p0[1], p0[2], nx, ny, nz, qu0, qv0, r, g, b, a);
      this.pushVertex(p1[0], p1[1], p1[2], nx, ny, nz, qu1, qv0, r, g, b, a);
      this.pushVertex(p2[0], p2[1], p2[2], nx, ny, nz, qu1, qv1, r, g, b, a);
      this.pushVertex(p0[0], p0[1], p0[2], nx, ny, nz, qu0, qv0, r, g, b, a);
      this.pushVertex(p2[0], p2[1], p2[2], nx, ny, nz, qu1, qv1, r, g, b, a);
      this.pushVertex(p3[0], p3[1], p3[2], nx, ny, nz, qu0, qv1, r, g, b, a);
    };

    // Top (+Y) mapped directly into car top-down livery UV space
    pushUvQuad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 0, 1, 0, u0, v1, u1, v0);
    // Bottom (-Y)
    pushUvQuad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], 0, -1, 0, 0, 0, 0.05, 0.05);
    // Front (-Z) & Back (+Z)
    pushUvQuad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], 0, 0, -1, u1, 0.05, u0, 0.15);
    pushUvQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 0, 0, 1, u0, 0.85, u1, 0.95);
    // Side doors (-X, +X)
    pushUvQuad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], -1, 0, 0, 0.15, v0, 0.35, v1);
    pushUvQuad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 1, 0, 0, 0.65, v1, 0.85, v0);
  }

  addBox(cx, cy, cz, w, h, d, r, g, b, a = 1) {
    const hw = w * 0.5;
    const hh = h * 0.5;
    const hd = d * 0.5;
    const x0 = cx - hw, x1 = cx + hw;
    const y0 = cy - hh, y1 = cy + hh;
    const z0 = cz - hd, z1 = cz + hd;
    // Top (+Y)
    this.addQuad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 0, 1, 0, r, g, b, a);
    // Bottom (-Y)
    this.addQuad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], 0, -1, 0, r, g, b, a);
    // Front (-Z)
    this.addQuad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], 0, 0, -1, r, g, b, a);
    // Back (+Z)
    this.addQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 0, 0, 1, r, g, b, a);
    // Left (-X)
    this.addQuad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], -1, 0, 0, r, g, b, a);
    // Right (+X)
    this.addQuad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 1, 0, 0, r, g, b, a);
  }

  addCylinderX(cx, cy, cz, radius, width, segs, r, g, b, a = 1) {
    const x0 = cx - width * 0.5;
    const x1 = cx + width * 0.5;
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const y0 = cy + Math.cos(a0) * radius;
      const z0 = cz + Math.sin(a0) * radius;
      const y1 = cy + Math.cos(a1) * radius;
      const z1 = cz + Math.sin(a1) * radius;
      const ny = Math.cos((a0 + a1) * 0.5);
      const nz = Math.sin((a0 + a1) * 0.5);
      this.addQuad([x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1], 0, ny, nz, r, g, b, a);
      // Side caps
      this.pushVertex(x0, cy, cz, -1, 0, 0, 0.5, 0.5, r * 0.85, g * 0.85, b * 0.85, a);
      this.pushVertex(x0, y1, z1, -1, 0, 0, 1, 0.5, r * 0.85, g * 0.85, b * 0.85, a);
      this.pushVertex(x0, y0, z0, -1, 0, 0, 0.5, 1, r * 0.85, g * 0.85, b * 0.85, a);

      this.pushVertex(x1, cy, cz, 1, 0, 0, 0.5, 0.5, r * 0.85, g * 0.85, b * 0.85, a);
      this.pushVertex(x1, y0, z0, 1, 0, 0, 0.5, 1, r * 0.85, g * 0.85, b * 0.85, a);
      this.pushVertex(x1, y1, z1, 1, 0, 0, 1, 0.5, r * 0.85, g * 0.85, b * 0.85, a);
    }
  }
}

function uploadMesh(gl, builder) {
  const vao = gl.createVertexArray();
  const vbo = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(builder.data), gl.STATIC_DRAW);

  const stride = 12 * 4;
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 3 * 4);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 2, gl.FLOAT, false, stride, 6 * 4);
  gl.enableVertexAttribArray(3);
  gl.vertexAttribPointer(3, 4, gl.FLOAT, false, stride, 8 * 4);

  gl.bindVertexArray(null);
  return { vao, vbo, count: builder.count };
}

export class OpenWorldRacingRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = canvas.getContext('webgl2', {
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true
    });

    this.ready = false;
    this.ecoMode = false;
    this.cameraMode = 0; // 0=Chase, 1=Far Chase, 2=Hood, 3=Cockpit, 4=Bumper
    this.cameraModeNames = ['Chase', 'Far Chase', 'Hood', 'Cockpit', 'Bumper'];
    this.orbitYaw = 0;
    this.orbitPitch = 0.16;

    // Photo mode controls
    this.photoMode = false;
    this.photoCam = {
      x: 0,
      y: 3.5,
      z: 10,
      yaw: 0,
      pitch: 0.12,
      fovDeg: 52,
      dofStrength: 0.35,
      exposure: 1.08,
      filterMode: 0,
      longExposure: false
    };

    // Livery & visual customizer state
    this.liveryState = {
      finishType: 0, // 0=gloss, 1=matte, 2=pearl, 3=chrome, 4=colorFlip
      primaryColor: '#FF2A85',
      secondaryColor: '#00F0FF',
      underglowOn: true,
      underglowColor: '#00F0FF',
      windowTint: 0.72,
      wheelColor: '#E2E8F0'
    };

    this.debugOverlays = {
      showTireVectors: false,
      showRacingLine: false
    };

    // Persistent taillight ribbon trails & particle pool
    this.trailPoints = [];
    this.particles = [];
    this.maxParticles = 420;
    this.time = 0;

    // Scratch matrices
    this.projMat = new Float32Array(16);
    this.viewMat = new Float32Array(16);
    this.viewProjMat = new Float32Array(16);
    this.modelMat = new Float32Array(16);
    this.normalMat = new Float32Array(9);
    this.identityMat = mat4Identity(new Float32Array(16));
    this.identityNorm = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]);

    if (this.gl) {
      this.initGl();
    }
  }

  initGl() {
    const gl = this.gl;
    const stages = parseShaderStages(shaderSource);

    this.worldProg = createProgram(gl, stages.VERTEX_WORLD, stages.FRAGMENT_WORLD);
    this.particleProg = createProgram(gl, stages.VERTEX_PARTICLE, stages.FRAGMENT_PARTICLE);
    this.postProg = createProgram(gl, stages.VERTEX_POST, stages.FRAGMENT_POST);

    // Cache uniform locations
    this.worldU = this.getUniforms(gl, this.worldProg, [
      'uModel', 'uViewProj', 'uNormalMat', 'uCamPos', 'uTime', 'uWetness',
      'uFogDensity', 'uFogColor', 'uSkyTop', 'uSkyHorizon', 'uSunDir',
      'uHeadlightPos[0]', 'uHeadlightPos[1]', 'uHeadlightDir', 'uHeadlightPower',
      'uMaterialKind', 'uFinishType', 'uPaintPrimary', 'uPaintSecondary',
      'uUnderglowOn', 'uUnderglowColor', 'uCarPosXZ', 'uDamageFactor',
      'uLiveryTex', 'uHasLiveryTex', 'uReflectionTex', 'uHasReflectionTex', 'uResolution'
    ]);
    this.worldNeonPosLocs = [];
    this.worldNeonColLocs = [];
    for (let i = 0; i < 8; i++) {
      this.worldNeonPosLocs.push(gl.getUniformLocation(this.worldProg, `uNeonLights[${i}]`));
      this.worldNeonColLocs.push(gl.getUniformLocation(this.worldProg, `uNeonColors[${i}]`));
    }

    this.postU = this.getUniforms(gl, this.postProg, [
      'uSceneTex', 'uAccumTex', 'uSpeedNorm', 'uNitrousActive',
      'uShockwavePulse', 'uNitroMode',
      'uExposure', 'uDofStrength', 'uLongExposureMix', 'uFilterMode', 'uTime'
    ]);
    this.partU = this.getUniforms(gl, this.particleProg, ['uViewProj', 'uPixelRatio']);

    // Build static 40 km² open-world meshes
    this.buildWorldMeshes();
    this.buildCarMeshes();
    this.buildQuadAndBuffers();
    this.createLiveryTexture(null);
    this.resize(this.canvas.clientWidth || 1280, this.canvas.clientHeight || 720);

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);
    this.ready = true;
  }

  getUniforms(gl, prog, names) {
    const out = {};
    for (const n of names) {
      out[n] = gl.getUniformLocation(prog, n);
    }
    return out;
  }

  createFbo(w, h) {
    const gl = this.gl;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const depth = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);

    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { fbo, tex, depth, w, h };
  }

  resize(cssWidth, cssHeight) {
    if (!this.gl) return;
    const gl = this.gl;
    const dpr = Math.min(window.devicePixelRatio || 1, this.ecoMode ? 1.25 : 1.75);
    const w = Math.max(320, Math.floor(cssWidth * dpr));
    const h = Math.max(200, Math.floor(cssHeight * dpr));
    if (this.canvas.width === w && this.canvas.height === h && this.sceneFbo) return;

    this.canvas.width = w;
    this.canvas.height = h;
    this.dpr = dpr;

    const cleanup = (f) => {
      if (!f) return;
      gl.deleteFramebuffer(f.fbo);
      gl.deleteTexture(f.tex);
      gl.deleteRenderbuffer(f.depth);
    };
    cleanup(this.sceneFbo);
    cleanup(this.reflFbo);
    cleanup(this.accumFbo);

    this.sceneFbo = this.createFbo(w, h);
    const reflScale = this.ecoMode ? 0.25 : 0.45;
    this.reflFbo = this.createFbo(Math.max(160, Math.floor(w * reflScale)), Math.max(90, Math.floor(h * reflScale)));
    this.accumFbo = this.createFbo(w, h);
  }

  setEcoMode(enabled) {
    this.ecoMode = Boolean(enabled);
    this.maxParticles = this.ecoMode ? 140 : 420;
    this.resize(this.canvas.clientWidth || 1280, this.canvas.clientHeight || 720);
  }

  createLiveryTexture(sourceCanvas) {
    const gl = this.gl;
    if (!gl) return;
    if (!this.liveryTex) {
      this.liveryTex = gl.createTexture();
    }
    gl.bindTexture(gl.TEXTURE_2D, this.liveryTex);
    if (sourceCanvas) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sourceCanvas);
      this.hasLiveryTex = 1;
    } else {
      const empty = new Uint8Array([0, 0, 0, 0]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, empty);
      this.hasLiveryTex = 0;
    }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  buildQuadAndBuffers() {
    const gl = this.gl;
    // Fullscreen quad for post pass
    this.quadVao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    gl.bindVertexArray(this.quadVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    // Dynamic particles buffer (x,y,z, r,g,b,a, size) = 8 floats
    this.partVao = gl.createVertexArray();
    this.partVbo = gl.createBuffer();
    gl.bindVertexArray(this.partVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.partVbo);
    gl.bufferData(gl.ARRAY_BUFFER, this.maxParticles * 8 * 4, gl.DYNAMIC_DRAW);
    const pStride = 8 * 4;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, pStride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, pStride, 3 * 4);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, pStride, 7 * 4);

    // Dynamic emissive trail / debug lines buffer (same vertex format as world: 12 floats)
    this.dynVao = gl.createVertexArray();
    this.dynVbo = gl.createBuffer();
    gl.bindVertexArray(this.dynVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.dynVbo);
    gl.bufferData(gl.ARRAY_BUFFER, 4096 * 12 * 4, gl.DYNAMIC_DRAW);
    const wStride = 12 * 4;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, wStride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, wStride, 3 * 4);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, wStride, 6 * 4);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 4, gl.FLOAT, false, wStride, 8 * 4);

    gl.bindVertexArray(null);
  }

  buildWorldMeshes() {
    const gl = this.gl;
    const roadMesh = new MeshBuilder();
    const cityMesh = new MeshBuilder();
    const emissiveMesh = new MeshBuilder();

    // Base ground terrain & bay water plane
    roadMesh.addQuad(
      [-3400, -0.35, -3400],
      [3400, -0.35, -3400],
      [3400, -0.35, 3400],
      [-3400, -0.35, 3400],
      0, 1, 0,
      0.045, 0.055, 0.085, 1, 80, 80
    );

    // Harbor & Airfield open tarmac pad
    roadMesh.addQuad(
      [-1960, 0.02, 1020],
      [-480, 0.02, 1020],
      [-480, 0.02, 2180],
      [-1960, 0.02, 2180],
      0, 1, 0,
      0.09, 0.10, 0.13, 1, 20, 20
    );

    // Drag strip glowing start gantry & 1.2km lane strips
    emissiveMesh.addBox(-460, 6.2, 1150, 1.2, 0.6, 26, 0.0, 0.94, 1.0, 1);
    cityMesh.addBox(-460, 3.2, 1136, 0.8, 6.4, 0.8, 0.16, 0.2, 0.28, 1);
    cityMesh.addBox(-460, 3.2, 1164, 0.8, 6.4, 0.8, 0.16, 0.2, 0.28, 1);
    emissiveMesh.addBox(-1660, 6.2, 1150, 1.2, 0.6, 26, 1.0, 0.16, 0.52, 1);

    // Build all 4 district road ribbons + edge curbs + tunnels + streetlamps
    for (const road of WORLD_ROAD_NETWORK.allRoads) {
      const pts = road.pts;
      const n = pts.length;
      for (let i = 0; i < n; i++) {
        const p0 = pts[i];
        const p1 = pts[(i + 1) % n];
        const nx0 = -p0.tz;
        const nz0 = p0.tx;
        const nx1 = -p1.tz;
        const nz1 = p1.tx;
        const hw0 = p0.width * 0.5;
        const hw1 = p1.width * 0.5;

        const l0 = [p0.x - nx0 * hw0, p0.y, p0.z - nz0 * hw0];
        const r0 = [p0.x + nx0 * hw0, p0.y, p0.z + nz0 * hw0];
        const r1 = [p1.x + nx1 * hw1, p1.y, p1.z + nz1 * hw1];
        const l1 = [p1.x - nx1 * hw1, p1.y, p1.z - nz1 * hw1];

        const roadShade = road.id === 'touge' ? 0.10 : 0.085;
        roadMesh.addQuad(l0, r0, r1, l1, 0, 1, 0, roadShade, roadShade * 1.05, roadShade * 1.2, 1, 1, 1);

        // Glowing center dashed lane stripe
        if (i % 2 === 0) {
          const cw = 0.22;
          emissiveMesh.addQuad(
            [p0.x - nx0 * cw, p0.y + 0.03, p0.z - nz0 * cw],
            [p0.x + nx0 * cw, p0.y + 0.03, p0.z + nz0 * cw],
            [p1.x + nx1 * cw, p1.y + 0.03, p1.z + nz1 * cw],
            [p1.x - nx1 * cw, p1.y + 0.03, p1.z - nz1 * cw],
            0, 1, 0,
            0.96, 0.68, 0.12, 0.9
          );
        }

        // Emissive edge lines (Cyan left, Magenta right)
        const ew = 0.25;
        emissiveMesh.addQuad(
          [l0[0], p0.y + 0.03, l0[2]],
          [l0[0] + nx0 * ew, p0.y + 0.03, l0[2] + nz0 * ew],
          [l1[0] + nx1 * ew, p1.y + 0.03, l1[2] + nz1 * ew],
          [l1[0], p1.y + 0.03, l1[2]],
          0, 1, 0,
          0.0, 0.92, 1.0, 0.9
        );
        emissiveMesh.addQuad(
          [r0[0] - nx0 * ew, p0.y + 0.03, r0[2] - nz0 * ew],
          [r0[0], p0.y + 0.03, r0[2]],
          [r1[0], p1.y + 0.03, r1[2]],
          [r1[0] - nx1 * ew, p1.y + 0.03, r1[2] - nz1 * ew],
          0, 1, 0,
          1.0, 0.16, 0.52, 0.9
        );

        // Guardrail barriers on elevated bridges and touge mountain cliffs
        if (p0.guardrail && i % 2 === 0) {
          cityMesh.addBox(l0[0] - nx0 * 0.6, p0.y + 0.5, l0[2] - nz0 * 0.6, 0.35, 0.85, 4.2, 0.24, 0.28, 0.36, 1);
          cityMesh.addBox(r0[0] + nx0 * 0.6, p0.y + 0.5, r0[2] + nz0 * 0.6, 0.35, 0.85, 4.2, 0.24, 0.28, 0.36, 1);
        }

        // Neon overhead arches in tunnels & start line gantry!
        if (p0.tunnel && i % 2 === 0) {
          cityMesh.addBox(l0[0] - nx0 * 0.5, p0.y + 4.0, l0[2] - nz0 * 0.5, 1.2, 8.0, 5.5, 0.12, 0.14, 0.2, 1);
          cityMesh.addBox(r0[0] + nx0 * 0.5, p0.y + 4.0, r0[2] + nz0 * 0.5, 1.2, 8.0, 5.5, 0.12, 0.14, 0.2, 1);
          cityMesh.addBox(p0.x, p0.y + 8.2, p0.z, p0.width + 2, 1.0, 5.5, 0.12, 0.14, 0.2, 1);
          emissiveMesh.addBox(p0.x, p0.y + 7.5, p0.z, p0.width * 0.7, 0.25, 0.6, 1.0, 0.45, 0.1, 1);
        } else if (i % 4 === 0) {
          // Streetlamps alternating sides
          const side = (i / 4) % 2 === 0 ? 1 : -1;
          const lx = p0.x + nx0 * (hw0 + 1.4) * side;
          const lz = p0.z + nz0 * (hw0 + 1.4) * side;
          cityMesh.addBox(lx, p0.y + 4.5, lz, 0.32, 9.0, 0.32, 0.18, 0.22, 0.30, 1);
          const neonCol = side > 0 ? [0.0, 0.94, 1.0] : [1.0, 0.16, 0.52];
          emissiveMesh.addBox(lx - nx0 * 1.4 * side, p0.y + 8.9, lz - nz0 * 1.4 * side, 2.2, 0.22, 0.45, neonCol[0], neonCol[1], neonCol[2], 1);
        }
      }
    }

    // Start Line Neon Archway right ahead of player at (0, 0, -24) and (-120)
    for (const zArch of [-28, -140, -290]) {
      cityMesh.addBox(-13, 4.8, zArch, 0.9, 9.6, 0.9, 0.15, 0.18, 0.25, 1);
      cityMesh.addBox(13, 4.8, zArch, 0.9, 9.6, 0.9, 0.15, 0.18, 0.25, 1);
      cityMesh.addBox(0, 9.4, zArch, 27, 1.4, 1.2, 0.10, 0.12, 0.18, 1);
      const col = zArch === -28 ? [1.0, 0.16, 0.52] : [0.0, 0.94, 1.0];
      emissiveMesh.addBox(0, 8.8, zArch, 22, 0.45, 1.4, col[0], col[1], col[2], 1);
    }

    // Speed Cameras
    for (const cam of SPEED_CAMERAS) {
      cityMesh.addBox(cam.x + 12, 3.8, cam.z, 0.5, 7.6, 0.5, 0.2, 0.24, 0.3, 1);
      emissiveMesh.addBox(cam.x + 11.4, 7.1, cam.z, 1.4, 0.8, 0.8, 0.98, 0.72, 0.1, 1);
    }

    // Asphalt Barrel-Roll (curved) & Flat Launch Ramps with glowing chevrons
    for (const ramp of JUMP_RAMPS) {
      const isBarrel = ramp.kind === 'barrel';
      const col = isBarrel ? [0.92, 0.28, 0.98] : [0.0, 0.96, 1.0];
      const tilt = isBarrel ? (ramp.dirSign || 1) * 0.45 : 0;
      cityMesh.addBox(ramp.x, 0.72, ramp.z, 7.8, 1.45, 11.2, 0.12, 0.16, 0.24, 1);
      // Neon launch lip & side rails
      emissiveMesh.addBox(ramp.x, 1.48 + tilt * 0.4, ramp.z - 4.8, 7.6, 0.22, 1.2, col[0], col[1], col[2], 1);
      emissiveMesh.addBox(ramp.x - 3.8, 1.05, ramp.z, 0.26, 0.95, 11.2, col[0], col[1], col[2], 1);
      emissiveMesh.addBox(ramp.x + 3.8, 1.05 + Math.abs(tilt), ramp.z, 0.26, 0.95, 11.2, 1.0, 0.16, 0.52, 1);
      // Glowing chevron bars along ramp surface
      for (let c = -1; c <= 1; c++) {
        emissiveMesh.addBox(ramp.x, 1.50, ramp.z + c * 3.0, 4.4, 0.08, 0.65, col[0], col[1], col[2], 0.95);
      }
    }

    // Kuro Downtown Crosswalks & Multi-Level Parking Garage Drift Spiral (at 320, -480)
    for (let cw = -3; cw <= 3; cw++) {
      emissiveMesh.addBox(40 + cw * 2.2, 0.14, -296, 1.1, 0.04, 5.2, 0.85, 0.9, 0.96, 0.75);
      emissiveMesh.addBox(460 + cw * 2.2, 0.14, -296, 1.1, 0.04, 5.2, 0.85, 0.9, 0.96, 0.75);
    }
    for (let deck = 0; deck < 3; deck++) {
      const py = 0.2 + deck * 4.2;
      cityMesh.addBox(320, py, -480, 46, 0.6, 46, 0.12, 0.14, 0.2, 1);
      emissiveMesh.addBox(320, py + 0.35, -480, 46.2, 0.14, 1.0, 1.0, 0.16, 0.52, 1);
    }

    // Kuro Downtown & Expressway Neon Skyscrapers (procedural deterministic city blocks)
    for (let i = 0; i < 120; i++) {
      const seed = (i * 9301 + 49297) % 233280;
      const rnd1 = seed / 233280;
      const rnd2 = ((i * 4391 + 17291) % 233280) / 233280;
      const zone = i % 3;
      let bx, bz, bw, bh, bd;
      if (zone === 0) {
        // Kuro Downtown Skyline
        bx = -300 + (i % 10) * 115 + (rnd1 - 0.5) * 30;
        bz = -220 - Math.floor(i / 10) * 85;
        if (Math.abs(bx) < 38) bx += 68; // Keep expressway clear!
        bw = 26 + rnd1 * 28;
        bd = 26 + rnd2 * 28;
        bh = 35 + rnd1 * 125;
      } else if (zone === 1) {
        // Expressway flanking towers
        const side = i % 2 === 0 ? 1 : -1;
        bx = side * (45 + rnd1 * 140);
        bz = 240 - i * 16;
        bw = 24 + rnd2 * 26;
        bd = 24 + rnd1 * 26;
        bh = 28 + rnd2 * 85;
      } else {
        // Harbor shipping containers & warehouses
        bx = -1950 + (i % 8) * 170;
        bz = 1350 + (i % 4) * 180;
        bw = 18 + rnd1 * 18;
        bd = 8 + rnd2 * 10;
        bh = 6 + rnd1 * 12;
      }

      cityMesh.addBox(bx, bh * 0.5, bz, bw, bh, bd, 0.07, 0.085, 0.13, 1);
      // Glowing neon rooftop trim & vertical sign strip
      const isPink = i % 2 === 0;
      const nr = isPink ? 1.0 : 0.0;
      const ng = isPink ? 0.16 : 0.94;
      const nb = isPink ? 0.52 : 1.0;
      emissiveMesh.addBox(bx, bh + 0.5, bz, bw * 0.92, 0.7, bd * 0.92, nr, ng, nb, 1);
      emissiveMesh.addBox(bx + bw * 0.51, bh * 0.58, bz, 0.4, bh * 0.55, 2.2, nr, ng, nb, 1);
    }

    // Crimson Ridge Cherry Blossom Trees (pink-lit glowing canopies along touge)
    const tougePts = WORLD_ROAD_NETWORK.touge;
    for (let i = 0; i < tougePts.length; i += 4) {
      const pt = tougePts[i];
      const side = i % 8 === 0 ? 1 : -1;
      const tx = pt.x - pt.tz * 11 * side;
      const tz = pt.z + pt.tx * 11 * side;
      cityMesh.addBox(tx, pt.y + 2.4, tz, 0.65, 4.8, 0.65, 0.18, 0.11, 0.09, 1);
      emissiveMesh.addBox(tx, pt.y + 5.6, tz, 4.8, 3.2, 4.8, 0.96, 0.38, 0.68, 0.92);
    }

    // Bay Bridge twin suspension towers at (960, 12, -1380) and (1460, 14, -720)
    for (const tower of [
      { x: 960, y: 12, z: -1380 },
      { x: 1460, y: 14, z: -720 }
    ]) {
      cityMesh.addBox(tower.x - 12, tower.y + 26, tower.z, 2.4, 54, 2.4, 0.25, 0.28, 0.36, 1);
      cityMesh.addBox(tower.x + 12, tower.y + 26, tower.z, 2.4, 54, 2.4, 0.25, 0.28, 0.36, 1);
      emissiveMesh.addBox(tower.x, tower.y + 48, tower.z, 26, 1.4, 1.4, 0.0, 0.94, 1.0, 1);
    }

    this.roadMesh = uploadMesh(gl, roadMesh);
    this.cityMesh = uploadMesh(gl, cityMesh);
    this.emissiveMesh = uploadMesh(gl, emissiveMesh);
  }

  buildCarMeshes() {
    const gl = this.gl;

    // 1. Sleek Sports Chassis Body (facing -Z) with Top-Down Livery UV Mapping
    const body = new MeshBuilder();
    body.addCarBodyBox(0, 0.44, 0, 1.88, 0.44, 4.46, 1.0, 1.0, 1.0, 1);
    body.addCarBodyBox(0, 0.66, -1.22, 1.74, 0.22, 1.85, 0.96, 0.96, 0.96, 1);
    body.addCarBodyBox(0, 0.72, 1.38, 1.86, 0.28, 1.55, 0.96, 0.96, 0.96, 1);
    body.addCarBodyBox(0, 1.13, 0.15, 1.38, 0.14, 1.58, 0.95, 0.95, 0.95, 1);
    // Rear GT wing supports & blade
    body.addBox(-0.62, 1.02, 1.98, 0.08, 0.36, 0.24, 0.2, 0.22, 0.26, 1);
    body.addBox(0.62, 1.02, 1.98, 0.08, 0.36, 0.24, 0.2, 0.22, 0.26, 1);
    body.addBox(0, 1.21, 2.02, 1.84, 0.08, 0.36, 0.16, 0.18, 0.22, 1);
    this.carBodyMesh = uploadMesh(gl, body);

    // 2. Cabin Glass (windshield + side windows + rear glass)
    const glass = new MeshBuilder();
    glass.addBox(0, 0.94, 0.12, 1.44, 0.36, 1.96, 0.22, 0.3, 0.45, 0.9);
    this.carGlassMesh = uploadMesh(gl, glass);

    // 3. Headlights + Taillights + Exhaust Tips (separate emissive groups)
    const head = new MeshBuilder();
    head.addBox(-0.66, 0.56, -2.23, 0.36, 0.13, 0.08, 0.92, 0.98, 1.0, 1);
    head.addBox(0.66, 0.56, -2.23, 0.36, 0.13, 0.08, 0.92, 0.98, 1.0, 1);
    this.carHeadlightMesh = uploadMesh(gl, head);

    const tail = new MeshBuilder();
    tail.addBox(-0.66, 0.62, 2.24, 0.44, 0.12, 0.08, 1.0, 0.08, 0.22, 1);
    tail.addBox(0.66, 0.62, 2.24, 0.44, 0.12, 0.08, 1.0, 0.08, 0.22, 1);
    tail.addBox(0, 0.62, 2.24, 0.85, 0.05, 0.06, 1.0, 0.12, 0.28, 1);
    this.carTaillightMesh = uploadMesh(gl, tail);

    // 4. Wheel + Rim
    const wheel = new MeshBuilder();
    wheel.addCylinderX(0, 0, 0, 0.34, 0.26, 14, 0.09, 0.10, 0.12, 1);
    wheel.addCylinderX(0, 0, 0, 0.21, 0.28, 10, 0.72, 0.78, 0.86, 1);
    this.wheelMesh = uploadMesh(gl, wheel);

    // 5. Police Lightbar (for patrol cruisers)
    const police = new MeshBuilder();
    police.addBox(-0.34, 1.28, 0.1, 0.54, 0.14, 0.22, 0.08, 0.48, 1.0, 1);
    police.addBox(0.34, 1.28, 0.1, 0.54, 0.14, 0.22, 1.0, 0.12, 0.18, 1);
    this.policeBarMesh = uploadMesh(gl, police);

    // 6. Color-Coded Asphalt Nitro & Shockwave Exhaust Cones
    const makeFlameMesh = (r, g, b, len, rad) => {
      const mb = new MeshBuilder();
      mb.addBox(-0.42, 0.32, 2.34 + len * 0.5, rad, rad, len, r, g, b, 0.96);
      mb.addBox(0.42, 0.32, 2.34 + len * 0.5, rad, rad, len, r, g, b, 0.96);
      return uploadMesh(gl, mb);
    };
    this.flameYellowMesh = makeFlameMesh(1.0, 0.85, 0.16, 0.85, 0.16);
    this.flameBlueMesh = makeFlameMesh(0.0, 0.95, 1.0, 1.15, 0.18);
    this.flameRedMesh = makeFlameMesh(1.0, 0.32, 0.06, 1.30, 0.20);
    this.flameShockwaveMesh = makeFlameMesh(0.95, 0.24, 1.0, 1.85, 0.28);
    this.flameMesh = this.flameBlueMesh;

    // 7. Spinning Asphalt Nitro Bottles (Yellow & Blue)
    const yellowB = new MeshBuilder();
    yellowB.addBox(0, 0, 0, 0.44, 1.15, 0.44, 1.0, 0.82, 0.08, 1);
    yellowB.addBox(0, 0.68, 0, 0.24, 0.28, 0.24, 1.0, 0.96, 0.65, 1);
    this.bottleYellowMesh = uploadMesh(gl, yellowB);

    const blueB = new MeshBuilder();
    blueB.addBox(0, 0, 0, 0.48, 1.25, 0.48, 0.0, 0.94, 1.0, 1);
    blueB.addBox(0, 0.72, 0, 0.26, 0.30, 0.26, 0.85, 0.98, 1.0, 1);
    this.bottleBlueMesh = uploadMesh(gl, blueB);
  }

  cycleCamera() {
    this.cameraMode = (this.cameraMode + 1) % this.cameraModeNames.length;
    return this.cameraModeNames[this.cameraMode];
  }

  spawnParticle(x, y, z, vx, vy, vz, r, g, b, a, size, life) {
    if (this.particles.length >= this.maxParticles) {
      this.particles.shift();
    }
    this.particles.push({ x, y, z, vx, vy, vz, r, g, b, a, size, life, maxLife: life });
  }

  updateEffects(dt, playerSim, telemetry) {
    const s = playerSim.state;
    const speedMs = telemetry.speedMs || 0;
    const fwdX = Math.sin(s.heading);
    const fwdZ = -Math.cos(s.heading);
    const rightX = Math.cos(s.heading);
    const rightZ = Math.sin(s.heading);

    // Downtown steam vents near Kuro grid
    if (s.district === 'downtown' && Math.random() < 0.35) {
      for (const [vx, vz] of [[180, -320], [420, -480], [-40, -560]]) {
        if (Math.hypot(s.x - vx, s.z - vz) < 280) {
          this.spawnParticle(vx, 0.3, vz, (Math.random() - 0.5) * 0.6, 2.8, (Math.random() - 0.5) * 0.6, 0.8, 0.9, 1.0, 0.28, 2.4, 1.4);
        }
      }
    }

    // Rain particles around camera/car
    const rainCount = Math.round((playerSim.weather.rainIntensity || 0) * (this.ecoMode ? 4 : 10));
    for (let i = 0; i < rainCount; i++) {
      const rx = s.x + (Math.random() - 0.5) * 42 + fwdX * 14;
      const rz = s.z + (Math.random() - 0.5) * 42 + fwdZ * 14;
      const ry = s.y + 8 + Math.random() * 10;
      this.spawnParticle(rx, ry, rz, -1.5, -24, 0.5, 0.55, 0.85, 1.0, 0.45, 0.22, 0.55);
    }

    // Tire drift smoke + orange Asphalt drift sparks
    if (Math.abs(telemetry.driftAngleDeg) > 10 && speedMs > 6 && !s.isAirborne) {
      for (const side of [-0.82, 0.82]) {
        const wx = s.x - fwdX * 1.35 + rightX * side;
        const wz = s.z - fwdZ * 1.35 + rightZ * side;
        this.spawnParticle(
          wx,
          s.y + 0.18,
          wz,
          (Math.random() - 0.5) * 1.5,
          1.2 + Math.random() * 1.4,
          (Math.random() - 0.5) * 1.5,
          0.78, 0.82, 0.94, 0.42, 1.6, 0.85
        );
        if (s.isDrifting && Math.random() < 0.75) {
          this.spawnParticle(
            wx,
            s.y + 0.12,
            wz,
            -fwdX * 8 + (Math.random() - 0.5) * 3,
            1.4 + Math.random() * 2.5,
            -fwdZ * 8 + (Math.random() - 0.5) * 3,
            1.0, 0.62, 0.12, 0.92, 0.35, 0.36
          );
        }
      }
    }

    // Shockwave Plasma Sparks Burst
    if (s.nitroMode === 'shockwave' || s.shockwavePulse > 0.2) {
      for (let i = 0; i < (this.ecoMode ? 2 : 5); i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 4 + Math.random() * 10;
        this.spawnParticle(
          s.x - fwdX * 1.8,
          s.y + 0.45 + Math.random() * 0.4,
          s.z - fwdZ * 1.8,
          Math.cos(ang) * spd - fwdX * 6,
          1.0 + Math.random() * 2.5,
          Math.sin(ang) * spd - fwdZ * 6,
          0.95, 0.28, 1.0, 0.9, 0.55, 0.42
        );
      }
    }

    // Collision sparks
    if (telemetry.collisionImpact > 0.25) {
      for (let i = 0; i < 6; i++) {
        this.spawnParticle(
          s.x + (Math.random() - 0.5) * 1.6,
          s.y + 0.6,
          s.z + (Math.random() - 0.5) * 1.6,
          (Math.random() - 0.5) * 12,
          3 + Math.random() * 6,
          (Math.random() - 0.5) * 12,
          1.0, 0.72, 0.15, 0.95, 0.45, 0.45
        );
      }
    }

    // Persistent emissive taillight trail ribbon when fast or nitrous
    if (speedMs > 22 || s.nitrousActive) {
      const rearX = s.x - fwdX * 2.25;
      const rearZ = s.z - fwdZ * 2.25;
      const rearY = s.y + 0.62;
      this.trailPoints.push({
        lx: rearX - rightX * 0.66,
        ly: rearY,
        lz: rearZ - rightZ * 0.66,
        rx: rearX + rightX * 0.66,
        ry: rearY,
        rz: rearZ + rightZ * 0.66,
        life: 0.75,
        nitrous: s.nitrousActive
      });
      if (this.trailPoints.length > 60) {
        this.trailPoints.shift();
      }
    }

    for (let i = this.trailPoints.length - 1; i >= 0; i--) {
      this.trailPoints[i].life -= dt;
      if (this.trailPoints[i].life <= 0) {
        this.trailPoints.splice(i, 1);
      }
    }

    // Step particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
    }
  }

  render(dt, playerSim, eventsEngine, telemetry, springBank) {
    if (!this.ready || !this.gl) return;
    const gl = this.gl;
    this.time += this.photoMode ? 0 : dt;

    if (!this.photoMode) {
      this.updateEffects(dt, playerSim, telemetry);
    }

    const s = playerSim.state;
    const fwdX = Math.sin(s.heading);
    const fwdZ = -Math.cos(s.heading);
    const rightX = Math.cos(s.heading);
    const rightZ = Math.sin(s.heading);

    // Compute active Asphalt Dynamic Action Camera eye & target
    let camEye, camTarget, fovDeg;
    let camUp = [0, 1, 0];
    const speedNorm = Math.min(1, (telemetry.speedKmh || 0) / 380);
    const nitroLevelMap = { off: 0, yellow: 1, blue: 2, red: 3, shockwave: 4 };
    const nitroModeNum = nitroLevelMap[s.nitroMode] || 0;

    if (this.photoMode) {
      const cy = Math.cos(this.photoCam.yaw);
      const sy = Math.sin(this.photoCam.yaw);
      const cp = Math.cos(this.photoCam.pitch);
      const sp = Math.sin(this.photoCam.pitch);
      camEye = [this.photoCam.x, this.photoCam.y, this.photoCam.z];
      camTarget = [
        this.photoCam.x + sy * cp * 10,
        this.photoCam.y - sp * 10,
        this.photoCam.z - cy * cp * 10
      ];
      fovDeg = this.photoCam.fovDeg;
    } else {
      const lagAngle = s.heading + (springBank?.camLagYaw?.value || 0) + this.orbitYaw;
      const driftOffset = (springBank?.camDriftSwing?.value || 0) * 1.25;
      const cFwdX = Math.sin(lagAngle);
      const cFwdZ = -Math.cos(lagAngle);
      const cRightX = Math.cos(lagAngle);
      const cRightZ = Math.sin(lagAngle);

      // Asphalt Dutch-tilt roll during drifts + subtle high-speed/shockwave micro-shake
      const dutchRoll = Math.max(-0.13, Math.min(0.13, -(telemetry.driftAngleDeg || 0) * 0.0028));
      const shakeAmt =
        (s.nitroMode === 'shockwave' ? 0.045 : 0) +
        (telemetry.collisionImpact || 0) * 0.14 +
        (s.shockwavePulse || 0) * 0.08;
      const shakeX = shakeAmt > 0 ? Math.sin(this.time * 58) * shakeAmt : 0;
      const shakeY = shakeAmt > 0 ? Math.cos(this.time * 73) * shakeAmt * 0.7 : 0;
      camUp = [Math.sin(dutchRoll) * cRightX, Math.cos(dutchRoll), Math.sin(dutchRoll) * cRightZ];

      const nitroFovBoost =
        s.nitroMode === 'shockwave' ? 16 :
        s.nitroMode === 'red' ? 9 :
        s.nitroMode === 'blue' ? 7 :
        s.nitroMode === 'yellow' ? 4 : 0;

      if (this.cameraMode === 0) {
        // Asphalt Dynamic Chase Camera (low, wide, aggressive FOV surge)
        const dist = 5.8 + speedNorm * 1.2 + (s.nitroMode === 'shockwave' ? 0.9 : 0);
        const height = 2.08 + this.orbitPitch * 2.0 + (s.isAirborne ? 0.35 : 0);
        camEye = [
          s.x - cFwdX * dist + cRightX * driftOffset + shakeX,
          s.y + height + shakeY,
          s.z - cFwdZ * dist + cRightZ * driftOffset
        ];
        camTarget = [s.x + fwdX * 8.2, s.y + 0.95, s.z + fwdZ * 8.2];
        fovDeg = 64 + speedNorm * 16 + nitroFovBoost;
      } else if (this.cameraMode === 1) {
        // Far Action Chase
        const dist = 8.8 + speedNorm * 1.6;
        camEye = [s.x - cFwdX * dist + shakeX, s.y + 3.15 + shakeY, s.z - cFwdZ * dist];
        camTarget = [s.x + fwdX * 9.5, s.y + 1.05, s.z + fwdZ * 9.5];
        fovDeg = 65 + speedNorm * 15 + nitroFovBoost * 0.85;
      } else if (this.cameraMode === 2) {
        // Hood Cam
        camEye = [s.x + fwdX * 0.35 + shakeX, s.y + 1.16 + shakeY, s.z + fwdZ * 0.35];
        camTarget = [s.x + fwdX * 18, s.y + 0.95, s.z + fwdZ * 18];
        fovDeg = 68 + speedNorm * 14 + nitroFovBoost * 0.7;
      } else if (this.cameraMode === 3) {
        // Cockpit Cam
        camEye = [s.x - rightX * 0.34 - fwdX * 0.15, s.y + 1.04, s.z - rightZ * 0.34 - fwdZ * 0.15];
        camTarget = [s.x + fwdX * 20 - rightX * 0.25, s.y + 0.96, s.z + fwdZ * 20 - rightZ * 0.25];
        fovDeg = 70 + speedNorm * 12 + nitroFovBoost * 0.5;
      } else {
        // Bumper Cam
        camEye = [s.x + fwdX * 2.25 + shakeX, s.y + 0.56 + shakeY, s.z + fwdZ * 2.25];
        camTarget = [s.x + fwdX * 24, s.y + 0.52, s.z + fwdZ * 24];
        fovDeg = 74 + speedNorm * 15 + nitroFovBoost * 0.7;
      }
    }

    const aspect = this.canvas.width / Math.max(1, this.canvas.height);
    mat4Perspective(this.projMat, (fovDeg * Math.PI) / 180, aspect, 0.25, 1600);
    mat4LookAt(this.viewMat, camEye, camTarget, camUp);
    mat4Multiply(this.viewProjMat, this.projMat, this.viewMat);

    // PASS 1: Render low-res reflection buffer (flipped camera vertically around road y)
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.reflFbo.fbo);
    gl.viewport(0, 0, this.reflFbo.w, this.reflFbo.h);
    const reflView = new Float32Array(16);
    const reflVP = new Float32Array(16);
    const mirroredEye = [camEye[0], Math.max(0.2, s.y - (camEye[1] - s.y) * 0.4), camEye[2]];
    const mirroredTarget = [camTarget[0], camTarget[1] + 4.5, camTarget[2]];
    mat4LookAt(reflView, mirroredEye, mirroredTarget, [0, 1, 0]);
    mat4Multiply(reflVP, this.projMat, reflView);
    this.renderWorldPass(reflVP, mirroredEye, playerSim, eventsEngine, telemetry, false, [this.reflFbo.w, this.reflFbo.h]);

    // PASS 2: Render main 3D scene into sceneFbo
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sceneFbo.fbo);
    gl.viewport(0, 0, this.sceneFbo.w, this.sceneFbo.h);
    this.renderWorldPass(this.viewProjMat, camEye, playerSim, eventsEngine, telemetry, true, [this.sceneFbo.w, this.sceneFbo.h]);

    // Update long-exposure accumulation buffer when Photo Mode longExposure is active
    if (this.photoMode && this.photoCam.longExposure) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.accumFbo.fbo);
      gl.viewport(0, 0, this.accumFbo.w, this.accumFbo.h);
      gl.useProgram(this.postProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.sceneFbo.tex);
      gl.uniform1i(this.postU.uSceneTex, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.accumFbo.tex);
      gl.uniform1i(this.postU.uAccumTex, 1);
      gl.uniform1f(this.postU.uSpeedNorm, 0);
      gl.uniform1f(this.postU.uNitrousActive, 0);
      gl.uniform1f(this.postU.uExposure, 1.0);
      gl.uniform1f(this.postU.uDofStrength, 0);
      gl.uniform1f(this.postU.uLongExposureMix, 0.92);
      gl.uniform1f(this.postU.uFilterMode, 0);
      gl.bindVertexArray(this.quadVao);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    // PASS 3: Post-Process to screen
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(this.postProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.sceneFbo.tex);
    gl.uniform1i(this.postU.uSceneTex, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.accumFbo.tex);
    gl.uniform1i(this.postU.uAccumTex, 1);

    gl.uniform1f(this.postU.uSpeedNorm, this.photoMode ? 0 : speedNorm);
    gl.uniform1f(this.postU.uNitrousActive, !this.photoMode && s.nitrousActive ? 1.0 : 0.0);
    gl.uniform1f(this.postU.uShockwavePulse, this.photoMode ? 0 : (s.shockwavePulse || 0));
    gl.uniform1f(this.postU.uNitroMode, this.photoMode ? 0 : nitroModeNum);
    gl.uniform1f(this.postU.uExposure, this.photoMode ? this.photoCam.exposure : 1.12);
    gl.uniform1f(this.postU.uDofStrength, this.photoMode ? this.photoCam.dofStrength : 0.0);
    gl.uniform1f(this.postU.uLongExposureMix, this.photoMode && this.photoCam.longExposure ? 0.85 : 0.0);
    gl.uniform1f(this.postU.uFilterMode, this.photoMode ? this.photoCam.filterMode : 0.0);
    gl.uniform1f(this.postU.uTime, this.time);

    gl.bindVertexArray(this.quadVao);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.DEPTH_TEST);
  }

  renderWorldPass(viewProj, camEye, playerSim, eventsEngine, telemetry, includeRoadAndParticles, res) {
    const gl = this.gl;
    const w = playerSim.weather;
    const s = playerSim.state;
    const fwdX = Math.sin(s.heading);
    const fwdZ = -Math.cos(s.heading);
    const rightX = Math.cos(s.heading);
    const rightZ = Math.sin(s.heading);

    gl.clearColor(w.skyTop[0], w.skyTop[1], w.skyTop[2], 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.useProgram(this.worldProg);
    gl.uniformMatrix4fv(this.worldU.uViewProj, false, viewProj);
    gl.uniform3f(this.worldU.uCamPos, camEye[0], camEye[1], camEye[2]);
    gl.uniform1f(this.worldU.uTime, this.time);
    gl.uniform1f(this.worldU.uWetness, w.wetness);
    gl.uniform1f(this.worldU.uFogDensity, s.inTunnel ? 0.0042 : w.fogDensity);
    gl.uniform3fv(this.worldU.uFogColor, w.fogColor);
    gl.uniform3fv(this.worldU.uSkyTop, w.skyTop);
    gl.uniform3fv(this.worldU.uSkyHorizon, w.skyHorizon);
    gl.uniform3f(this.worldU.uSunDir, 0.3, 0.78, -0.52);
    gl.uniform2f(this.worldU.uResolution, res[0], res[1]);

    // Headlights
    const hlPower = s.headlightsOn ? (s.highBeamFlash > 0 ? 1.85 : 1.05) : 0.0;
    gl.uniform3f(
      this.worldU['uHeadlightPos[0]'],
      s.x + fwdX * 2.1 - rightX * 0.66,
      s.y + 0.62,
      s.z + fwdZ * 2.1 - rightZ * 0.66
    );
    gl.uniform3f(
      this.worldU['uHeadlightPos[1]'],
      s.x + fwdX * 2.1 + rightX * 0.66,
      s.y + 0.62,
      s.z + fwdZ * 2.1 + rightZ * 0.66
    );
    gl.uniform3f(this.worldU.uHeadlightDir, fwdX, -0.09, fwdZ);
    gl.uniform1f(this.worldU.uHeadlightPower, hlPower);

    // Underglow & livery
    const ug = hexToRgb01(this.liveryState.underglowColor);
    gl.uniform1f(this.worldU.uUnderglowOn, this.liveryState.underglowOn ? 1.0 : 0.0);
    gl.uniform3f(this.worldU.uUnderglowColor, ug[0], ug[1], ug[2]);
    gl.uniform2f(this.worldU.uCarPosXZ, s.x, s.z);
    gl.uniform1f(this.worldU.uDamageFactor, s.damageFactor || 0);

    // 8 dynamic neon lights anchored near player + checkpoints + rivals
    const neonLights = [
      [s.x + fwdX * 24, s.y + 6, s.z + fwdZ * 24, 34, 0.0, 0.94, 1.0, 0.95],
      [s.x - fwdX * 14, s.y + 5, s.z - fwdZ * 14, 28, 1.0, 0.16, 0.52, 0.85],
      [s.x + rightX * 18 + fwdX * 8, s.y + 7, s.z + rightZ * 18 + fwdZ * 8, 30, 0.96, 0.62, 0.04, 0.7],
      [s.x - rightX * 18 + fwdX * 45, s.y + 7, s.z - rightZ * 18 + fwdZ * 45, 36, 0.0, 0.94, 1.0, 0.85]
    ];
    const r0 = eventsEngine.rivals[0];
    const r1 = eventsEngine.rivals[1];
    if (r0) neonLights.push([r0.x, r0.y + 1.2, r0.z, 22, 1.0, 0.12, 0.42, 0.9]);
    if (r1) neonLights.push([r1.x, r1.y + 1.2, r1.z, 22, 0.0, 0.92, 1.0, 0.9]);
    const wp = eventsEngine.waypoint;
    neonLights.push([wp.x, s.y + 5, wp.z, 45, 0.0, 0.94, 1.0, 1.1]);
    // Patrol flashing siren light if active
    const p0 = eventsEngine.patrolCars[0];
    if (p0?.active) {
      const flashBlue = Math.sin(this.time * 18) > 0;
      neonLights.push([p0.x, p0.y + 1.8, p0.z, 32, flashBlue ? 0.1 : 1.0, 0.15, flashBlue ? 1.0 : 0.15, 1.4]);
    } else {
      neonLights.push([0, 9, -28, 40, 1.0, 0.16, 0.52, 1.1]);
    }

    for (let i = 0; i < 8; i++) {
      const nl = neonLights[i] || [0, -100, 0, 1, 0, 0, 0, 0];
      gl.uniform4f(this.worldNeonPosLocs[i], nl[0], nl[1], nl[2], nl[3]);
      gl.uniform4f(this.worldNeonColLocs[i], nl[4], nl[5], nl[6], nl[7]);
    }

    // Bind reflection texture for wet asphalt
    if (includeRoadAndParticles) {
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.reflFbo.tex);
      gl.uniform1i(this.worldU.uReflectionTex, 1);
      gl.uniform1f(this.worldU.uHasReflectionTex, 1.0);
    } else {
      gl.uniform1f(this.worldU.uHasReflectionTex, 0.0);
    }
    gl.uniform1f(this.worldU.uHasLiveryTex, 0.0);

    // Draw World Road + City + Emissive Signs
    gl.uniformMatrix4fv(this.worldU.uModel, false, this.identityMat);
    gl.uniformMatrix3fv(this.worldU.uNormalMat, false, this.identityNorm);

    if (includeRoadAndParticles) {
      gl.uniform1f(this.worldU.uMaterialKind, 0.0); // Wet Asphalt
      gl.bindVertexArray(this.roadMesh.vao);
      gl.drawArrays(gl.TRIANGLES, 0, this.roadMesh.count);
    }

    gl.uniform1f(this.worldU.uMaterialKind, 1.0); // Buildings & Props
    gl.bindVertexArray(this.cityMesh.vao);
    gl.drawArrays(gl.TRIANGLES, 0, this.cityMesh.count);

    gl.uniform1f(this.worldU.uMaterialKind, 3.0); // Emissive Neon Signs & Lane Markers
    gl.bindVertexArray(this.emissiveMesh.vao);
    gl.drawArrays(gl.TRIANGLES, 0, this.emissiveMesh.count);

    // Draw Player Car (unless in Bumper cam) with 360° Spin & Barrel Roll visual transforms!
    if (this.cameraMode !== 4 || this.photoMode) {
      const renderHeading = s.heading + (s.visualSpinYaw || 0);
      const renderRoll = (s.rollRad || 0) + (s.visualBarrelRoll || 0);
      const flameMode = s.nitrousActive ? s.nitroMode : (telemetry.backfireFlash > 0.25 ? 'red' : 'off');
      this.drawVehicle(
        s.x, s.y, s.z, renderHeading, s.pitchRad, renderRoll,
        s.steerAngle, s.wheelSpinRad,
        this.liveryState.primaryColor, this.liveryState.secondaryColor,
        this.liveryState.finishType, true, false, flameMode
      );
    }

    // Draw Spinning 3D Asphalt Nitro Bottles
    if (includeRoadAndParticles && playerSim.nitroBottles) {
      gl.uniform1f(this.worldU.uMaterialKind, 3.0);
      for (const b of playerSim.nitroBottles) {
        if (b.respawnTimer > 0) continue;
        if (Math.hypot(b.x - camEye[0], b.z - camEye[2]) > 420) continue;
        const bobY = b.y + Math.sin(this.time * 4.5 + b.z * 0.1) * 0.22;
        mat4FromTransform(this.modelMat, b.x, bobY, b.z, this.time * 3.2, 0.18, 0.12);
        mat3FromMat4Upper(this.normalMat, this.modelMat);
        gl.uniformMatrix4fv(this.worldU.uModel, false, this.modelMat);
        gl.uniformMatrix3fv(this.worldU.uNormalMat, false, this.normalMat);
        const mesh = b.type === 'blue' ? this.bottleBlueMesh : this.bottleYellowMesh;
        gl.bindVertexArray(mesh.vao);
        gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
      }
    }

    // Draw Rivals (with tumble tilt when Knocked Down!)
    for (const r of eventsEngine.rivals) {
      if (Math.hypot(r.x - camEye[0], r.z - camEye[2]) < 950) {
        const kdRoll = r.kdTimer > 0 ? Math.sin(r.kdTimer * 10) * 0.65 : 0;
        this.drawVehicle(r.x, r.y, r.z, r.heading, 0, kdRoll, 0, this.time * 24, r.color, '#FFFFFF', 0, false, false, r.kdTimer <= 0 && r.speedMs > 58 ? 'blue' : 'off');
      }
    }

    // Draw Traffic
    for (const t of eventsEngine.traffic) {
      if (Math.hypot(t.x - camEye[0], t.z - camEye[2]) < 550) {
        const kdRoll = t.kdTimer > 0 ? Math.sin(t.kdTimer * 12) * 0.7 : 0;
        this.drawVehicle(t.x, t.y, t.z, t.heading, 0, kdRoll, 0, this.time * 16, t.color, '#94A3B8', 1, false, false, 'off');
      }
    }

    // Draw Highway Patrol Cruisers
    for (const p of eventsEngine.patrolCars) {
      if (p.active) {
        const kdRoll = p.kdTimer > 0 ? Math.sin(p.kdTimer * 12) * 0.7 : 0;
        this.drawVehicle(p.x, p.y, p.z, p.heading, 0, kdRoll, 0, this.time * 28, '#0F172A', '#F8FAFC', 0, false, true, 'off');
      }
    }

    // Draw Time-Attack Ghost Car if active
    if (eventsEngine.activeEvent?.type === 'timeattack' && eventsEngine.eventPhase === 'running') {
      const ghostT = eventsEngine.eventTimer;
      const gx = Math.sin(ghostT * 0.08) * 6;
      const gz = -ghostT * 58;
      this.drawVehicle(gx, 0.12, gz, 0, 0, 0, 0, this.time * 32, '#00F0FF', '#FFFFFF', 3, false, false, 'blue');
    }

    // Draw Cockpit Interior Steering Wheel, Working RPM Gauge Strip & Rain Wipers in Cockpit Cam
    if (this.cameraMode === 3 && !this.photoMode && includeRoadAndParticles) {
      this.drawCockpitInterior(playerSim, telemetry);
    }

    // Draw Active Event Checkpoints / Waypoint Beacon & Taillight Trails & Debug Overlays
    if (includeRoadAndParticles) {
      this.drawDynamicOverlays(playerSim, eventsEngine, telemetry);
      this.drawParticles(viewProj);
    }
  }

  drawCockpitInterior(playerSim, telemetry) {
    const gl = this.gl;
    const s = playerSim.state;
    const fwdX = Math.sin(s.heading);
    const fwdZ = -Math.cos(s.heading);
    const rightX = Math.cos(s.heading);
    const rightZ = Math.sin(s.heading);

    const verts = [];
    const pushQuad = (a, b, c, d, r, g, bl, al) => {
      verts.push(
        a[0], a[1], a[2], 0, 1, 0, 0, 0, r, g, bl, al,
        b[0], b[1], b[2], 0, 1, 0, 0, 0, r, g, bl, al,
        c[0], c[1], c[2], 0, 1, 0, 0, 0, r, g, bl, al,
        a[0], a[1], a[2], 0, 1, 0, 0, 0, r, g, bl, al,
        c[0], c[1], c[2], 0, 1, 0, 0, 0, r, g, bl, al,
        d[0], d[1], d[2], 0, 1, 0, 0, 0, r, g, bl, al
      );
    };

    // Illuminated digital dash RPM bar right in front of driver
    const rpmNorm = Math.min(1, (telemetry.rpm || 900) / (playerSim.car.redlineRpm || 8000));
    const dashCenter = [s.x - rightX * 0.34 + fwdX * 0.42, s.y + 0.85, s.z - rightZ * 0.34 + fwdZ * 0.42];
    const barW = 0.26 * rpmNorm;
    pushQuad(
      [dashCenter[0] - rightX * 0.13, dashCenter[1], dashCenter[2] - rightZ * 0.13],
      [dashCenter[0] - rightX * (0.13 - barW), dashCenter[1], dashCenter[2] - rightZ * (0.13 - barW)],
      [dashCenter[0] - rightX * (0.13 - barW), dashCenter[1] + 0.025, dashCenter[2] - rightZ * (0.13 - barW)],
      [dashCenter[0] - rightX * 0.13, dashCenter[1] + 0.025, dashCenter[2] - rightZ * 0.13],
      rpmNorm > 0.86 ? 1.0 : 0.0, rpmNorm > 0.86 ? 0.16 : 0.94, rpmNorm > 0.86 ? 0.52 : 1.0, 0.95
    );

    // Steering wheel top rim rotating with s.steerAngle
    const wheelRoll = s.steerAngle * 2.2;
    const wc = [s.x - rightX * 0.34 + fwdX * 0.24, s.y + 0.78, s.z - rightZ * 0.34 + fwdZ * 0.24];
    const wx = Math.sin(wheelRoll) * 0.14;
    const wy = Math.cos(wheelRoll) * 0.14;
    pushQuad(
      [wc[0] + rightX * (wx - 0.04), wc[1] + wy, wc[2] + rightZ * (wx - 0.04)],
      [wc[0] + rightX * (wx + 0.04), wc[1] + wy, wc[2] + rightZ * (wx + 0.04)],
      [wc[0] + rightX * (wx + 0.04), wc[1] + wy + 0.025, wc[2] + rightZ * (wx + 0.04)],
      [wc[0] + rightX * (wx - 0.04), wc[1] + wy + 0.025, wc[2] + rightZ * (wx - 0.04)],
      1.0, 0.16, 0.52, 0.95
    );

    // Oscillating Rain Wipers when raining
    if ((playerSim.weather?.rainIntensity || 0) > 0.1) {
      const wipe = Math.sin(this.time * 5.2) * 0.55;
      const wpBase = [s.x + fwdX * 0.65, s.y + 0.78, s.z + fwdZ * 0.65];
      pushQuad(
        [wpBase[0] - rightX * 0.35, wpBase[1], wpBase[2] - rightZ * 0.35],
        [wpBase[0] - rightX * 0.33, wpBase[1], wpBase[2] - rightZ * 0.33],
        [wpBase[0] + rightX * (-0.35 + wipe * 0.45), wpBase[1] + 0.32, wpBase[2] + rightZ * (-0.35 + wipe * 0.45)],
        [wpBase[0] + rightX * (-0.37 + wipe * 0.45), wpBase[1] + 0.32, wpBase[2] + rightZ * (-0.37 + wipe * 0.45)],
        0.55, 0.65, 0.78, 0.85
      );
    }

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.disable(gl.CULL_FACE);
    gl.uniformMatrix4fv(this.worldU.uModel, false, this.identityMat);
    gl.uniformMatrix3fv(this.worldU.uNormalMat, false, this.identityNorm);
    gl.uniform1f(this.worldU.uMaterialKind, 3.0);
    gl.bindVertexArray(this.dynVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.dynVbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(verts));
    gl.drawArrays(gl.TRIANGLES, 0, verts.length / 12);
    gl.enable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
  }

  drawVehicle(x, y, z, heading, pitch, roll, steerAngle, wheelSpin, primaryHex, secondaryHex, finishType, useLiveryTex, isPolice, flameMode = 'off') {
    const gl = this.gl;
    const pRgb = hexToRgb01(primaryHex);
    const sRgb = hexToRgb01(secondaryHex);

    mat4FromTransform(this.modelMat, x, y, z, -heading, pitch, roll);
    mat3FromMat4Upper(this.normalMat, this.modelMat);
    gl.uniformMatrix4fv(this.worldU.uModel, false, this.modelMat);
    gl.uniformMatrix3fv(this.worldU.uNormalMat, false, this.normalMat);

    // Body paint
    gl.uniform1f(this.worldU.uMaterialKind, 2.0);
    gl.uniform1f(this.worldU.uFinishType, finishType);
    gl.uniform3f(this.worldU.uPaintPrimary, pRgb[0], pRgb[1], pRgb[2]);
    gl.uniform3f(this.worldU.uPaintSecondary, sRgb[0], sRgb[1], sRgb[2]);
    if (useLiveryTex && this.hasLiveryTex) {
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.liveryTex);
      gl.uniform1i(this.worldU.uLiveryTex, 0);
      gl.uniform1f(this.worldU.uHasLiveryTex, 1.0);
    } else {
      gl.uniform1f(this.worldU.uHasLiveryTex, 0.0);
    }
    gl.bindVertexArray(this.carBodyMesh.vao);
    gl.drawArrays(gl.TRIANGLES, 0, this.carBodyMesh.count);
    gl.uniform1f(this.worldU.uHasLiveryTex, 0.0);

    // Glass
    gl.uniform1f(this.worldU.uMaterialKind, 4.0);
    gl.bindVertexArray(this.carGlassMesh.vao);
    gl.drawArrays(gl.TRIANGLES, 0, this.carGlassMesh.count);

    // Emissive lights
    gl.uniform1f(this.worldU.uMaterialKind, 3.0);
    gl.bindVertexArray(this.carHeadlightMesh.vao);
    gl.drawArrays(gl.TRIANGLES, 0, this.carHeadlightMesh.count);
    gl.bindVertexArray(this.carTaillightMesh.vao);
    gl.drawArrays(gl.TRIANGLES, 0, this.carTaillightMesh.count);

    if (isPolice) {
      gl.bindVertexArray(this.policeBarMesh.vao);
      gl.drawArrays(gl.TRIANGLES, 0, this.policeBarMesh.count);
    }
    if (flameMode && flameMode !== 'off') {
      const fMesh =
        flameMode === 'shockwave' ? this.flameShockwaveMesh :
        flameMode === 'red' ? this.flameRedMesh :
        flameMode === 'yellow' ? this.flameYellowMesh :
        this.flameBlueMesh;
      gl.bindVertexArray(fMesh.vao);
      gl.drawArrays(gl.TRIANGLES, 0, fMesh.count);
    }

    // 4 Wheels
    gl.uniform1f(this.worldU.uMaterialKind, 1.0);
    const wheelOffsets = [
      [-0.88, 0.34, -1.36, steerAngle],
      [0.88, 0.34, -1.36, steerAngle],
      [-0.88, 0.34, 1.34, 0],
      [0.88, 0.34, 1.34, 0]
    ];
    const fwdX = Math.sin(heading);
    const fwdZ = -Math.cos(heading);
    const rightX = Math.cos(heading);
    const rightZ = Math.sin(heading);

    gl.bindVertexArray(this.wheelMesh.vao);
    for (const [ox, oy, oz, wSteer] of wheelOffsets) {
      const wx = x + rightX * ox - fwdX * oz;
      const wz = z + rightZ * ox - fwdZ * oz;
      mat4FromTransform(this.modelMat, wx, y + oy, wz, -heading - wSteer, -wheelSpin, 0);
      mat3FromMat4Upper(this.normalMat, this.modelMat);
      gl.uniformMatrix4fv(this.worldU.uModel, false, this.modelMat);
      gl.uniformMatrix3fv(this.worldU.uNormalMat, false, this.normalMat);
      gl.drawArrays(gl.TRIANGLES, 0, this.wheelMesh.count);
    }
  }

  drawDynamicOverlays(playerSim, eventsEngine, telemetry) {
    const gl = this.gl;
    const verts = [];
    const pushTri = (a, b, c, r, g, bl, al) => {
      verts.push(
        a[0], a[1], a[2], 0, 1, 0, 0, 0, r, g, bl, al,
        b[0], b[1], b[2], 0, 1, 0, 0, 0, r, g, bl, al,
        c[0], c[1], c[2], 0, 1, 0, 0, 0, r, g, bl, al
      );
    };
    const pushRibbon = (a0, a1, b0, b1, r, g, b, a) => {
      pushTri(a0, a1, b1, r, g, b, a);
      pushTri(a0, b1, b0, r, g, b, a);
    };

    // Taillight ribbon trails (color-coded by Nitro mode!)
    for (let i = 1; i < this.trailPoints.length; i++) {
      const p0 = this.trailPoints[i - 1];
      const p1 = this.trailPoints[i];
      const alpha = Math.max(0, p1.life * 0.78);
      const col = p1.nitrous
        ? (playerSim.state.nitroMode === 'shockwave' ? [0.92, 0.22, 1.0] : [0.0, 0.94, 1.0])
        : [1.0, 0.12, 0.34];
      pushRibbon(
        [p0.lx, p0.ly + 0.06, p0.lz],
        [p0.lx, p0.ly - 0.06, p0.lz],
        [p1.lx, p1.ly + 0.06, p1.lz],
        [p1.lx, p1.ly - 0.06, p1.lz],
        col[0], col[1], col[2], alpha
      );
      pushRibbon(
        [p0.rx, p0.ry + 0.06, p0.rz],
        [p0.rx, p0.ry - 0.06, p0.rz],
        [p1.rx, p1.ry + 0.06, p1.rz],
        [p1.rx, p1.ry - 0.06, p1.rz],
        col[0], col[1], col[2], alpha
      );
    }

    // 3D Shockwave Expanding Ring around player car
    if (playerSim.state.shockwavePulse > 0.05) {
      const s = playerSim.state;
      const rIn = (1 - s.shockwavePulse) * 9.5 + 1.2;
      const rOut = rIn + 0.85;
      const segs = 20;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        pushRibbon(
          [s.x + Math.cos(a0) * rIn, s.y + 0.45, s.z + Math.sin(a0) * rIn],
          [s.x + Math.cos(a0) * rOut, s.y + 0.45, s.z + Math.sin(a0) * rOut],
          [s.x + Math.cos(a1) * rIn, s.y + 0.45, s.z + Math.sin(a1) * rIn],
          [s.x + Math.cos(a1) * rOut, s.y + 0.45, s.z + Math.sin(a1) * rOut],
          0.95, 0.24, 1.0, s.shockwavePulse * 0.9
        );
      }
    }

    // Waypoint / Checkpoint sky pillar
    const wp = eventsEngine.waypoint;
    if (wp) {
      const wy = playerSim.state.y;
      pushRibbon([wp.x - 1.5, wy, wp.z], [wp.x + 1.5, wy, wp.z], [wp.x - 0.6, wy + 34, wp.z], [wp.x + 0.6, wy + 34, wp.z], 0.0, 0.94, 1.0, 0.45);
      pushRibbon([wp.x, wy, wp.z - 1.5], [wp.x, wy, wp.z + 1.5], [wp.x, wy + 34, wp.z - 0.6], [wp.x, wy + 34, wp.z + 0.6], 0.0, 0.94, 1.0, 0.45);
    }

    // Beginner Assist Braking-Zone Line ahead of the car
    if (playerSim.assists?.brakingLine) {
      const s = playerSim.state;
      const fwdX = Math.sin(s.heading);
      const fwdZ = -Math.cos(s.heading);
      const rightX = Math.cos(s.heading);
      const rightZ = Math.sin(s.heading);
      const speedKmh = telemetry?.speedKmh || 0;
      const isFast = speedKmh > 195;
      const col = isFast ? [1.0, 0.22, 0.28] : [0.1, 0.95, 0.55];
      for (let seg = 0; seg < 6; seg++) {
        const d0 = 7 + seg * 5.5;
        const d1 = d0 + 3.6;
        pushRibbon(
          [s.x + fwdX * d0 - rightX * 0.45, s.y + 0.14, s.z + fwdZ * d0 - rightZ * 0.45],
          [s.x + fwdX * d0 + rightX * 0.45, s.y + 0.14, s.z + fwdZ * d0 + rightZ * 0.45],
          [s.x + fwdX * d1 - rightX * 0.35, s.y + 0.14, s.z + fwdZ * d1 - rightZ * 0.35],
          [s.x + fwdX * d1 + rightX * 0.35, s.y + 0.14, s.z + fwdZ * d1 + rightZ * 0.35],
          col[0], col[1], col[2], 0.68
        );
      }
    }

    // Admin Debug Overlays: Tire Force Vectors & Racing-Line Ribbon
    if (this.debugOverlays.showTireVectors && telemetry?.wheelForces) {
      const s = playerSim.state;
      const fwdX = Math.sin(s.heading);
      const fwdZ = -Math.cos(s.heading);
      const rightX = Math.cos(s.heading);
      const rightZ = Math.sin(s.heading);
      const offsets = [
        [-0.88, -1.36],
        [0.88, -1.36],
        [-0.88, 1.34],
        [0.88, 1.34]
      ];
      telemetry.wheelForces.forEach((wf, idx) => {
        const [ox, oz] = offsets[idx];
        const wx = s.x + rightX * ox - fwdX * oz;
        const wz = s.z + rightZ * ox - fwdZ * oz;
        const wy = s.y + 0.4;
        const fxLen = Math.max(-3.5, Math.min(3.5, wf.fx * 0.00045));
        const fyLen = Math.max(-3.5, Math.min(3.5, wf.fy * 0.00045));
        pushRibbon(
          [wx - 0.08, wy, wz],
          [wx + 0.08, wy, wz],
          [wx + fwdX * fxLen + rightX * fyLen - 0.04, wy + 0.12, wz + fwdZ * fxLen + rightZ * fyLen],
          [wx + fwdX * fxLen + rightX * fyLen + 0.04, wy + 0.12, wz + fwdZ * fxLen + rightZ * fyLen],
          0.1, 1.0, 0.45, 0.95
        );
      });
    }

    if (this.debugOverlays.showRacingLine) {
      const pts = WORLD_ROAD_NETWORK.expressway;
      for (let i = 0; i < pts.length; i += 2) {
        const p0 = pts[i];
        const p1 = pts[(i + 2) % pts.length];
        if (Math.hypot(p0.x - playerSim.state.x, p0.z - playerSim.state.z) < 420) {
          pushRibbon(
            [p0.x - 0.4, p0.y + 0.25, p0.z],
            [p0.x + 0.4, p0.y + 0.25, p0.z],
            [p1.x - 0.4, p1.y + 0.25, p1.z],
            [p1.x + 0.4, p1.y + 0.25, p1.z],
            0.0, 1.0, 0.72, 0.85
          );
        }
      }
    }

    if (!verts.length) return;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.disable(gl.CULL_FACE);
    gl.depthMask(false);

    gl.uniformMatrix4fv(this.worldU.uModel, false, this.identityMat);
    gl.uniformMatrix3fv(this.worldU.uNormalMat, false, this.identityNorm);
    gl.uniform1f(this.worldU.uMaterialKind, 3.0);

    gl.bindVertexArray(this.dynVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.dynVbo);
    const sliced = verts.length > 4096 * 12 ? verts.slice(0, 4096 * 12) : verts;
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(sliced));
    gl.drawArrays(gl.TRIANGLES, 0, sliced.length / 12);

    gl.depthMask(true);
    gl.enable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
  }

  drawParticles(viewProj) {
    if (!this.particles.length) return;
    const gl = this.gl;
    const buf = new Float32Array(this.particles.length * 8);
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const fade = Math.max(0, p.life / p.maxLife);
      const off = i * 8;
      buf[off] = p.x;
      buf[off + 1] = p.y;
      buf[off + 2] = p.z;
      buf[off + 3] = p.r;
      buf[off + 4] = p.g;
      buf[off + 5] = p.b;
      buf[off + 6] = p.a * fade;
      buf[off + 7] = p.size;
    }

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);

    gl.useProgram(this.particleProg);
    gl.uniformMatrix4fv(this.partU.uViewProj, false, viewProj);
    gl.uniform1f(this.partU.uPixelRatio, this.dpr || 1);

    gl.bindVertexArray(this.partVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.partVbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf);
    gl.drawArrays(gl.POINTS, 0, this.particles.length);

    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }

  capturePhotoPng() {
    if (!this.canvas) return null;
    return this.canvas.toDataURL('image/png');
  }
}
