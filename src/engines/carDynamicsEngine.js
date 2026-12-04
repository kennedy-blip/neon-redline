/**
 * NEON-REDLINE — Car Dynamics, Pacejka Tire Physics, Turbo Drivetrain,
 * 40 km² 4-District World Surface & Collision Engine (Pure ES2024 JS Mirror of Rust Dynamics).
 */

export const HERO_CARS = [
  {
    id: 'raiden-gtx',
    name: 'Raiden GT-X',
    tagline: 'AWD Twin-Turbo Street Hero',
    drivetrain: 'AWD',
    awdFrontSplit: 0.35,
    engineType: 'V6_TT',
    cylinders: 6,
    massKg: 1480,
    wheelbaseM: 2.72,
    trackWidthM: 1.62,
    cogHeightM: 0.48,
    frontWeightBias: 0.53,
    redlineRpm: 7800,
    idleRpm: 920,
    peakTorqueNm: 680,
    peakTorqueRpm: 4600,
    turboMaxBar: 1.45,
    turboSpoolTau: 0.28,
    gearRatios: [3.42, 2.18, 1.54, 1.18, 0.94, 0.76],
    finalDrive: 3.72,
    dragCoeff: 0.29,
    frontalArea: 2.18,
    downforceCoeff: 0.55,
    brakeForceMax: 16500,
    lsdPreload: 85,
    lsdLock: 0.55,
    defaultPrimary: '#FF2A85',
    defaultSecondary: '#00F0FF',
    defaultUnderglow: '#00F0FF',
    lengthM: 4.58,
    widthM: 1.92,
    heightM: 1.32,
    price: 0,
    unlocked: true
  },
  {
    id: 'kitsune-rx',
    name: 'Kitsune RX',
    tagline: 'Lightweight Rotary Drift Weapon',
    drivetrain: 'RWD',
    awdFrontSplit: 0.0,
    engineType: 'ROTARY',
    cylinders: 4,
    massKg: 1210,
    wheelbaseM: 2.48,
    trackWidthM: 1.56,
    cogHeightM: 0.44,
    frontWeightBias: 0.50,
    redlineRpm: 9200,
    idleRpm: 1150,
    peakTorqueNm: 410,
    peakTorqueRpm: 6800,
    turboMaxBar: 1.25,
    turboSpoolTau: 0.22,
    gearRatios: [3.48, 2.09, 1.44, 1.09, 0.86, 0.71],
    finalDrive: 4.10,
    dragCoeff: 0.30,
    frontalArea: 1.96,
    downforceCoeff: 0.42,
    brakeForceMax: 14200,
    lsdPreload: 115,
    lsdLock: 0.78,
    defaultPrimary: '#F59E0B',
    defaultSecondary: '#FF2A85',
    defaultUnderglow: '#F59E0B',
    lengthM: 4.32,
    widthM: 1.84,
    heightM: 1.24,
    price: 42000,
    unlocked: true
  },
  {
    id: 'stallion-mk7',
    name: 'Stallion Mk7',
    tagline: 'Supercharged V8 Muscle Brutality',
    drivetrain: 'RWD',
    awdFrontSplit: 0.0,
    engineType: 'V8_SC',
    cylinders: 8,
    massKg: 1690,
    wheelbaseM: 2.78,
    trackWidthM: 1.66,
    cogHeightM: 0.51,
    frontWeightBias: 0.56,
    redlineRpm: 6800,
    idleRpm: 760,
    peakTorqueNm: 860,
    peakTorqueRpm: 3600,
    turboMaxBar: 0.95,
    turboSpoolTau: 0.14,
    gearRatios: [3.26, 2.11, 1.48, 1.15, 0.91, 0.69],
    finalDrive: 3.55,
    dragCoeff: 0.34,
    frontalArea: 2.34,
    downforceCoeff: 0.36,
    brakeForceMax: 17200,
    lsdPreload: 105,
    lsdLock: 0.68,
    defaultPrimary: '#1E293B',
    defaultSecondary: '#FF5500',
    defaultUnderglow: '#FF3B30',
    lengthM: 4.78,
    widthM: 1.96,
    heightM: 1.38,
    price: 55000,
    unlocked: true
  },
  {
    id: 'valkyrie-v10',
    name: 'Valkyrie V10',
    tagline: 'Active-Aero 345 km/h Hypercar',
    drivetrain: 'AWD',
    awdFrontSplit: 0.25,
    engineType: 'V10_NA',
    cylinders: 10,
    massKg: 1360,
    wheelbaseM: 2.68,
    trackWidthM: 1.68,
    cogHeightM: 0.40,
    frontWeightBias: 0.44,
    redlineRpm: 8900,
    idleRpm: 1020,
    peakTorqueNm: 720,
    peakTorqueRpm: 6400,
    turboMaxBar: 0.35,
    turboSpoolTau: 0.18,
    gearRatios: [3.18, 2.19, 1.61, 1.24, 0.98, 0.78],
    finalDrive: 3.45,
    dragCoeff: 0.26,
    frontalArea: 1.98,
    downforceCoeff: 1.15,
    brakeForceMax: 19800,
    lsdPreload: 95,
    lsdLock: 0.60,
    defaultPrimary: '#00F0FF',
    defaultSecondary: '#7C3AED',
    defaultUnderglow: '#00F0FF',
    lengthM: 4.64,
    widthM: 2.02,
    heightM: 1.15,
    price: 120000,
    unlocked: true
  },
  {
    id: 'hachi-touge',
    name: 'Hachi Touge Hatch',
    tagline: 'Featherweight Hairpin Legend',
    drivetrain: 'RWD',
    awdFrontSplit: 0.0,
    engineType: 'I4_TOUGE',
    cylinders: 4,
    massKg: 960,
    wheelbaseM: 2.40,
    trackWidthM: 1.48,
    cogHeightM: 0.45,
    frontWeightBias: 0.52,
    redlineRpm: 8400,
    idleRpm: 980,
    peakTorqueNm: 265,
    peakTorqueRpm: 6200,
    turboMaxBar: 0.45,
    turboSpoolTau: 0.20,
    gearRatios: [3.58, 2.24, 1.58, 1.20, 0.96, 0.80],
    finalDrive: 4.30,
    dragCoeff: 0.33,
    frontalArea: 1.88,
    downforceCoeff: 0.38,
    brakeForceMax: 12500,
    lsdPreload: 90,
    lsdLock: 0.72,
    defaultPrimary: '#F8FAFC',
    defaultSecondary: '#111827',
    defaultUnderglow: '#FF2A85',
    lengthM: 4.12,
    widthM: 1.72,
    heightM: 1.34,
    price: 24000,
    unlocked: true
  }
];

export const TIRE_COMPOUNDS = {
  street: { name: 'Street', muDry: 1.02, wetPenalty: 0.24, B: 10.5, C: 1.38, E: 0.35, grooveDepth: 1.0 },
  sport: { name: 'Sport', muDry: 1.18, wetPenalty: 0.30, B: 12.2, C: 1.44, E: 0.42, grooveDepth: 0.82 },
  drift: { name: 'Drift', muDry: 0.92, wetPenalty: 0.28, B: 8.6, C: 1.28, E: 0.15, grooveDepth: 0.72 },
  rain: { name: 'Rain', muDry: 0.96, wetPenalty: 0.10, B: 10.0, C: 1.36, E: 0.32, grooveDepth: 1.35 }
};

export const TUNE_PRESETS = {
  grip: {
    name: 'Grip Circuit',
    tireCompound: 'sport',
    tirePressurePsi: 31,
    finalDriveScale: 1.0,
    boostScale: 1.08,
    lsdLock: 0.62,
    awdFrontSplit: 0.35,
    suspensionStiffness: 1.18,
    rideHeightOffset: -0.02,
    camberDeg: -2.4,
    wingAngle: 0.78,
    brakeBias: 0.60
  },
  drift: {
    name: 'Drift Spec',
    tireCompound: 'drift',
    tirePressurePsi: 38,
    finalDriveScale: 1.08,
    boostScale: 1.12,
    lsdLock: 0.92,
    awdFrontSplit: 0.12,
    suspensionStiffness: 1.05,
    rideHeightOffset: -0.015,
    camberDeg: -3.5,
    wingAngle: 0.35,
    brakeBias: 0.66
  },
  drag: {
    name: 'Drag Strip',
    tireCompound: 'sport',
    tirePressurePsi: 23,
    finalDriveScale: 0.88,
    boostScale: 1.24,
    lsdLock: 0.95,
    awdFrontSplit: 0.42,
    suspensionStiffness: 0.84,
    rideHeightOffset: 0.01,
    camberDeg: -0.4,
    wingAngle: 0.15,
    brakeBias: 0.58
  },
  touge: {
    name: 'Touge Attack',
    tireCompound: 'sport',
    tirePressurePsi: 30,
    finalDriveScale: 1.10,
    boostScale: 1.04,
    lsdLock: 0.72,
    awdFrontSplit: 0.30,
    suspensionStiffness: 1.10,
    rideHeightOffset: -0.01,
    camberDeg: -2.8,
    wingAngle: 0.68,
    brakeBias: 0.62
  },
  rain: {
    name: 'Midnight Rain',
    tireCompound: 'rain',
    tirePressurePsi: 34,
    finalDriveScale: 1.02,
    boostScale: 0.96,
    lsdLock: 0.45,
    awdFrontSplit: 0.45,
    suspensionStiffness: 0.88,
    rideHeightOffset: 0.015,
    camberDeg: -1.2,
    wingAngle: 0.85,
    brakeBias: 0.56
  }
};

export const ASSIST_PRESETS = {
  beginner: {
    id: 'beginner',
    label: 'Beginner',
    transmission: 'auto',
    abs: true,
    tcs: 0.85,
    steerAssist: 0.75,
    brakingLine: true
  },
  standard: {
    id: 'standard',
    label: 'Standard',
    transmission: 'auto',
    abs: true,
    tcs: 0.35,
    steerAssist: 0.22,
    brakingLine: false
  },
  pro: {
    id: 'pro',
    label: 'Pro Sim',
    transmission: 'manual',
    abs: false,
    tcs: 0.0,
    steerAssist: 0.0,
    brakingLine: false
  }
};

export const WEATHER_PROFILES = {
  midnight_clear: {
    id: 'midnight_clear',
    label: 'Midnight Clear',
    wetness: 0.38,
    fogDensity: 0.0014,
    rainIntensity: 0.0,
    skyTop: [0.02, 0.03, 0.08],
    skyHorizon: [0.08, 0.06, 0.16],
    fogColor: [0.05, 0.05, 0.11]
  },
  neon_rain: {
    id: 'neon_rain',
    label: 'Neon Rain',
    wetness: 0.94,
    fogDensity: 0.0024,
    rainIntensity: 1.0,
    skyTop: [0.015, 0.025, 0.06],
    skyHorizon: [0.09, 0.05, 0.14],
    fogColor: [0.04, 0.04, 0.09]
  },
  coastal_fog: {
    id: 'coastal_fog',
    label: 'Coastal Fog',
    wetness: 0.62,
    fogDensity: 0.0052,
    rainIntensity: 0.18,
    skyTop: [0.04, 0.06, 0.11],
    skyHorizon: [0.11, 0.14, 0.20],
    fogColor: [0.09, 0.11, 0.17]
  },
  blue_hour: {
    id: 'blue_hour',
    label: 'Pre-Dawn Blue Hour',
    wetness: 0.45,
    fogDensity: 0.0018,
    rainIntensity: 0.0,
    skyTop: [0.06, 0.13, 0.28],
    skyHorizon: [0.24, 0.18, 0.34],
    fogColor: [0.13, 0.14, 0.24]
  }
};

// ============================================================================
// 40 km² 4-DISTRICT SEAMLESS OPEN-WORLD ROAD NETWORK
// ============================================================================

export const WORLD_DISTRICTS = [
  {
    id: 'expressway',
    name: 'Neon Bay Expressway',
    color: '#00F0FF',
    center: [0, 0],
    description: 'Elevated coastal highway, twin neon tunnels, Bay Bridge & speed traps.'
  },
  {
    id: 'downtown',
    name: 'Kuro Downtown Grid',
    color: '#FF2A85',
    center: [240, -520],
    description: 'Dense neon blocks, steam vents, alley cuts & multi-level parking drift spiral.'
  },
  {
    id: 'touge',
    name: 'Crimson Ridge Touge Pass',
    color: '#F59E0B',
    center: [-1650, -900],
    description: '40+ mountain hairpins, guardrails, mist-lit cherry blossoms & ridge tunnels.'
  },
  {
    id: 'harbor',
    name: 'Harbor Docks & Airfield',
    color: '#10B981',
    center: [-1100, 1450],
    description: '1.2 km airfield drag strip, shipping container drift yard & open burnout tarmac.'
  }
];

function buildSmoothRoadLoop(ctrlPts, samplesPerSeg = 14, closed = true) {
  const pts = [];
  const n = ctrlPts.length;
  const segCount = closed ? n : n - 1;
  for (let i = 0; i < segCount; i++) {
    const p0 = ctrlPts[(i - 1 + n) % n];
    const p1 = ctrlPts[i];
    const p2 = ctrlPts[(i + 1) % n];
    const p3 = ctrlPts[(i + 2) % n];
    for (let s = 0; s < samplesPerSeg; s++) {
      const t = s / samplesPerSeg;
      const t2 = t * t;
      const t3 = t2 * t;
      const interp = (a, b, c, d) =>
        0.5 *
        (2 * b +
          (-a + c) * t +
          (2 * a - 5 * b + 4 * c - d) * t2 +
          (-a + 3 * b - 3 * c + d) * t3);
      pts.push({
        x: interp(p0.x, p1.x, p2.x, p3.x),
        y: interp(p0.y, p1.y, p2.y, p3.y),
        z: interp(p0.z, p1.z, p2.z, p3.z),
        width: p1.width + (p2.width - p1.width) * t,
        district: p1.district,
        tunnel: Boolean(p1.tunnel && p2.tunnel),
        bridge: Boolean(p1.bridge || p2.bridge),
        guardrail: Boolean(p1.guardrail || p2.guardrail),
        surface: p1.surface || 'asphalt'
      });
    }
  }
  // Compute tangents & arc length
  let totalDist = 0;
  for (let i = 0; i < pts.length; i++) {
    const prev = pts[(i - 1 + pts.length) % pts.length];
    const next = pts[(i + 1) % pts.length];
    const dx = next.x - prev.x;
    const dy = next.y - prev.y;
    const dz = next.z - prev.z;
    const len = Math.hypot(dx, dy, dz) || 1;
    pts[i].tx = dx / len;
    pts[i].ty = dy / len;
    pts[i].tz = dz / len;
    if (i > 0) {
      totalDist += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
    }
    pts[i].s = totalDist;
  }
  return pts;
}

function createWorldRoadNetwork() {
  // 1. Neon Bay Expressway main closed loop (passes straight through (0, 0, 0) heading North -Z!)
  const expresswayCtrl = [
    { x: 0, y: 0.1, z: 320, width: 24, district: 'expressway', guardrail: true },
    { x: 0, y: 0.1, z: 0, width: 24, district: 'expressway', guardrail: true },
    { x: 0, y: 0.1, z: -480, width: 24, district: 'expressway', guardrail: true },
    { x: -20, y: 0.4, z: -960, width: 22, district: 'expressway', tunnel: true, guardrail: true },
    { x: 220, y: 4.5, z: -1420, width: 22, district: 'expressway', bridge: true, guardrail: true },
    { x: 960, y: 12.0, z: -1380, width: 22, district: 'expressway', bridge: true, guardrail: true },
    { x: 1460, y: 14.0, z: -720, width: 22, district: 'expressway', bridge: true, guardrail: true },
    { x: 1520, y: 11.0, z: 120, width: 22, district: 'expressway', bridge: true, guardrail: true },
    { x: 1320, y: 4.0, z: 920, width: 22, district: 'expressway', tunnel: true, guardrail: true },
    { x: 760, y: 0.5, z: 1380, width: 22, district: 'expressway', guardrail: true },
    { x: 140, y: 0.1, z: 1120, width: 24, district: 'expressway', guardrail: true },
    { x: 0, y: 0.1, z: 680, width: 24, district: 'expressway', guardrail: true }
  ];

  // 2. Crimson Ridge Touge Pass (40+ alternating hairpins climbing up to +82m)
  const tougeCtrl = [
    { x: -340, y: 0.2, z: -920, width: 14, district: 'touge', guardrail: true },
    { x: -780, y: 8.0, z: -980, width: 13, district: 'touge', guardrail: true }
  ];
  // Procedurally generate 18 dramatic switchback hairpins across the mountain ridge
  for (let i = 0; i < 20; i++) {
    const t = i / 19;
    const baseZ = -1050 - t * 1350;
    const baseX = -1050 - Math.sin(t * Math.PI * 0.9) * 580;
    const swing = (i % 2 === 0 ? 1 : -1) * (240 + (i % 3) * 70);
    const elev = 12 + Math.sin(t * Math.PI) * 72;
    tougeCtrl.push({
      x: baseX + swing,
      y: elev,
      z: baseZ,
      width: 12.5,
      district: 'touge',
      tunnel: i === 9 || i === 10,
      guardrail: true
    });
  }
  // Return descent loop back toward Harbor North entrance
  tougeCtrl.push(
    { x: -2100, y: 38.0, z: -1550, width: 13, district: 'touge', guardrail: true },
    { x: -2250, y: 20.0, z: -650, width: 13, district: 'touge', guardrail: true },
    { x: -1950, y: 6.0, z: 220, width: 14, district: 'touge', guardrail: true },
    { x: -1350, y: 0.4, z: 480, width: 16, district: 'harbor', guardrail: true },
    { x: -780, y: 0.2, z: -220, width: 16, district: 'downtown', guardrail: false }
  );

  // 3. Harbor Docks & 1.2 km Drag Strip + Container Drift Circuit
  const harborCtrl = [
    { x: -180, y: 0.1, z: 680, width: 20, district: 'harbor', surface: 'tarmac' },
    { x: -450, y: 0.1, z: 1150, width: 26, district: 'harbor', surface: 'tarmac' },
    { x: -1050, y: 0.1, z: 1150, width: 26, district: 'harbor', surface: 'tarmac' },
    { x: -1720, y: 0.1, z: 1150, width: 26, district: 'harbor', surface: 'tarmac' },
    { x: -2050, y: 0.1, z: 1550, width: 20, district: 'harbor', surface: 'tarmac', guardrail: true },
    { x: -1760, y: 0.1, z: 2120, width: 20, district: 'harbor', surface: 'tarmac', guardrail: true },
    { x: -1050, y: 0.1, z: 2200, width: 22, district: 'harbor', surface: 'tarmac', guardrail: true },
    { x: -580, y: 0.1, z: 1760, width: 20, district: 'harbor', surface: 'tarmac', guardrail: true },
    { x: -340, y: 0.1, z: 1280, width: 20, district: 'harbor', surface: 'tarmac' }
  ];

  // 4. Kuro Downtown Grid Loop & Parking Spiral Connector
  const downtownCtrl = [
    { x: 40, y: 0.1, z: -280, width: 18, district: 'downtown' },
    { x: 460, y: 0.1, z: -280, width: 18, district: 'downtown' },
    { x: 760, y: 0.1, z: -560, width: 18, district: 'downtown' },
    { x: 460, y: 0.1, z: -860, width: 18, district: 'downtown' },
    { x: 220, y: 4.2, z: -540, width: 16, district: 'downtown', bridge: true },
    { x: -280, y: 0.1, z: -560, width: 18, district: 'downtown' }
  ];

  const expressway = buildSmoothRoadLoop(expresswayCtrl, 20, true);
  const touge = buildSmoothRoadLoop(tougeCtrl, 10, true);
  const harbor = buildSmoothRoadLoop(harborCtrl, 16, true);
  const downtown = buildSmoothRoadLoop(downtownCtrl, 14, true);

  return {
    expressway,
    touge,
    harbor,
    downtown,
    allRoads: [
      { id: 'expressway', pts: expressway },
      { id: 'touge', pts: touge },
      { id: 'harbor', pts: harbor },
      { id: 'downtown', pts: downtown }
    ]
  };
}

export const WORLD_ROAD_NETWORK = createWorldRoadNetwork();

export const SPEED_CAMERAS = [
  { id: 'cam-exp-north', name: 'Bay Straight Trap', x: 0, z: -480, targetKmh: 240, district: 'expressway' },
  { id: 'cam-bay-bridge', name: 'Bay Bridge Apex', x: 1460, z: -720, targetKmh: 270, district: 'expressway' },
  { id: 'cam-harbor-drag', name: 'Airfield 1km Trap', x: -1580, z: 1150, targetKmh: 295, district: 'harbor' },
  { id: 'cam-downtown', name: 'Kuro Neon Strip', x: 460, z: -280, targetKmh: 190, district: 'downtown' }
];

export const JUMP_RAMPS = [
  { id: 'ramp-downtown-1', x: 260, z: -280, radius: 7.5, boostVy: 11.5, district: 'downtown' },
  { id: 'ramp-downtown-2', x: 460, z: -610, radius: 7.5, boostVy: 12.0, district: 'downtown' },
  { id: 'ramp-harbor-1', x: -1150, z: 1650, radius: 9.0, boostVy: 13.5, district: 'harbor' }
];

/**
 * Fast spatial query returning surface height, road distance, tangent,
 * district, tunnel flag, and surface grip type at any (x, z).
 */
export function getWorldSurfaceAt(x, z) {
  let bestDist2 = Infinity;
  let bestPt = null;
  let bestRoadId = 'expressway';

  for (const road of WORLD_ROAD_NETWORK.allRoads) {
    const pts = road.pts;
    // Coarse stride scan then local refine (fast O(N/4) ~80 checks)
    let localBestIdx = 0;
    let localBestD2 = Infinity;
    const stride = 4;
    for (let i = 0; i < pts.length; i += stride) {
      const dx = x - pts[i].x;
      const dz = z - pts[i].z;
      const d2 = dx * dx + dz * dz;
      if (d2 < localBestD2) {
        localBestD2 = d2;
        localBestIdx = i;
      }
    }
    const start = Math.max(0, localBestIdx - stride);
    const end = Math.min(pts.length - 1, localBestIdx + stride);
    for (let i = start; i <= end; i++) {
      const dx = x - pts[i].x;
      const dz = z - pts[i].z;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestDist2) {
        bestDist2 = d2;
        bestPt = pts[i];
        bestRoadId = road.id;
      }
    }
  }

  const dist = Math.sqrt(bestDist2);
  const halfW = (bestPt?.width || 20) * 0.5;
  const onRoad = dist <= halfW;
  const onShoulder = dist <= halfW + 4.5;

  // Airfield open tarmac pad around (-1100, 1650)
  const inAirfieldPad = x > -1950 && x < -480 && z > 1020 && z < 2180;
  // Downtown grid open street blocks
  const inDowntownPlaza = x > -340 && x < 820 && z > -920 && z < -220;

  let y = 0;
  let surfaceType = 'asphalt';
  if (bestPt) {
    if (onShoulder) {
      y = bestPt.y;
      surfaceType = bestPt.surface || 'asphalt';
    } else if (inAirfieldPad) {
      y = 0.08;
      surfaceType = 'tarmac';
    } else if (inDowntownPlaza) {
      y = 0.08;
      surfaceType = 'asphalt';
    } else {
      const blend = Math.max(0, 1 - (dist - halfW - 4.5) / 48);
      y = bestPt.y * blend;
      surfaceType = 'gravel';
    }
  }

  // Harbor water plane clamp on East bay if far off bridge
  const district =
    inAirfieldPad
      ? 'harbor'
      : inDowntownPlaza
      ? 'downtown'
      : bestPt?.district || bestRoadId;

  return {
    y,
    distFromCenter: dist,
    halfWidth: halfW,
    onRoad: onRoad || inAirfieldPad || inDowntownPlaza,
    onShoulder,
    surfaceType,
    district,
    inTunnel: Boolean(bestPt?.tunnel && dist < halfW + 2),
    onBridge: Boolean(bestPt?.bridge && dist < halfW + 3),
    guardrail: Boolean(bestPt?.guardrail),
    tangentX: bestPt ? bestPt.tx : 0,
    tangentZ: bestPt ? bestPt.tz : -1,
    nearestPt: bestPt
  };
}

// ============================================================================
// PACEJKA MAGIC FORMULA + COMBINED SLIP + TURBO + AERO + HYDROPLANING
// ============================================================================

export function pacejkaForce(slip, fz, mu, B, C, E) {
  const peak = mu * fz;
  const bx = B * slip;
  const inner = bx - E * (bx - Math.atan(bx));
  return peak * Math.sin(C * Math.atan(inner));
}

export function computeEngineTorqueNm(car, rpm, throttle, boostBar, nitrousActive, boostScale = 1.0) {
  const norm = Math.max(0, Math.min(1.15, (rpm - car.idleRpm) / (car.redlineRpm - car.idleRpm)));
  let curve = 0.55;
  if (car.engineType === 'ROTARY') {
    curve = 0.36 + 0.64 * Math.pow(Math.sin(Math.min(1, norm) * Math.PI * 0.58), 1.15);
  } else if (car.engineType === 'V8_SC') {
    curve = 0.78 + 0.24 * Math.sin(Math.min(1, norm) * Math.PI * 0.85);
  } else if (car.engineType === 'V10_NA') {
    curve = 0.52 + 0.48 * Math.sin(Math.min(1, norm) * Math.PI * 0.68);
  } else {
    curve = 0.58 + 0.42 * Math.sin(Math.min(1, norm) * Math.PI * 0.76);
  }

  // Rev limiter soft cut near redline
  let limiter = 1.0;
  if (rpm > car.redlineRpm - 180) {
    limiter = Math.max(0.08, 1.0 - (rpm - (car.redlineRpm - 180)) / 240);
  }

  const boostMult = 1.0 + Math.max(0, boostBar) * 0.28 * boostScale;
  const nosMult = nitrousActive ? 1.38 : 1.0;
  const baseTorque = car.peakTorqueNm * curve * limiter * boostMult * nosMult;
  // Engine braking when off throttle
  if (throttle < 0.04) {
    return -car.peakTorqueNm * 0.14 * (0.3 + norm * 0.7);
  }
  return baseTorque * throttle;
}

export function computeDynoCurve(car, tune) {
  const points = [];
  const boostScale = tune?.boostScale ?? 1.0;
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const rpm = Math.round(car.idleRpm + ((car.redlineRpm - car.idleRpm) * i) / steps);
    const boostAtRpm = car.turboMaxBar * Math.min(1, Math.max(0, (rpm - 1800) / 3000));
    const torqueNm = computeEngineTorqueNm(car, rpm, 1.0, boostAtRpm, false, boostScale);
    const hp = (torqueNm * rpm) / 7127;
    points.push({ rpm, torqueNm: Math.round(torqueNm), hp: Math.round(hp) });
  }
  return points;
}

export function predictTuneMetrics(car, tune) {
  const compound = TIRE_COMPOUNDS[tune.tireCompound] || TIRE_COMPOUNDS.sport;
  const peakCurve = computeDynoCurve(car, tune);
  const peakHp = Math.max(...peakCurve.map((p) => p.hp));
  const powerToWeight = peakHp / (car.massKg / 1000);
  const tractionFactor = car.drivetrain === 'AWD' ? 1.18 : 0.96;
  const gearFactor = 1 / Math.max(0.75, tune.finalDriveScale || 1.0);

  const zeroTo100 = Math.max(
    2.1,
    Math.min(7.5, (420 / Math.max(120, powerToWeight * tractionFactor * compound.muDry)) * (0.94 + 0.06 * gearFactor))
  );
  const topSpeedKmh = Math.round(
    Math.min(
      385,
      Math.pow((peakHp * 745.7) / (0.5 * 1.225 * car.dragCoeff * car.frontalArea), 1 / 3) *
        3.6 *
        (0.95 + 0.07 * gearFactor) *
        (1 - (tune.wingAngle || 0.5) * 0.04)
    )
  );
  const lateralG = Number((compound.muDry * (1 + (tune.wingAngle || 0.5) * 0.14) * 1.06).toFixed(2));
  return {
    peakHp,
    zeroTo100: Number(zeroTo100.toFixed(2)),
    topSpeedKmh,
    lateralG
  };
}

// ============================================================================
// MAIN VEHICLE DYNAMICS STATE & 120 HZ FIXED-SUBSTEP SIMULATOR
// ============================================================================

export class CarDynamicsSimulator {
  constructor() {
    this.car = HERO_CARS[0];
    this.tune = { ...TUNE_PRESETS.grip, tireCompound: 'sport', boostScale: 1.0 };
    this.assists = { ...ASSIST_PRESETS.standard };
    this.weather = { ...WEATHER_PROFILES.midnight_clear };

    this.state = this.createInitialState(0, 0.1, 0, 0);
    this.accumulator = 0;
    this.fixedDt = 1 / 120;

    // 10-second rewind ring buffer sampled at 20 Hz (200 snapshots)
    this.rewindBuffer = [];
    this.rewindSampleAccum = 0;
    this.isRewinding = false;

    this.lastTelemetry = {
      speedKmh: 0,
      rpm: 920,
      gear: 1,
      boostBar: 0,
      driftAngleDeg: 0,
      slipRatio: 0,
      hydroplaning: false,
      wheelForces: [
        { fx: 0, fy: 0, fz: 3600, slipDeg: 0 },
        { fx: 0, fy: 0, fz: 3600, slipDeg: 0 },
        { fx: 0, fy: 0, fz: 3600, slipDeg: 0 },
        { fx: 0, fy: 0, fz: 3600, slipDeg: 0 }
      ],
      collisionImpact: 0,
      backfireFlash: 0,
      shiftKick: 0
    };
  }

  createInitialState(x = 0, y = 0.1, z = 0, heading = 0) {
    return {
      x,
      y,
      z,
      vx: 0,
      vy: 0,
      vz: 0,
      heading, // 0 = North (-Z), positive = turning left/right cleanly
      yawRate: 0,
      pitchRad: 0,
      rollRad: 0,
      steerAngle: 0,
      rpm: this.car.idleRpm,
      gear: 1, // -1 reverse, 0 neutral, 1..6 forward
      shiftTimer: 0,
      boostBar: 0,
      nitrousTank: 100,
      nitrousActive: false,
      wheelSpinRad: 0,
      damageFactor: 0,
      headlightsOn: true,
      highBeamFlash: 0,
      hornActive: false,
      inTunnel: false,
      district: 'expressway',
      surfaceType: 'asphalt'
    };
  }

  selectCar(carId, keepPosition = true) {
    const found = HERO_CARS.find((c) => c.id === carId);
    if (!found) return;
    const prev = this.state;
    this.car = found;
    const fresh = this.createInitialState(
      keepPosition ? prev.x : 0,
      keepPosition ? prev.y : 0.1,
      keepPosition ? prev.z : 0,
      keepPosition ? prev.heading : 0
    );
    if (keepPosition) {
      fresh.vx = prev.vx * 0.5;
      fresh.vz = prev.vz * 0.5;
    }
    this.state = fresh;
  }

  applyTune(nextTune) {
    this.tune = { ...this.tune, ...nextTune };
  }

  setAssistPreset(presetId) {
    if (ASSIST_PRESETS[presetId]) {
      this.assists = { ...ASSIST_PRESETS[presetId] };
    }
  }

  setWeather(weatherId) {
    if (WEATHER_PROFILES[weatherId]) {
      this.weather = { ...WEATHER_PROFILES[weatherId] };
    }
  }

  teleport(x, z, heading = 0) {
    const surf = getWorldSurfaceAt(x, z);
    this.state.x = x;
    this.state.y = surf.y + 0.08;
    this.state.z = z;
    this.state.vx = 0;
    this.state.vy = 0;
    this.state.vz = 0;
    this.state.yawRate = 0;
    this.state.heading = heading;
    this.state.gear = 1;
    this.state.rpm = this.car.idleRpm;
    this.state.damageFactor = 0;
    this.rewindBuffer = [];
  }

  shiftUp() {
    if (this.state.gear < this.car.gearRatios.length) {
      this.state.gear = this.state.gear <= 0 ? 1 : this.state.gear + 1;
      this.state.shiftTimer = 0.11;
      this.lastTelemetry.shiftKick = 1.0;
    }
  }

  shiftDown() {
    if (this.state.gear > -1) {
      this.state.gear -= 1;
      this.state.shiftTimer = 0.10;
      this.lastTelemetry.shiftKick = 0.7;
    }
  }

  step(dt, inputs, trafficObstacles = []) {
    const clampedDt = Math.min(Math.max(dt, 0.001), 0.05);
    this.lastTelemetry.collisionImpact *= 0.82;
    this.lastTelemetry.backfireFlash *= 0.78;
    this.lastTelemetry.shiftKick *= 0.75;

    // Handle Rewind (R key)
    if (inputs.rewind && this.rewindBuffer.length > 1) {
      this.isRewinding = true;
      const snap = this.rewindBuffer.pop();
      Object.assign(this.state, snap);
      const speedMs = Math.hypot(this.state.vx, this.state.vz);
      this.lastTelemetry.speedKmh = speedMs * 3.6;
      this.lastTelemetry.rpm = this.state.rpm;
      this.lastTelemetry.gear = this.state.gear;
      return this.lastTelemetry;
    }
    this.isRewinding = false;

    this.accumulator += clampedDt;
    let substeps = 0;
    while (this.accumulator >= this.fixedDt && substeps < 8) {
      this.stepFixed(this.fixedDt, inputs, trafficObstacles);
      this.accumulator -= this.fixedDt;
      substeps++;
    }

    // Record rewind ring buffer at 20 Hz (max 200 frames = 10s)
    this.rewindSampleAccum += clampedDt;
    if (this.rewindSampleAccum >= 0.05) {
      this.rewindSampleAccum = 0;
      this.rewindBuffer.push({
        x: this.state.x,
        y: this.state.y,
        z: this.state.z,
        vx: this.state.vx,
        vy: this.state.vy,
        vz: this.state.vz,
        heading: this.state.heading,
        yawRate: this.state.yawRate,
        pitchRad: this.state.pitchRad,
        rollRad: this.state.rollRad,
        steerAngle: this.state.steerAngle,
        rpm: this.state.rpm,
        gear: this.state.gear,
        boostBar: this.state.boostBar,
        nitrousTank: this.state.nitrousTank,
        wheelSpinRad: this.state.wheelSpinRad
      });
      if (this.rewindBuffer.length > 200) {
        this.rewindBuffer.shift();
      }
    }

    return this.lastTelemetry;
  }

  stepFixed(dt, inputs, trafficObstacles) {
    const s = this.state;
    const car = this.car;
    const tune = this.tune;
    const compound = TIRE_COMPOUNDS[tune.tireCompound] || TIRE_COMPOUNDS.sport;

    // Forward & right unit vectors in XZ plane (heading 0 => North (0, -1))
    const fwdX = Math.sin(s.heading);
    const fwdZ = -Math.cos(s.heading);
    const rightX = Math.cos(s.heading);
    const rightZ = Math.sin(s.heading);

    // Local velocity components
    const vLong = s.vx * fwdX + s.vz * fwdZ;
    const vLat = s.vx * rightX + s.vz * rightZ;
    const speedMs = Math.hypot(vLong, vLat);
    const speedKmh = speedMs * 3.6;

    // Steering smoothing + speed-sensitive steering lock
    const steerInput = Math.max(-1, Math.min(1, inputs.steer || 0));
    const maxSteer = 0.56 / (1 + speedMs * 0.018);
    const targetSteer = steerInput * maxSteer;
    s.steerAngle += (targetSteer - s.steerAngle) * Math.min(1, dt * 14);

    // Automatic reverse / forward switching in auto gearbox
    let throttle = Math.max(0, Math.min(1, inputs.throttle || 0));
    let brake = Math.max(0, Math.min(1, inputs.brake || 0));
    const handbrake = Boolean(inputs.handbrake);

    if (this.assists.transmission === 'auto') {
      if (s.gear === -1 && throttle > 0.1 && vLong > -1.5) {
        s.gear = 1;
      } else if (brake > 0.15 && vLong < 1.2 && throttle < 0.05) {
        s.gear = -1;
      }
      if (s.gear === -1) {
        // In reverse, S/Down acts as reverse throttle, W/Up brakes
        const revThrottle = brake;
        const revBrake = throttle;
        throttle = revThrottle;
        brake = revBrake;
      }
    }

    // Nitrous tank management
    const wantsNitrous = Boolean(inputs.nitrous) && s.nitrousTank > 1.5 && throttle > 0.15;
    s.nitrousActive = wantsNitrous;
    if (s.nitrousActive) {
      s.nitrousTank = Math.max(0, s.nitrousTank - dt * 14.5);
    } else {
      s.nitrousTank = Math.min(100, s.nitrousTank + dt * 2.2);
    }

    // Surface & district query
    const surf = getWorldSurfaceAt(s.x, s.z);
    s.district = surf.district;
    s.inTunnel = surf.inTunnel;
    s.surfaceType = surf.surfaceType;

    // Road friction & NASA Horne hydroplaning check
    let surfaceGrip = surf.surfaceType === 'gravel' ? 0.55 : 1.0;
    const wet = this.weather.wetness;
    const hydroplaneKnots = 9 * Math.sqrt(Math.max(18, tune.tirePressurePsi || 31));
    const hydroplaneMs = hydroplaneKnots * 0.51444 * (compound.grooveDepth || 1.0);
    const isHydroplaning = wet > 0.65 && surf.onRoad && speedMs > hydroplaneMs && !surf.inTunnel;
    if (isHydroplaning) {
      const excess = Math.min(1, (speedMs - hydroplaneMs) / 18);
      surfaceGrip *= 1 - excess * 0.36;
    }
    const muEff = compound.muDry * surfaceGrip * (1 - wet * compound.wetPenalty * (surf.inTunnel ? 0.25 : 1.0));

    // Aerodynamic downforce & drag
    const rho = 1.225;
    const q = 0.5 * rho * speedMs * speedMs;
    const wingMult = 0.65 + (tune.wingAngle || 0.5) * 0.85;
    const downforce = q * car.downforceCoeff * wingMult * car.frontalArea;
    const dragForce = q * (car.dragCoeff + (tune.wingAngle || 0.5) * 0.04) * car.frontalArea;

    // Turbo boost spool ODE: dp/dt = (p_target - p) / tau
    const prevBoost = s.boostBar;
    const rpmNorm = Math.max(0, (s.rpm - 1400) / (car.redlineRpm - 1400));
    const pTarget = throttle > 0.12 ? car.turboMaxBar * Math.min(1, rpmNorm * 1.15) * throttle : -0.45;
    s.boostBar += ((pTarget - s.boostBar) / car.turboSpoolTau) * dt;
    if (prevBoost > 0.6 && throttle < 0.05 && s.rpm > 3800) {
      this.lastTelemetry.backfireFlash = Math.min(1, this.lastTelemetry.backfireFlash + 0.55);
    }

    // Shift timer
    if (s.shiftTimer > 0) {
      s.shiftTimer = Math.max(0, s.shiftTimer - dt);
    }

    // Gear ratio & RPM coupling
    const wheelRadius = 0.34;
    const finalDrive = car.finalDrive * (tune.finalDriveScale || 1.0);
    const gearRatio =
      s.gear === -1 ? -3.15 : s.gear === 0 ? 0 : car.gearRatios[Math.max(0, Math.min(5, s.gear - 1))];
    const totalRatio = Math.abs(gearRatio) * finalDrive;
    const wheelRpm = (Math.abs(vLong) / (2 * Math.PI * wheelRadius)) * 60;
    const targetEngineRpm =
      s.gear === 0
        ? car.idleRpm + throttle * (car.redlineRpm - car.idleRpm) * 0.8
        : Math.max(car.idleRpm, wheelRpm * totalRatio + throttle * 450);

    s.rpm += (targetEngineRpm - s.rpm) * Math.min(1, dt * 18);
    s.rpm = Math.min(car.redlineRpm + 180, Math.max(car.idleRpm * 0.9, s.rpm));

    // Auto shifting
    if (this.assists.transmission === 'auto' && s.gear > 0 && s.shiftTimer <= 0) {
      if (s.rpm > car.redlineRpm * 0.93 && s.gear < car.gearRatios.length) {
        this.shiftUp();
      } else if (s.rpm < car.redlineRpm * 0.38 && s.gear > 1 && speedKmh > 14) {
        this.shiftDown();
      }
    }

    // Drive torque at wheels
    const effectiveThrottle = s.shiftTimer > 0 ? throttle * 0.25 : throttle;
    const engineTorque = computeEngineTorqueNm(
      car,
      s.rpm,
      effectiveThrottle,
      s.boostBar,
      s.nitrousActive,
      tune.boostScale || 1.0
    );
    const wheelTorqueTotal = s.gear === 0 ? 0 : engineTorque * gearRatio * finalDrive * 0.92;
    const driveForceTotal = wheelTorqueTotal / wheelRadius;

    // Static + aerodynamic normal loads + dynamic load transfer
    const g = 9.81;
    const totalWeight = car.massKg * g + downforce;
    const fzFrontBase = totalWeight * car.frontWeightBias;
    const fzRearBase = totalWeight * (1 - car.frontWeightBias);

    // Estimate recent accelerations for load transfer
    const approxAx = (driveForceTotal - dragForce - brake * car.brakeForceMax) / car.massKg;
    const approxAy = vLong * s.yawRate;
    const dFzLong = (car.cogHeightM / car.wheelbaseM) * car.massKg * approxAx;
    const dFzLat = (car.cogHeightM / car.trackWidthM) * car.massKg * approxAy;

    const fzFL = Math.max(600, 0.5 * (fzFrontBase - dFzLong) - 0.5 * dFzLat);
    const fzFR = Math.max(600, 0.5 * (fzFrontBase - dFzLong) + 0.5 * dFzLat);
    const fzRL = Math.max(600, 0.5 * (fzRearBase + dFzLong) - 0.5 * dFzLat);
    const fzRR = Math.max(600, 0.5 * (fzRearBase + dFzLong) + 0.5 * dFzLat);

    // Split drive & brake forces per axle
    const frontSplit = car.drivetrain === 'AWD' ? (tune.awdFrontSplit ?? car.awdFrontSplit) : 0;
    const rearSplit = 1 - frontSplit;
    const brakeBias = tune.brakeBias ?? 0.6;
    const brakeDir = vLong >= 0 ? -1 : 1;
    const brakeTotal = brake * car.brakeForceMax * (this.assists.abs ? 0.94 : 1.0);

    const fDriveF = driveForceTotal * frontSplit;
    const fDriveR = driveForceTotal * rearSplit;

    // Traction control limits excessive wheelspin
    const tcsGain = this.assists.tcs || 0;
    const tcsScale = tcsGain > 0 && Math.abs(vLat) > 4.5 ? 1 - tcsGain * 0.45 : 1.0;

    // Slip angles at front and rear axles
    const lf = car.wheelbaseM * (1 - car.frontWeightBias);
    const lr = car.wheelbaseM * car.frontWeightBias;
    const vSafe = Math.max(2.2, Math.abs(vLong));
    const alphaFront = Math.atan2(vLat + s.yawRate * lf, vSafe) - s.steerAngle * Math.sign(vLong || 1);
    const alphaRear = Math.atan2(vLat - s.yawRate * lr, vSafe);

    // Pacejka lateral forces
    const camBoost = 1 + Math.abs(tune.camberDeg || -2.0) * 0.015;
    let fyFL = -pacejkaForce(alphaFront, fzFL, muEff * camBoost, compound.B, compound.C, compound.E);
    let fyFR = -pacejkaForce(alphaFront, fzFR, muEff * camBoost, compound.B, compound.C, compound.E);
    let fyRL = -pacejkaForce(alphaRear, fzRL, muEff * (handbrake ? 0.22 : 1.0), compound.B, compound.C, compound.E);
    let fyRR = -pacejkaForce(alphaRear, fzRR, muEff * (handbrake ? 0.22 : 1.0), compound.B, compound.C, compound.E);

    // Combined-slip friction ellipse clamping per wheel
    const combineWheel = (fxReq, fyReq, fz) => {
      const fMax = muEff * fz * 1.12;
      const ratio = Math.hypot(fxReq / fMax, fyReq / fMax);
      if (ratio > 1) {
        return { fx: fxReq / ratio, fy: fyReq / ratio };
      }
      return { fx: fxReq, fy: fyReq };
    };

    const fxBrakeF = brakeTotal * brakeBias * brakeDir;
    const fxBrakeR = (brakeTotal * (1 - brakeBias) + (handbrake ? 8500 : 0)) * brakeDir;

    const wFL = combineWheel(0.5 * (fDriveF * tcsScale + fxBrakeF), fyFL, fzFL);
    const wFR = combineWheel(0.5 * (fDriveF * tcsScale + fxBrakeF), fyFR, fzFR);
    const wRL = combineWheel(0.5 * (fDriveR * tcsScale + fxBrakeR), fyRL, fzRL);
    const wRR = combineWheel(0.5 * (fDriveR * tcsScale + fxBrakeR), fyRR, fzRR);

    // LSD yaw stabilization / oversteer bias
    const lsdYaw = (tune.lsdLock ?? car.lsdLock) * (fDriveR / car.massKg) * Math.sign(alphaRear) * 0.08;

    const totalFxLocal = wFL.fx + wFR.fx + wRL.fx + wRR.fx - dragForce * Math.sign(vLong || 1) - vLong * 18;
    const totalFyLocal = wFL.fy + wFR.fy + wRL.fy + wRR.fy;

    // Gentle low-speed steering stability assist for Beginner/Standard
    let assistYaw = 0;
    if (this.assists.steerAssist > 0 && speedMs > 5) {
      const desiredYaw = steerInput * (speedMs / 24) * 1.15;
      assistYaw = (desiredYaw - s.yawRate) * this.assists.steerAssist * 4.2;
    }

    const yawTorque =
      (wFL.fy + wFR.fy) * lf -
      (wRL.fy + wRR.fy) * lr +
      (wFR.fx - wFL.fx + wRR.fx - wRL.fx) * (car.trackWidthM * 0.5);
    const izz = car.massKg * 1.45;
    const yawAccel = yawTorque / izz + lsdYaw + assistYaw;

    // Integrate local -> world velocities
    const axLocal = totalFxLocal / car.massKg;
    const ayLocal = totalFyLocal / car.massKg;

    const axWorld = axLocal * fwdX + ayLocal * rightX;
    const azWorld = axLocal * fwdZ + ayLocal * rightZ;

    s.vx += axWorld * dt;
    s.vz += azWorld * dt;
    s.yawRate += yawAccel * dt;

    // Natural yaw damping & low-speed stop clamp
    s.yawRate *= Math.pow(0.84, dt * 10);
    if (speedMs < 0.4 && throttle < 0.05 && brake > 0.1) {
      s.vx *= 0.85;
      s.vz *= 0.85;
      s.yawRate = 0;
    }

    s.heading += s.yawRate * dt;
    s.x += s.vx * dt;
    s.z += s.vz * dt;
    s.wheelSpinRad += (vLong / wheelRadius) * dt;

    // World boundary clamp (-3100..3100 m = ~40 km²)
    const maxCoord = 3050;
    if (Math.abs(s.x) > maxCoord) {
      s.x = Math.sign(s.x) * maxCoord;
      s.vx *= -0.45;
    }
    if (Math.abs(s.z) > maxCoord) {
      s.z = Math.sign(s.z) * maxCoord;
      s.vz *= -0.45;
    }

    // Guardrail containment on bridges & touge mountain ridges
    if (surf.guardrail && surf.distFromCenter > surf.halfWidth + 2.2 && surf.nearestPt) {
      const nx = (surf.nearestPt.x - s.x) / Math.max(0.01, surf.distFromCenter);
      const nz = (surf.nearestPt.z - s.z) / Math.max(0.01, surf.distFromCenter);
      s.x = surf.nearestPt.x - nx * (surf.halfWidth + 2.0);
      s.z = surf.nearestPt.z - nz * (surf.halfWidth + 2.0);
      const vn = s.vx * nx + s.vz * nz;
      if (vn < 0) {
        s.vx -= 1.35 * vn * nx;
        s.vz -= 1.35 * vn * nz;
        s.vx *= 0.9;
        s.vz *= 0.9;
        if (Math.abs(vn) > 6) {
          this.lastTelemetry.collisionImpact = Math.min(1, Math.abs(vn) / 28);
          s.damageFactor = Math.min(1, s.damageFactor + Math.abs(vn) * 0.004);
        }
      }
    }

    // OBB / Sphere-box collision against traffic & rivals
    for (let i = 0; i < trafficObstacles.length; i++) {
      const obs = trafficObstacles[i];
      const dx = s.x - obs.x;
      const dz = s.z - obs.z;
      const minDist = 2.6;
      const d2 = dx * dx + dz * dz;
      if (d2 < minDist * minDist && d2 > 0.0001) {
        const d = Math.sqrt(d2);
        const nx = dx / d;
        const nz = dz / d;
        const overlap = minDist - d;
        s.x += nx * overlap * 0.7;
        s.z += nz * overlap * 0.7;
        const relVx = s.vx - (obs.vx || 0);
        const relVz = s.vz - (obs.vz || 0);
        const relVn = relVx * nx + relVz * nz;
        if (relVn < 0) {
          s.vx -= 1.3 * relVn * nx;
          s.vz -= 1.3 * relVn * nz;
          if (obs.onHit) obs.onHit(nx * relVn, nz * relVn);
          const impact = Math.min(1, Math.abs(relVn) / 25);
          this.lastTelemetry.collisionImpact = Math.max(this.lastTelemetry.collisionImpact, impact);
          s.damageFactor = Math.min(1, s.damageFactor + impact * 0.12);
        }
      }
    }

    // Follow road/terrain elevation + Jump Ramps + Airborne Gravity
    const nextSurf = getWorldSurfaceAt(s.x, s.z);
    const groundY = nextSurf.y + 0.08 + (tune.rideHeightOffset || 0);

    for (const ramp of JUMP_RAMPS) {
      if (Math.hypot(s.x - ramp.x, s.z - ramp.z) < ramp.radius && speedMs > 16 && s.vy <= 0.5 && s.y <= groundY + 0.6) {
        s.vy = Math.min(ramp.boostVy, speedMs * 0.28);
      }
    }

    if (s.y > groundY + 0.06 || s.vy > 0.1) {
      s.vy -= 9.81 * dt;
      s.y += s.vy * dt;
      if (s.y <= groundY) {
        if (s.vy < -6) {
          this.lastTelemetry.collisionImpact = Math.max(this.lastTelemetry.collisionImpact, Math.min(1, -s.vy / 22));
        }
        s.y = groundY;
        s.vy = 0;
      }
    } else {
      s.y += (groundY - s.y) * Math.min(1, dt * 20);
      s.vy = 0;
    }

    // Visual suspension squat/dive/roll
    const stiff = tune.suspensionStiffness || 1.0;
    const targetPitch = Math.max(-0.08, Math.min(0.08, (-axLocal * 0.0032) / stiff));
    const targetRoll = Math.max(-0.10, Math.min(0.10, (ayLocal * 0.0042) / stiff));
    s.pitchRad += (targetPitch - s.pitchRad) * Math.min(1, dt * 12);
    s.rollRad += (targetRoll - s.rollRad) * Math.min(1, dt * 12);

    const driftRad = speedMs > 3 ? Math.atan2(vLat, Math.abs(vLong) + 0.5) : 0;
    const driftDeg = (driftRad * 180) / Math.PI;

    this.lastTelemetry = {
      speedKmh,
      speedMs,
      vLong,
      vLat,
      rpm: s.rpm,
      gear: s.gear,
      boostBar: s.boostBar,
      nitrousTank: s.nitrousTank,
      nitrousActive: s.nitrousActive,
      driftAngleDeg: driftDeg,
      slipRatio: Math.min(1, Math.abs(driftDeg) / 42),
      hydroplaning: isHydroplaning,
      inTunnel: nextSurf.inTunnel,
      district: nextSurf.district,
      damageFactor: s.damageFactor,
      wheelForces: [
        { fx: wFL.fx, fy: wFL.fy, fz: fzFL, slipDeg: (alphaFront * 180) / Math.PI },
        { fx: wFR.fx, fy: wFR.fy, fz: fzFR, slipDeg: (alphaFront * 180) / Math.PI },
        { fx: wRL.fx, fy: wRL.fy, fz: fzRL, slipDeg: (alphaRear * 180) / Math.PI },
        { fx: wRR.fx, fy: wRR.fy, fz: fzRR, slipDeg: (alphaRear * 180) / Math.PI }
      ],
      collisionImpact: this.lastTelemetry.collisionImpact,
      backfireFlash: this.lastTelemetry.backfireFlash,
      shiftKick: this.lastTelemetry.shiftKick
    };
  }
}
