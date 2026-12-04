/**
 * NEON-REDLINE — Racing-Line Optimizer, 6 Event Types, Living Traffic,
 * Highway Patrol Heat System & GPS Route Engine (ES2024 JS Mirror of Rust & Go).
 */

import { WORLD_ROAD_NETWORK, SPEED_CAMERAS, getWorldSurfaceAt } from './carDynamicsEngine.js';

export const EVENT_CATALOG = [
  {
    id: 'neon-bay-sprint',
    type: 'circuit',
    typeLabel: 'Circuit / Sprint Race',
    icon: '🏁',
    name: 'Neon Bay Midnight GP',
    district: 'expressway',
    roadId: 'expressway',
    startX: 0,
    startZ: 120,
    startHeading: 0,
    rivalsCount: 3,
    laps: 1,
    rewardCash: 18500,
    rewardRep: 420,
    description: 'High-speed expressway sprint through Bay Tunnels and the illuminated Bay Bridge.'
  },
  {
    id: 'crimson-touge-duel',
    type: 'touge',
    typeLabel: 'Touge Battle',
    icon: '⛰️',
    name: 'Crimson Ridge Cat & Mouse',
    district: 'touge',
    roadId: 'touge',
    startX: -780,
    startZ: -980,
    startHeading: Math.PI * 0.55,
    rivalsCount: 1,
    laps: 1,
    rewardCash: 24000,
    rewardRep: 580,
    description: '1v1 mountain pass duel. Pull a 3.0s gap or out-score your rival across 40+ hairpins.'
  },
  {
    id: 'bay-top-speed',
    type: 'topspeed',
    typeLabel: 'Expressway Top-Speed Run',
    icon: '🚀',
    name: 'Wangan 300+ Traffic Needle',
    district: 'expressway',
    roadId: 'expressway',
    startX: 0,
    startZ: 40,
    startHeading: 0,
    rivalsCount: 0,
    durationSec: 55,
    rewardCash: 16000,
    rewardRep: 390,
    description: 'Thread midnight traffic above 250 km/h, trigger Speed Traps & stack Close-Call combos.'
  },
  {
    id: 'kuro-drift-garage',
    type: 'drift',
    typeLabel: 'Drift Zone',
    icon: '🌀',
    name: 'Kuro Neon Spiral Drift',
    district: 'downtown',
    roadId: 'downtown',
    startX: 40,
    startZ: -280,
    startHeading: -Math.PI * 0.5,
    rivalsCount: 0,
    durationSec: 65,
    rewardCash: 17500,
    rewardRep: 440,
    description: 'Chain high-angle drifts around Kuro Downtown & Harbor Docks without kissing barriers.'
  },
  {
    id: 'airfield-drag-launch',
    type: 'drag',
    typeLabel: 'Drag Race',
    icon: '🏎️',
    name: 'Harbor Airfield 1.2 km Drag',
    district: 'harbor',
    roadId: 'harbor',
    startX: -460,
    startZ: 1150,
    startHeading: Math.PI * 0.5,
    endX: -1660,
    endZ: 1150,
    rivalsCount: 1,
    rewardCash: 15000,
    rewardRep: 350,
    description: 'Hold launch RPM in the green sweet spot during countdown, then nail shifts over 1.2 km.'
  },
  {
    id: 'expressway-time-attack',
    type: 'timeattack',
    typeLabel: 'Time Attack / Ghost Lap',
    icon: '⏱️',
    name: 'Midnight Express Ghost Trial',
    district: 'expressway',
    roadId: 'expressway',
    startX: 0,
    startZ: 0,
    startHeading: 0,
    rivalsCount: 0,
    laps: 1,
    devTargetTimeMs: 79500,
    rewardCash: 20000,
    rewardRep: 500,
    description: 'Chase the built-in Dev Ghost or your own 60 Hz recorded Personal Best ghost.'
  }
];

/**
 * Curvature-based racing-line speed profile solver (Forward + Backward Pass)
 * Direct JS mirror of rust-redline/src/racing_line_optimizer.rs
 */
export function solveRacingLineSpeedProfile(points, mu = 1.08, maxSpeedMs = 92, aAcc = 8.4, aBrake = 13.5) {
  const n = points.length;
  if (n < 3) return [];
  const vProfile = new Float64Array(n);
  const g = 9.81;

  // 1. Curvature corner speed cap: v_max = sqrt(mu * g / kappa)
  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const ax = p1.x - p0.x;
    const az = p1.z - p0.z;
    const bx = p2.x - p1.x;
    const bz = p2.z - p1.z;
    const la = Math.hypot(ax, az) || 1;
    const lb = Math.hypot(bx, bz) || 1;
    const cross = Math.abs((ax * bz - az * bx) / (la * lb));
    const ds = 0.5 * (la + lb);
    const kappa = cross / Math.max(2, ds);
    const vCorner = kappa > 0.0005 ? Math.sqrt((mu * g) / kappa) : maxSpeedMs;
    vProfile[i] = Math.min(maxSpeedMs, Math.max(14, vCorner));
  }

  // 2. Forward acceleration pass
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < n; i++) {
      const next = (i + 1) % n;
      const ds = Math.hypot(points[next].x - points[i].x, points[next].z - points[i].z);
      const powerScale = Math.max(0.25, 1 - vProfile[i] / (maxSpeedMs * 1.15));
      const vNextMax = Math.sqrt(vProfile[i] * vProfile[i] + 2 * aAcc * powerScale * ds);
      vProfile[next] = Math.min(vProfile[next], vNextMax);
    }
    // 3. Backward braking pass
    for (let i = n - 1; i >= 0; i--) {
      const next = (i + 1) % n;
      const ds = Math.hypot(points[next].x - points[i].x, points[next].z - points[i].z);
      const vCurMax = Math.sqrt(vProfile[next] * vProfile[next] + 2 * aBrake * ds);
      vProfile[i] = Math.min(vProfile[i], vCurMax);
    }
  }

  return Array.from(vProfile);
}

/**
 * Computes a clean GPS spline route from (fromX, fromZ) to (toX, toZ) using world road nodes.
 */
export function computeGpsRoute(fromX, fromZ, toX, toZ) {
  const express = WORLD_ROAD_NETWORK.expressway;
  if (!express.length) return [];

  let startIdx = 0;
  let endIdx = 0;
  let bestStartD = Infinity;
  let bestEndD = Infinity;
  for (let i = 0; i < express.length; i += 2) {
    const ds = Math.hypot(express[i].x - fromX, express[i].z - fromZ);
    const de = Math.hypot(express[i].x - toX, express[i].z - toZ);
    if (ds < bestStartD) {
      bestStartD = ds;
      startIdx = i;
    }
    if (de < bestEndD) {
      bestEndD = de;
      endIdx = i;
    }
  }

  const route = [{ x: fromX, z: fromZ }];
  const n = express.length;
  const fwdSteps = (endIdx - startIdx + n) % n;
  const bwdSteps = (startIdx - endIdx + n) % n;
  const dir = fwdSteps <= bwdSteps ? 1 : -1;
  const steps = Math.min(fwdSteps, bwdSteps);
  for (let s = 0; s <= steps; s += 3) {
    const pt = express[(startIdx + s * dir + n) % n];
    route.push({ x: pt.x, z: pt.z });
  }
  route.push({ x: toX, z: toZ });
  return route;
}

export class RaceEventsRivalAiEngine {
  constructor() {
    this.traffic = [];
    this.pedestrians = [];
    this.patrolCars = [];
    this.rivals = [];
    this.speedProfiles = {};

    // Precompute racing-line speed profiles for every road loop
    for (const road of WORLD_ROAD_NETWORK.allRoads) {
      this.speedProfiles[road.id] = solveRacingLineSpeedProfile(road.pts);
    }

    this.activeEvent = null;
    this.eventPhase = 'idle'; // 'idle' | 'countdown' | 'running' | 'finished'
    this.eventTimer = 0;
    this.countdownTimer = 0;
    this.eventProgress = {
      position: 1,
      totalRacers: 1,
      checkpointIdx: 0,
      totalCheckpoints: 12,
      elapsedMs: 0,
      tougeGapSec: 0,
      tougePlayerPts: 500,
      tougeRivalPts: 500,
      driftScore: 0,
      driftChain: 0,
      driftMult: 1,
      topSpeedPeakKmh: 0,
      closeCalls: 0,
      closeCallCombo: 0,
      closeCallTimer: 0,
      dragReactionMs: 0,
      dragSweetSpotHeld: false,
      resultBanner: null
    };

    // Heat & Patrol state
    this.heatLevel = 0; // 0..5
    this.heatScore = 0;
    this.coolDownTimer = 0;
    this.isCoolingDown = false;
    this.lastSpeedCamTrigger = {};

    // Active GPS waypoint
    this.waypoint = { x: 0, z: -480, label: 'Bay Straight Speed Trap', eventId: 'bay-top-speed' };

    this.initLivingWorld();
  }

  initLivingWorld() {
    const palette = ['#CBD5E1', '#64748B', '#38BDF8', '#F472B6', '#FBBF24', '#E2E8F0', '#94A3B8'];
    this.traffic = [];
    const roadDefs = [
      { id: 'expressway', count: 20, baseSpeed: 24 },
      { id: 'downtown', count: 8, baseSpeed: 15 },
      { id: 'touge', count: 5, baseSpeed: 17 },
      { id: 'harbor', count: 5, baseSpeed: 18 }
    ];

    let tid = 0;
    for (const def of roadDefs) {
      const pts = WORLD_ROAD_NETWORK[def.id];
      for (let i = 0; i < def.count; i++) {
        const idx = Math.floor((i / def.count) * pts.length);
        const laneDir = i % 2 === 0 ? 1 : -1;
        const laneOffset = laneDir * (def.id === 'touge' ? 2.6 : 4.4);
        const pt = pts[idx];
        const nx = -pt.tz;
        const nz = pt.tx;
        this.traffic.push({
          id: `traffic-${tid++}`,
          roadId: def.id,
          idx,
          dir: laneDir,
          laneOffset,
          speedMs: def.baseSpeed + (i % 4) * 3.2,
          x: pt.x + nx * laneOffset,
          y: pt.y + 0.08,
          z: pt.z + nz * laneOffset,
          vx: 0,
          vz: 0,
          heading: Math.atan2(pt.tx * laneDir, -pt.tz * laneDir),
          color: palette[tid % palette.length],
          nearMissed: false
        });
      }
    }

    // Place 2 visible rival cruisers right ahead on Neon Bay Expressway at spawn!
    this.rivals = [
      this.createRival('rival-1', 'AKIRA_K', 'kitsune-rx', '#FF2A85', 'expressway', 18, 1.03, 0.2),
      this.createRival('rival-2', 'REI_V10', 'valkyrie-v10', '#00F0FF', 'expressway', 20, 1.05, 0.12)
    ];
    // Position first rival visibly ahead at z ~ -55 and second at z ~ -95 on start!
    const expPts = WORLD_ROAD_NETWORK.expressway;
    const spawnIdx = expPts.findIndex((p) => p.z < -50 && Math.abs(p.x) < 20);
    if (spawnIdx >= 0) {
      this.placeRivalAtIndex(this.rivals[0], 'expressway', (spawnIdx + 1) % expPts.length, -2.8);
      this.placeRivalAtIndex(this.rivals[1], 'expressway', (spawnIdx + 3) % expPts.length, 2.8);
    }

    // Pedestrians along Kuro Downtown sidewalks
    this.pedestrians = [];
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      const baseX = 240 + Math.cos(angle) * (160 + (i % 3) * 80);
      const baseZ = -540 + Math.sin(angle) * (140 + (i % 2) * 90);
      this.pedestrians.push({
        id: `ped-${i}`,
        homeX: baseX,
        homeZ: baseZ,
        x: baseX,
        y: 0.1,
        z: baseZ,
        phase: i * 0.7,
        speed: 1.4 + (i % 3) * 0.3,
        color: i % 2 === 0 ? '#00F0FF' : '#FF2A85'
      });
    }

    // Patrol cruisers (spawn near player when Heat >= 2)
    this.patrolCars = [
      { id: 'patrol-1', active: false, x: 0, y: 0.1, z: 220, vx: 0, vz: 0, heading: 0, speedMs: 0 },
      { id: 'patrol-2', active: false, x: 400, y: 0.1, z: -480, vx: 0, vz: 0, heading: 0, speedMs: 0 }
    ];
  }

  createRival(id, name, carId, color, roadId, idx, skill = 1.0, aggression = 0.2) {
    const pts = WORLD_ROAD_NETWORK[roadId];
    const p = pts[idx % pts.length];
    return {
      id,
      name,
      carId,
      color,
      roadId,
      idx: idx % pts.length,
      laneOffset: 0,
      x: p.x,
      y: p.y + 0.08,
      z: p.z,
      vx: 0,
      vz: 0,
      heading: Math.atan2(p.tx, -p.tz),
      speedMs: 26,
      skill,
      aggression,
      progressPts: 0,
      finished: false
    };
  }

  placeRivalAtIndex(rival, roadId, idx, laneOffset = 0) {
    const pts = WORLD_ROAD_NETWORK[roadId];
    const p = pts[(idx + pts.length) % pts.length];
    const nx = -p.tz;
    const nz = p.tx;
    rival.roadId = roadId;
    rival.idx = (idx + pts.length) % pts.length;
    rival.laneOffset = laneOffset;
    rival.x = p.x + nx * laneOffset;
    rival.y = p.y + 0.08;
    rival.z = p.z + nz * laneOffset;
    rival.heading = Math.atan2(p.tx, -p.tz);
    rival.speedMs = 24;
    rival.finished = false;
  }

  setWaypoint(x, z, label, eventId = null) {
    this.waypoint = { x, z, label, eventId };
  }

  startEvent(eventId, playerSim) {
    const ev = EVENT_CATALOG.find((e) => e.id === eventId) || EVENT_CATALOG[0];
    this.activeEvent = ev;
    this.eventPhase = ev.type === 'drag' ? 'countdown' : 'running';
    this.countdownTimer = ev.type === 'drag' ? 3.2 : 0;
    this.eventTimer = 0;

    playerSim.teleport(ev.startX, ev.startZ, ev.startHeading);

    const pts = WORLD_ROAD_NETWORK[ev.roadId] || WORLD_ROAD_NETWORK.expressway;
    let startIdx = 0;
    let bestD = Infinity;
    for (let i = 0; i < pts.length; i++) {
      const d = Math.hypot(pts[i].x - ev.startX, pts[i].z - ev.startZ);
      if (d < bestD) {
        bestD = d;
        startIdx = i;
      }
    }

    // Build checkpoints along the road
    const ckCount = ev.type === 'drag' ? 4 : 12;
    this.checkpoints = [];
    for (let c = 1; c <= ckCount; c++) {
      if (ev.type === 'drag') {
        const t = c / ckCount;
        this.checkpoints.push({
          x: ev.startX + (ev.endX - ev.startX) * t,
          z: ev.startZ + (ev.endZ - ev.startZ) * t,
          y: 0.1
        });
      } else {
        const idx = (startIdx + Math.floor((c / ckCount) * (pts.length * 0.72))) % pts.length;
        this.checkpoints.push({ x: pts[idx].x, z: pts[idx].z, y: pts[idx].y });
      }
    }

    // Setup event rivals
    if (ev.rivalsCount > 0) {
      this.rivals.forEach((r, idx) => {
        if (idx < ev.rivalsCount) {
          this.placeRivalAtIndex(r, ev.roadId, startIdx + 1, idx === 0 ? -3.2 : 3.2);
          r.speedMs = ev.type === 'drag' ? 0 : 12;
          r.progressPts = 0;
        }
      });
    }

    this.eventProgress = {
      position: 1,
      totalRacers: 1 + ev.rivalsCount,
      checkpointIdx: 0,
      totalCheckpoints: this.checkpoints.length,
      elapsedMs: 0,
      tougeGapSec: 0,
      tougePlayerPts: 500,
      tougeRivalPts: 500,
      driftScore: 0,
      driftChain: 0,
      driftMult: 1,
      topSpeedPeakKmh: 0,
      closeCalls: 0,
      closeCallCombo: 0,
      closeCallTimer: 0,
      dragReactionMs: 0,
      dragSweetSpotHeld: false,
      resultBanner: null
    };

    const nextCk = this.checkpoints[0];
    if (nextCk) {
      this.setWaypoint(nextCk.x, nextCk.z, `${ev.name} CP 1`, ev.id);
    }

    return ev;
  }

  abortEvent() {
    this.activeEvent = null;
    this.eventPhase = 'idle';
    this.checkpoints = [];
  }

  resetHeat() {
    this.heatLevel = 0;
    this.heatScore = 0;
    this.coolDownTimer = 0;
    this.isCoolingDown = false;
    this.patrolCars.forEach((p) => {
      p.active = false;
    });
  }

  addHeat(amount) {
    this.heatScore = Math.min(500, this.heatScore + amount);
    this.heatLevel = Math.min(5, Math.floor(this.heatScore / 90));
    this.coolDownTimer = 0;
    this.isCoolingDown = false;
  }

  step(dt, playerSim, playerTelemetry, callbacks = {}) {
    const pState = playerSim.state;
    const speedKmh = playerTelemetry.speedKmh || 0;

    // 1. Update Living Traffic
    for (let i = 0; i < this.traffic.length; i++) {
      const car = this.traffic[i];
      const pts = WORLD_ROAD_NETWORK[car.roadId];
      const n = pts.length;
      const targetPt = pts[car.idx];
      const nx = -targetPt.tz;
      const nz = targetPt.tx;
      const tx = targetPt.x + nx * car.laneOffset;
      const tz = targetPt.z + nz * car.laneOffset;

      const dx = tx - car.x;
      const dz = tz - car.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 14) {
        car.idx = (car.idx + car.dir + n) % n;
      } else {
        const desiredHeading = Math.atan2(dx, -dz);
        let diff = desiredHeading - car.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        car.heading += diff * Math.min(1, dt * 6);
      }

      car.vx = Math.sin(car.heading) * car.speedMs;
      car.vz = -Math.cos(car.heading) * car.speedMs;
      car.x += car.vx * dt;
      car.z += car.vz * dt;
      car.y += (targetPt.y + 0.08 - car.y) * Math.min(1, dt * 10);

      // Near-miss close-call detection at speed (> 110 km/h)
      const pDist = Math.hypot(pState.x - car.x, pState.z - car.z);
      if (pDist < 5.6 && pDist > 2.65 && speedKmh > 110 && !car.nearMissed) {
        car.nearMissed = true;
        this.eventProgress.closeCalls += 1;
        this.eventProgress.closeCallCombo += 1;
        this.eventProgress.closeCallTimer = 3.5;
        const bonusCash = 250 * this.eventProgress.closeCallCombo;
        if (callbacks.onCloseCall) {
          callbacks.onCloseCall(bonusCash, this.eventProgress.closeCallCombo);
        }
        this.addHeat(14);
      } else if (pDist > 12) {
        car.nearMissed = false;
      }
    }

    if (this.eventProgress.closeCallTimer > 0) {
      this.eventProgress.closeCallTimer -= dt;
      if (this.eventProgress.closeCallTimer <= 0) {
        this.eventProgress.closeCallCombo = 0;
      }
    }

    // 2. Pedestrians walk along downtown sidewalks
    for (let i = 0; i < this.pedestrians.length; i++) {
      const ped = this.pedestrians[i];
      ped.phase += dt * ped.speed;
      ped.x = ped.homeX + Math.cos(ped.phase) * 14;
      ped.z = ped.homeZ + Math.sin(ped.phase * 0.7) * 10;
    }

    // 3. Speed Cameras
    for (const cam of SPEED_CAMERAS) {
      const d = Math.hypot(pState.x - cam.x, pState.z - cam.z);
      const now = performance.now();
      if (d < 22 && speedKmh > 120 && (!this.lastSpeedCamTrigger[cam.id] || now - this.lastSpeedCamTrigger[cam.id] > 8000)) {
        this.lastSpeedCamTrigger[cam.id] = now;
        this.addHeat(speedKmh > cam.targetKmh ? 35 : 15);
        if (callbacks.onSpeedCamera) {
          callbacks.onSpeedCamera(cam, Math.round(speedKmh));
        }
      }
    }

    // 4. Racing-Line Rival AI (Pure Pursuit + Speed Profile + ±6% Rubber-Banding)
    const activeRivalsCount = this.activeEvent ? this.activeEvent.rivalsCount : 2;
    for (let i = 0; i < this.rivals.length; i++) {
      const rival = this.rivals[i];
      if (this.activeEvent && i >= activeRivalsCount) continue;
      if (this.eventPhase === 'countdown') continue;

      const pts = WORLD_ROAD_NETWORK[rival.roadId];
      const profile = this.speedProfiles[rival.roadId];
      const n = pts.length;
      const targetPt = pts[rival.idx];
      const lookAheadPt = pts[(rival.idx + 3) % n];

      const nx = -targetPt.tz;
      const nz = targetPt.tx;
      const tx = lookAheadPt.x + nx * rival.laneOffset;
      const tz = lookAheadPt.z + nz * rival.laneOffset;

      const dx = tx - rival.x;
      const dz = tz - rival.z;
      const distToNode = Math.hypot(targetPt.x - rival.x, targetPt.z - rival.z);
      if (distToNode < 24) {
        rival.idx = (rival.idx + 1) % n;
        rival.progressPts += 1;
      }

      // Pure-pursuit heading PID
      const desiredHeading = Math.atan2(dx, -dz);
      let hDiff = desiredHeading - rival.heading;
      while (hDiff > Math.PI) hDiff -= Math.PI * 2;
      while (hDiff < -Math.PI) hDiff += Math.PI * 2;
      rival.heading += Math.max(-2.6, Math.min(2.6, hDiff * 4.5)) * dt;

      // Bounded ±6% rubber-banding relative to player
      const playerDistToRival = Math.hypot(pState.x - rival.x, pState.z - rival.z);
      let rubberScale = 1.0;
      if (this.activeEvent && playerDistToRival > 55) {
        // Check if rival is ahead or behind using dot with player forward
        const fwdX = Math.sin(pState.heading);
        const fwdZ = -Math.cos(pState.heading);
        const relDot = (rival.x - pState.x) * fwdX + (rival.z - pState.z) * fwdZ;
        rubberScale = relDot > 0 ? 0.94 : 1.06;
      }

      const targetSpeed =
        this.activeEvent?.type === 'drag'
          ? 84 * rival.skill
          : Math.min(86, (profile[rival.idx] || 38) * rival.skill * rubberScale * 0.85);
      const accel = targetSpeed > rival.speedMs ? 13.5 : 18.0;
      rival.speedMs += Math.sign(targetSpeed - rival.speedMs) * Math.min(Math.abs(targetSpeed - rival.speedMs), accel * dt);

      rival.vx = Math.sin(rival.heading) * rival.speedMs;
      rival.vz = -Math.cos(rival.heading) * rival.speedMs;
      rival.x += rival.vx * dt;
      rival.z += rival.vz * dt;
      rival.y += (targetPt.y + 0.08 - rival.y) * Math.min(1, dt * 12);
    }

    // 5. Heat & Highway Patrol Chase Logic
    if (speedKmh > 220 && pState.district === 'expressway') {
      this.addHeat(dt * 12);
    }
    if (playerTelemetry.collisionImpact > 0.35) {
      this.addHeat(38);
    }

    if (this.heatLevel >= 2) {
      let anyPatrolClose = false;
      this.patrolCars.forEach((patrol, idx) => {
        if (!patrol.active) {
          patrol.active = true;
          const spawnAngle = pState.heading + (idx === 0 ? Math.PI : 0.4);
          patrol.x = pState.x + Math.sin(spawnAngle) * 140;
          patrol.z = pState.z - Math.cos(spawnAngle) * 140;
          patrol.y = pState.y;
          patrol.speedMs = 28;
        }
        const dx = pState.x - patrol.x;
        const dz = pState.z - patrol.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 130) anyPatrolClose = true;

        // Patrol intercepts player road surface
        const desiredH = Math.atan2(dx, -dz);
        let diff = desiredH - patrol.heading;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        patrol.heading += diff * Math.min(1, dt * 4.2);

        const maxPatrolSpeed = 48 + this.heatLevel * 6.5;
        patrol.speedMs += (maxPatrolSpeed - patrol.speedMs) * Math.min(1, dt * 1.8);
        patrol.vx = Math.sin(patrol.heading) * patrol.speedMs;
        patrol.vz = -Math.cos(patrol.heading) * patrol.speedMs;
        patrol.x += patrol.vx * dt;
        patrol.z += patrol.vz * dt;
        const surf = getWorldSurfaceAt(patrol.x, patrol.z);
        patrol.y += (surf.y + 0.08 - patrol.y) * Math.min(1, dt * 12);
      });

      if (!anyPatrolClose) {
        this.isCoolingDown = true;
        this.coolDownTimer += dt;
        if (this.coolDownTimer >= 20) {
          this.resetHeat();
          if (callbacks.onHeatEvaded) callbacks.onHeatEvaded();
        }
      } else {
        this.isCoolingDown = false;
        this.coolDownTimer = 0;
      }
    }

    // 6. Active Event Evaluation (All 6 Event Types)
    if (this.activeEvent && this.eventPhase !== 'idle' && this.eventPhase !== 'finished') {
      this.stepActiveEvent(dt, playerSim, playerTelemetry, callbacks);
    }
  }

  stepActiveEvent(dt, playerSim, playerTelemetry, callbacks) {
    const ev = this.activeEvent;
    const pState = playerSim.state;
    const ep = this.eventProgress;

    if (this.eventPhase === 'countdown') {
      this.countdownTimer -= dt;
      ep.dragSweetSpotHeld = pState.rpm >= 3600 && pState.rpm <= 5600;
      // Hold car on line during countdown
      pState.vx *= 0.5;
      pState.vz *= 0.5;
      if (this.countdownTimer <= 0) {
        this.eventPhase = 'running';
        ep.dragReactionMs = ep.dragSweetSpotHeld ? 165 : 340;
        if (ep.dragSweetSpotHeld) {
          // Perfect launch boost!
          pState.vx += Math.sin(pState.heading) * 14;
          pState.vz -= Math.cos(pState.heading) * 14;
        }
      }
      return;
    }

    this.eventTimer += dt;
    ep.elapsedMs = Math.round(this.eventTimer * 1000);
    ep.topSpeedPeakKmh = Math.max(ep.topSpeedPeakKmh, Math.round(playerTelemetry.speedKmh));

    // Checkpoint traversal for Circuit, Touge, Drag, Time Attack
    if (this.checkpoints?.length && ep.checkpointIdx < this.checkpoints.length) {
      const ck = this.checkpoints[ep.checkpointIdx];
      const d = Math.hypot(pState.x - ck.x, pState.z - ck.z);
      if (d < 26) {
        ep.checkpointIdx += 1;
        if (ep.checkpointIdx < this.checkpoints.length) {
          const next = this.checkpoints[ep.checkpointIdx];
          this.setWaypoint(next.x, next.z, `${ev.name} CP ${ep.checkpointIdx + 1}`, ev.id);
        } else {
          this.finishEvent(true, callbacks);
          return;
        }
      }
    }

    // Mode-specific scoring & win conditions
    if (ev.type === 'touge' && this.rivals[0]) {
      const r = this.rivals[0];
      const fwdX = Math.sin(pState.heading);
      const fwdZ = -Math.cos(pState.heading);
      const gapMeters = (pState.x - r.x) * fwdX + (pState.z - r.z) * fwdZ;
      ep.tougeGapSec = Number((gapMeters / Math.max(15, playerTelemetry.speedMs || 22)).toFixed(2));
      if (ep.tougeGapSec > 0) {
        ep.tougeRivalPts = Math.max(0, ep.tougeRivalPts - dt * 28);
      } else {
        ep.tougePlayerPts = Math.max(0, ep.tougePlayerPts - dt * 24);
      }
      if (ep.tougeGapSec >= 3.0 || ep.tougeRivalPts <= 0) {
        this.finishEvent(true, callbacks);
      } else if (ep.tougeGapSec <= -3.5 || ep.tougePlayerPts <= 0) {
        this.finishEvent(false, callbacks);
      }
    } else if (ev.type === 'drift') {
      const driftDeg = Math.abs(playerTelemetry.driftAngleDeg || 0);
      if (driftDeg > 11 && playerTelemetry.speedKmh > 35) {
        ep.driftChain += driftDeg * (playerTelemetry.speedKmh / 60) * dt * 18;
        ep.driftMult = Math.min(5, 1 + Math.floor(ep.driftChain / 1200));
        if (playerTelemetry.collisionImpact > 0.45) {
          ep.driftChain = 0;
          ep.driftMult = 1;
        }
      } else if (ep.driftChain > 0) {
        ep.driftScore += Math.round(ep.driftChain * ep.driftMult);
        ep.driftChain = 0;
        ep.driftMult = 1;
      }
      if (this.eventTimer >= (ev.durationSec || 60)) {
        ep.driftScore += Math.round(ep.driftChain * ep.driftMult);
        this.finishEvent(ep.driftScore >= 4000, callbacks);
      }
    } else if (ev.type === 'topspeed') {
      if (this.eventTimer >= (ev.durationSec || 55)) {
        this.finishEvent(ep.topSpeedPeakKmh >= 240, callbacks);
      }
    } else if (ev.type === 'circuit' || ev.type === 'drag') {
      // Live race position estimation
      let ahead = 0;
      const activeRivals = this.rivals.slice(0, ev.rivalsCount);
      for (const r of activeRivals) {
        if (r.progressPts > ep.checkpointIdx * 8) ahead++;
      }
      ep.position = 1 + ahead;
    }
  }

  finishEvent(won, callbacks) {
    this.eventPhase = 'finished';
    const ev = this.activeEvent;
    this.eventProgress.resultBanner = {
      won,
      eventName: ev.name,
      eventType: ev.type,
      timeMs: this.eventProgress.elapsedMs,
      topSpeedKmh: this.eventProgress.topSpeedPeakKmh,
      driftScore: this.eventProgress.driftScore,
      dragReactionMs: this.eventProgress.dragReactionMs,
      rewardCash: won ? ev.rewardCash : Math.round(ev.rewardCash * 0.3),
      rewardRep: won ? ev.rewardRep : Math.round(ev.rewardRep * 0.25)
    };
    if (callbacks.onEventFinish) {
      callbacks.onEventFinish(this.eventProgress.resultBanner, ev);
    }
  }

  getCollisionObstacles() {
    const out = [];
    for (const c of this.traffic) {
      out.push({ x: c.x, z: c.z, vx: c.vx, vz: c.vz });
    }
    for (const r of this.rivals) {
      out.push({ x: r.x, z: r.z, vx: r.vx, vz: r.vz });
    }
    for (const p of this.patrolCars) {
      if (p.active) out.push({ x: p.x, z: p.z, vx: p.vx, vz: p.vz });
    }
    return out;
  }
}
