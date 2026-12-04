/**
 * NEON-REDLINE — Asphalt-Tuned Arcade Hypercar Dynamics, 4-Tier Nitro (Yellow /
 * Blue Perfect / Red Double / Purple Shockwave), 360° Spins, Barrel Rolls,
 * Nitro Bottle Pickups, Pacejka Grip & 40 km² 4-District World Network (ES2024 JS).
 */

export const HERO_CARS = [
  {
    id: 'raiden-gtx',
    name: 'Raiden GT-X',
    carClass: 'A',
    rank: 3620,
    tagline: 'A-Class AWD Twin-Turbo Street Legend',
    drivetrain: 'AWD',
    awdFrontSplit: 0.36,
    engineType: 'V6_TT',
    cylinders: 6,
    massKg: 1380,
    wheelbaseM: 2.72,
    trackWidthM: 1.66,
    cogHeightM: 0.44,
    frontWeightBias: 0.52,
    redlineRpm: 8400,
    idleRpm: 1050,
    peakTorqueNm: 820,
    peakTorqueRpm: 5200,
    turboMaxBar: 1.65,
    turboSpoolTau: 0.16,
    gearRatios: [3.35, 2.22, 1.62, 1.24, 0.98, 0.78],
    finalDrive: 3.62,
    dragCoeff: 0.25,
    frontalArea: 2.08,
    downforceCoeff: 0.75,
    brakeForceMax: 19500,
    lsdPreload: 95,
    lsdLock: 0.62,
    nitroEfficiency: 1.05,
    defaultPrimary: '#FF2A85',
    defaultSecondary: '#00F0FF',
    defaultUnderglow: '#00F0FF',
    lengthM: 4.58,
    widthM: 1.94,
    heightM: 1.28,
    price: 0,
    unlocked: true
  },
  {
    id: 'valkyrie-v10',
    name: 'Valkyrie V10',
    carClass: 'S',
    rank: 4280,
    tagline: 'S-Class 420 km/h Shockwave Hypercar',
    drivetrain: 'AWD',
    awdFrontSplit: 0.28,
    engineType: 'V10_NA',
    cylinders: 10,
    massKg: 1290,
    wheelbaseM: 2.68,
    trackWidthM: 1.72,
    cogHeightM: 0.38,
    frontWeightBias: 0.45,
    redlineRpm: 9400,
    idleRpm: 1120,
    peakTorqueNm: 910,
    peakTorqueRpm: 6800,
    turboMaxBar: 0.95,
    turboSpoolTau: 0.14,
    gearRatios: [3.12, 2.18, 1.61, 1.24, 0.97, 0.75],
    finalDrive: 3.38,
    dragCoeff: 0.23,
    frontalArea: 1.96,
    downforceCoeff: 1.28,
    brakeForceMax: 22500,
    lsdPreload: 105,
    lsdLock: 0.66,
    nitroEfficiency: 1.15,
    defaultPrimary: '#00F0FF',
    defaultSecondary: '#9333EA',
    defaultUnderglow: '#00F0FF',
    lengthM: 4.64,
    widthM: 2.04,
    heightM: 1.14,
    price: 120000,
    unlocked: true
  },
  {
    id: 'stallion-mk7',
    name: 'Stallion Mk7',
    carClass: 'B',
    rank: 3080,
    tagline: 'B-Class Knockdown V8 Muscle Bruiser',
    drivetrain: 'RWD',
    awdFrontSplit: 0.0,
    engineType: 'V8_SC',
    cylinders: 8,
    massKg: 1580,
    wheelbaseM: 2.78,
    trackWidthM: 1.68,
    cogHeightM: 0.48,
    frontWeightBias: 0.55,
    redlineRpm: 7200,
    idleRpm: 840,
    peakTorqueNm: 980,
    peakTorqueRpm: 4100,
    turboMaxBar: 1.15,
    turboSpoolTau: 0.12,
    gearRatios: [3.18, 2.08, 1.48, 1.15, 0.91, 0.69],
    finalDrive: 3.45,
    dragCoeff: 0.29,
    frontalArea: 2.26,
    downforceCoeff: 0.52,
    brakeForceMax: 19200,
    lsdPreload: 115,
    lsdLock: 0.72,
    nitroEfficiency: 1.0,
    defaultPrimary: '#1E293B',
    defaultSecondary: '#FF5500',
    defaultUnderglow: '#FF3B30',
    lengthM: 4.78,
    widthM: 1.98,
    heightM: 1.34,
    price: 55000,
    unlocked: true
  },
  {
    id: 'kitsune-rx',
    name: 'Kitsune RX',
    carClass: 'C',
    rank: 2540,
    tagline: 'C-Class Rotary Drift & 360° Assassin',
    drivetrain: 'RWD',
    awdFrontSplit: 0.0,
    engineType: 'ROTARY',
    cylinders: 4,
    massKg: 1160,
    wheelbaseM: 2.48,
    trackWidthM: 1.60,
    cogHeightM: 0.42,
    frontWeightBias: 0.50,
    redlineRpm: 9600,
    idleRpm: 1200,
    peakTorqueNm: 540,
    peakTorqueRpm: 7100,
    turboMaxBar: 1.45,
    turboSpoolTau: 0.16,
    gearRatios: [3.42, 2.12, 1.48, 1.12, 0.88, 0.72],
    finalDrive: 3.92,
    dragCoeff: 0.27,
    frontalArea: 1.94,
    downforceCoeff: 0.58,
    brakeForceMax: 16800,
    lsdPreload: 120,
    lsdLock: 0.76,
    nitroEfficiency: 1.12,
    defaultPrimary: '#F59E0B',
    defaultSecondary: '#FF2A85',
    defaultUnderglow: '#F59E0B',
    lengthM: 4.32,
    widthM: 1.86,
    heightM: 1.22,
    price: 42000,
    unlocked: true
  },
  {
    id: 'hachi-touge',
    name: 'Hachi Touge GT',
    carClass: 'D',
    rank: 1980,
    tagline: 'D-Class Featherweight Nitro Flyer',
    drivetrain: 'RWD',
    awdFrontSplit: 0.0,
    engineType: 'I4_TOUGE',
    cylinders: 4,
    massKg: 940,
    wheelbaseM: 2.40,
    trackWidthM: 1.52,
    cogHeightM: 0.43,
    frontWeightBias: 0.52,
    redlineRpm: 8800,
    idleRpm: 1020,
    peakTorqueNm: 390,
    peakTorqueRpm: 6500,
    turboMaxBar: 0.85,
    turboSpoolTau: 0.14,
    gearRatios: [3.52, 2.24, 1.58, 1.20, 0.96, 0.78],
    finalDrive: 4.10,
    dragCoeff: 0.29,
    frontalArea: 1.84,
    downforceCoeff: 0.54,
    brakeForceMax: 14800,
    lsdPreload: 95,
    lsdLock: 0.70,
    nitroEfficiency: 1.18,
    defaultPrimary: '#F8FAFC',
    defaultSecondary: '#111827',
    defaultUnderglow: '#FF2A85',
    lengthM: 4.12,
    widthM: 1.74,
    heightM: 1.32,
    price: 24000,
    unlocked: true
  }
];

export const NITRO_MODES = {
  off: { id: 'off', label: 'OFF', torqueMult: 1.0, topSpeedBonusMs: 0, drainPerSec: 0, color: '#64748B' },
  yellow: { id: 'yellow', label: 'NITRO', torqueMult: 1.28, topSpeedBonusMs: 7.5, drainPerSec: 11.5, color: '#FACC15' },
  blue: { id: 'blue', label: 'PERFECT NITRO', torqueMult: 1.44, topSpeedBonusMs: 11.5, drainPerSec: 8.2, color: '#00F0FF' },
  red: { id: 'red', label: 'DOUBLE NITRO', torqueMult: 1.52, topSpeedBonusMs: 13.5, drainPerSec: 17.5, color: '#FF5500' },
  shockwave: { id: 'shockwave', label: 'SHOCKWAVE', torqueMult: 1.82, topSpeedBonusMs: 22.0, drainPerSec: 26.0, color: '#E879F9' }
};

export const TIRE_COMPOUNDS = {
  street: { name: 'Street', muDry: 1.18, wetPenalty: 0.16, B: 11.2, C: 1.42, E: 0.35, grooveDepth: 1.0 },
  sport: { name: 'Sport', muDry: 1.38, wetPenalty: 0.20, B: 12.8, C: 1.46, E: 0.42, grooveDepth: 0.85 },
  drift: { name: 'Drift', muDry: 1.12, wetPenalty: 0.18, B: 9.2, C: 1.32, E: 0.18, grooveDepth: 0.78 },
  rain: { name: 'Rain', muDry: 1.16, wetPenalty: 0.06, B: 10.8, C: 1.38, E: 0.32, grooveDepth: 1.35 }
};

export const TUNE_PRESETS = {
  grip: {
    name: 'Asphalt Pro',
    tireCompound: 'sport',
    tirePressurePsi: 31,
    finalDriveScale: 1.0,
    boostScale: 1.12,
    lsdLock: 0.64,
    awdFrontSplit: 0.35,
    suspensionStiffness: 1.16,
    rideHeightOffset: -0.02,
    camberDeg: -2.2,
    wingAngle: 0.72,
    brakeBias: 0.60
  },
  drift: {
    name: 'Drift Charge',
    tireCompound: 'drift',
    tirePressurePsi: 36,
    finalDriveScale: 1.06,
    boostScale: 1.15,
    lsdLock: 0.88,
    awdFrontSplit: 0.14,
    suspensionStiffness: 1.05,
    rideHeightOffset: -0.015,
    camberDeg: -3.2,
    wingAngle: 0.42,
    brakeBias: 0.64
  },
  drag: {
    name: 'Shockwave Top-Speed',
    tireCompound: 'sport',
    tirePressurePsi: 24,
    finalDriveScale: 0.88,
    boostScale: 1.26,
    lsdLock: 0.92,
    awdFrontSplit: 0.40,
    suspensionStiffness: 0.90,
    rideHeightOffset: -0.01,
    camberDeg: -0.5,
    wingAngle: 0.18,
    brakeBias: 0.58
  },
  touge: {
    name: 'Barrel Roll Spec',
    tireCompound: 'sport',
    tirePressurePsi: 30,
    finalDriveScale: 1.08,
    boostScale: 1.10,
    lsdLock: 0.72,
    awdFrontSplit: 0.30,
    suspensionStiffness: 1.12,
    rideHeightOffset: -0.01,
    camberDeg: -2.6,
    wingAngle: 0.65,
    brakeBias: 0.62
  },
  rain: {
    name: 'Midnight Rain',
    tireCompound: 'rain',
    tirePressurePsi: 33,
    finalDriveScale: 1.02,
    boostScale: 1.02,
    lsdLock: 0.48,
    awdFrontSplit: 0.44,
    suspensionStiffness: 0.92,
    rideHeightOffset: 0.01,
    camberDeg: -1.4,
    wingAngle: 0.82,
    brakeBias: 0.56
  }
};

export const ASSIST_PRESETS = {
  beginner: {
    id: 'beginner',
    label: 'TouchDrive',
    transmission: 'auto',
    abs: true,
    tcs: 0.85,
    steerAssist: 0.85,
    touchDrive: true,
    autoAccel: true,
    brakingLine: true
  },
  standard: {
    id: 'standard',
    label: 'Asphalt Arcade',
    transmission: 'auto',
    abs: true,
    tcs: 0.55,
    steerAssist: 0.52,
    touchDrive: false,
    autoAccel: false,
    brakingLine: false
  },
  pro: {
    id: 'pro',
    label: 'Pro Sim',
    transmission: 'manual',
    abs: false,
    tcs: 0.12,
    steerAssist: 0.15,
    touchDrive: false,
    autoAccel: false,
    brakingLine: false
  }
};

export const WEATHER_PROFILES = {
  midnight_clear: {
    id: 'midnight_clear',
    label: 'Midnight Neon',
    wetness: 0.44,
    fogDensity: 0.0012,
    rainIntensity: 0.0,
    skyTop: [0.02, 0.03, 0.09],
    skyHorizon: [0.11, 0.06, 0.20],
    fogColor: [0.05, 0.05, 0.12]
  },
  neon_rain: {
    id: 'neon_rain',
    label: 'Neon Storm',
    wetness: 0.94,
    fogDensity: 0.0022,
    rainIntensity: 1.0,
    skyTop: [0.015, 0.025, 0.07],
    skyHorizon: [0.12, 0.05, 0.18],
    fogColor: [0.04, 0.04, 0.10]
  },
  coastal_fog: {
    id: 'coastal_fog',
    label: 'Coastal Mist',
    wetness: 0.62,
    fogDensity: 0.0044,
    rainIntensity: 0.18,
    skyTop: [0.04, 0.07, 0.13],
    skyHorizon: [0.12, 0.16, 0.24],
    fogColor: [0.09, 0.12, 0.18]
  },
  blue_hour: {
    id: 'blue_hour',
    label: 'Sunset Horizon',
    wetness: 0.42,
    fogDensity: 0.0015,
    rainIntensity: 0.0,
    skyTop: [0.08, 0.14, 0.32],
    skyHorizon: [0.34, 0.18, 0.36],
    fogColor: [0.16, 0.14, 0.26]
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
    description: 'Barrel-roll ramps, twin neon tunnels, Bay Bridge & Nitro bottle straightaways.'
  },
  {
    id: 'downtown',
    name: 'Kuro Downtown Grid',
    color: '#FF2A85',
    center: [240, -520],
    description: 'High-contrast neon skyscrapers, steam vents, alley shortcuts & spiral garage ramps.'
  },
  {
    id: 'touge',
    name: 'Crimson Ridge Touge Pass',
    color: '#F59E0B',
    center: [-1650, -900],
    description: '40+ drift hairpins, cherry blossom canopies & cliffside jump ramps.'
  },
  {
    id: 'harbor',
    name: 'Harbor Docks & Airfield',
    color: '#10B981',
    center: [-1100, 1450],
    description: '1.2 km Shockwave drag runway, container drift yard & mega launch ramps.'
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
  const expresswayCtrl = [
    { x: 0, y: 0.1, z: 320, width: 26, district: 'expressway', guardrail: true },
    { x: 0, y: 0.1, z: 0, width: 26, district: 'expressway', guardrail: true },
    { x: 0, y: 0.1, z: -480, width: 26, district: 'expressway', guardrail: true },
    { x: -20, y: 0.4, z: -960, width: 24, district: 'expressway', tunnel: true, guardrail: true },
    { x: 220, y: 4.5, z: -1420, width: 24, district: 'expressway', bridge: true, guardrail: true },
    { x: 960, y: 12.0, z: -1380, width: 24, district: 'expressway', bridge: true, guardrail: true },
    { x: 1460, y: 14.0, z: -720, width: 24, district: 'expressway', bridge: true, guardrail: true },
    { x: 1520, y: 11.0, z: 120, width: 24, district: 'expressway', bridge: true, guardrail: true },
    { x: 1320, y: 4.0, z: 920, width: 24, district: 'expressway', tunnel: true, guardrail: true },
    { x: 760, y: 0.5, z: 1380, width: 24, district: 'expressway', guardrail: true },
    { x: 140, y: 0.1, z: 1120, width: 26, district: 'expressway', guardrail: true },
    { x: 0, y: 0.1, z: 680, width: 26, district: 'expressway', guardrail: true }
  ];

  const tougeCtrl = [
    { x: -340, y: 0.2, z: -920, width: 15, district: 'touge', guardrail: true },
    { x: -780, y: 8.0, z: -980, width: 14, district: 'touge', guardrail: true }
  ];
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
      width: 13.5,
      district: 'touge',
      tunnel: i === 9 || i === 10,
      guardrail: true
    });
  }
  tougeCtrl.push(
    { x: -2100, y: 38.0, z: -1550, width: 14, district: 'touge', guardrail: true },
    { x: -2250, y: 20.0, z: -650, width: 14, district: 'touge', guardrail: true },
    { x: -1950, y: 6.0, z: 220, width: 15, district: 'touge', guardrail: true },
    { x: -1350, y: 0.4, z: 480, width: 16, district: 'harbor', guardrail: true },
    { x: -780, y: 0.2, z: -220, width: 16, district: 'downtown', guardrail: false }
  );

  const harborCtrl = [
    { x: -180, y: 0.1, z: 680, width: 22, district: 'harbor', surface: 'tarmac' },
    { x: -450, y: 0.1, z: 1150, width: 28, district: 'harbor', surface: 'tarmac' },
    { x: -1050, y: 0.1, z: 1150, width: 28, district: 'harbor', surface: 'tarmac' },
    { x: -1720, y: 0.1, z: 1150, width: 28, district: 'harbor', surface: 'tarmac' },
    { x: -2050, y: 0.1, z: 1550, width: 22, district: 'harbor', surface: 'tarmac', guardrail: true },
    { x: -1760, y: 0.1, z: 2120, width: 22, district: 'harbor', surface: 'tarmac', guardrail: true },
    { x: -1050, y: 0.1, z: 2200, width: 24, district: 'harbor', surface: 'tarmac', guardrail: true },
    { x: -580, y: 0.1, z: 1760, width: 22, district: 'harbor', surface: 'tarmac', guardrail: true },
    { x: -340, y: 0.1, z: 1280, width: 22, district: 'harbor', surface: 'tarmac' }
  ];

  const downtownCtrl = [
    { x: 40, y: 0.1, z: -280, width: 20, district: 'downtown' },
    { x: 460, y: 0.1, z: -280, width: 20, district: 'downtown' },
    { x: 760, y: 0.1, z: -560, width: 20, district: 'downtown' },
    { x: 460, y: 0.1, z: -860, width: 20, district: 'downtown' },
    { x: 220, y: 4.2, z: -540, width: 18, district: 'downtown', bridge: true },
    { x: -280, y: 0.1, z: -560, width: 20, district: 'downtown' }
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
  { id: 'cam-exp-north', name: 'Bay Straight Trap', x: 0, z: -480, targetKmh: 260, district: 'expressway' },
  { id: 'cam-bay-bridge', name: 'Bay Bridge Apex', x: 1460, z: -720, targetKmh: 300, district: 'expressway' },
  { id: 'cam-harbor-drag', name: 'Airfield 1km Trap', x: -1580, z: 1150, targetKmh: 330, district: 'harbor' },
  { id: 'cam-downtown', name: 'Kuro Neon Strip', x: 460, z: -280, targetKmh: 220, district: 'downtown' }
];

// Asphalt Barrel-Roll (curved) & Flat-Jump Launch Ramps along major tracks
export const JUMP_RAMPS = [
  { id: 'ramp-exp-barrel-1', kind: 'barrel', dirSign: 1, x: -4.8, z: -155, radius: 7.2, boostVy: 13.8, forwardBoost: 9.0, heading: 0, district: 'expressway' },
  { id: 'ramp-exp-flat-1', kind: 'flat', dirSign: 0, x: 4.8, z: -365, radius: 7.5, boostVy: 12.6, forwardBoost: 11.0, heading: 0, district: 'expressway' },
  { id: 'ramp-exp-barrel-2', kind: 'barrel', dirSign: -1, x: -6.0, z: -690, radius: 7.5, boostVy: 14.5, forwardBoost: 10.0, heading: 0, district: 'expressway' },
  { id: 'ramp-bridge-barrel', kind: 'barrel', dirSign: 1, x: 960, z: -1380, radius: 8.0, boostVy: 14.8, forwardBoost: 11.5, heading: Math.PI * 0.5, district: 'expressway' },
  { id: 'ramp-downtown-1', kind: 'barrel', dirSign: 1, x: 260, z: -280, radius: 7.5, boostVy: 13.0, forwardBoost: 8.5, heading: Math.PI * 0.5, district: 'downtown' },
  { id: 'ramp-downtown-2', kind: 'flat', dirSign: 0, x: 460, z: -610, radius: 7.5, boostVy: 12.5, forwardBoost: 9.5, heading: 0, district: 'downtown' },
  { id: 'ramp-harbor-1', kind: 'barrel', dirSign: -1, x: -1150, z: 1650, radius: 9.0, boostVy: 15.2, forwardBoost: 12.0, heading: Math.PI * 0.5, district: 'harbor' },
  { id: 'ramp-harbor-drag', kind: 'flat', dirSign: 0, x: -1320, z: 1150, radius: 8.2, boostVy: 14.0, forwardBoost: 12.5, heading: -Math.PI * 0.5, district: 'harbor' }
];

// Asphalt Spinning Nitro Bottles scattered along roads (Yellow +28% | Blue +55%)
function generateNitroBottles() {
  const bottles = [];
  // Immediate Expressway intro bottles right ahead of spawn!
  const intro = [
    { x: 0, z: -55, type: 'yellow' },
    { x: -4.2, z: -115, type: 'blue' },
    { x: 4.5, z: -245, type: 'yellow' },
    { x: 0, z: -430, type: 'blue' },
    { x: -5.0, z: -580, type: 'yellow' },
    { x: 4.2, z: -820, type: 'blue' }
  ];
  intro.forEach((b, idx) => {
    const surf = getWorldSurfaceAt(b.x, b.z);
    bottles.push({
      id: `nb-intro-${idx}`,
      x: b.x,
      y: surf.y + 1.05,
      z: b.z,
      type: b.type,
      amount: b.type === 'blue' ? 55 : 28,
      respawnTimer: 0
    });
  });

  // Procedural bottles across all 4 loops
  for (const road of WORLD_ROAD_NETWORK.allRoads) {
    const pts = road.pts;
    const stride = road.id === 'expressway' ? 14 : 18;
    for (let i = 10; i < pts.length; i += stride) {
      const p = pts[i];
      const side = (i % (stride * 2) === 10 ? 1 : -1) * 3.8;
      const nx = -p.tz;
      const nz = p.tx;
      const isBlue = i % 3 === 0;
      bottles.push({
        id: `nb-${road.id}-${i}`,
        x: p.x + nx * side,
        y: p.y + 1.05,
        z: p.z + nz * side,
        type: isBlue ? 'blue' : 'yellow',
        amount: isBlue ? 55 : 28,
        respawnTimer: 0
      });
    }
  }
  return bottles;
}

export function getWorldSurfaceAt(x, z) {
  let bestDist2 = Infinity;
  let bestPt = null;
  let bestRoadId = 'expressway';

  for (const road of WORLD_ROAD_NETWORK.allRoads) {
    const pts = road.pts;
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
  const halfW = (bestPt?.width || 22) * 0.5;
  const onRoad = dist <= halfW;
  const onShoulder = dist <= halfW + 5.0;

  const inAirfieldPad = x > -1950 && x < -480 && z > 1020 && z < 2180;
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
      const blend = Math.max(0, 1 - (dist - halfW - 5.0) / 48);
      y = bestPt.y * blend;
      surfaceType = 'gravel';
    }
  }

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

export const NITRO_BOTTLES = generateNitroBottles();

// ============================================================================
// PACEJKA + ASPHALT NITRO/DRIFT/STUNT COMPUTATIONS
// ============================================================================

export function pacejkaForce(slip, fz, mu, B, C, E) {
  const peak = mu * fz;
  const bx = B * slip;
  const inner = bx - E * (bx - Math.atan(bx));
  return peak * Math.sin(C * Math.atan(inner));
}

export function computeEngineTorqueNm(car, rpm, throttle, boostBar, nitroMode = 'off', boostScale = 1.0) {
  const norm = Math.max(0, Math.min(1.15, (rpm - car.idleRpm) / (car.redlineRpm - car.idleRpm)));
  let curve = 0.68;
  if (car.engineType === 'ROTARY') {
    curve = 0.56 + 0.44 * Math.pow(Math.sin(Math.min(1, norm) * Math.PI * 0.58), 1.05);
  } else if (car.engineType === 'V8_SC') {
    curve = 0.84 + 0.18 * Math.sin(Math.min(1, norm) * Math.PI * 0.85);
  } else if (car.engineType === 'V10_NA') {
    curve = 0.68 + 0.34 * Math.sin(Math.min(1, norm) * Math.PI * 0.72);
  } else {
    curve = 0.72 + 0.28 * Math.sin(Math.min(1, norm) * Math.PI * 0.76);
  }

  let limiter = 1.0;
  if (rpm > car.redlineRpm - 140) {
    limiter = Math.max(0.22, 1.0 - (rpm - (car.redlineRpm - 140)) / 240);
  }

  const boostMult = 1.0 + Math.max(0, boostBar) * 0.28 * boostScale;
  const modeSpec = NITRO_MODES[nitroMode] || NITRO_MODES.off;
  const baseTorque = car.peakTorqueNm * curve * limiter * boostMult * modeSpec.torqueMult;
  if (throttle < 0.04) {
    return -car.peakTorqueNm * 0.09 * (0.3 + norm * 0.7);
  }
  return baseTorque * throttle;
}

export function computeDynoCurve(car, tune) {
  const points = [];
  const boostScale = tune?.boostScale ?? 1.0;
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const rpm = Math.round(car.idleRpm + ((car.redlineRpm - car.idleRpm) * i) / steps);
    const boostAtRpm = car.turboMaxBar * Math.min(1, Math.max(0, (rpm - 1600) / 2800));
    const torqueNm = computeEngineTorqueNm(car, rpm, 1.0, boostAtRpm, 'off', boostScale);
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
  const tractionFactor = car.drivetrain === 'AWD' ? 1.22 : 1.02;
  const gearFactor = 1 / Math.max(0.75, tune.finalDriveScale || 1.0);

  const zeroTo100 = Math.max(
    1.75,
    Math.min(6.2, (390 / Math.max(140, powerToWeight * tractionFactor * compound.muDry)) * (0.94 + 0.06 * gearFactor))
  );
  const topSpeedKmh = Math.round(
    Math.min(
      435,
      Math.pow((peakHp * 745.7) / (0.5 * 1.225 * car.dragCoeff * car.frontalArea), 1 / 3) *
        3.6 *
        (0.98 + 0.07 * gearFactor) *
        (1 - (tune.wingAngle || 0.5) * 0.03)
    )
  );
  const lateralG = Number((compound.muDry * (1 + (tune.wingAngle || 0.5) * 0.14) * 1.08).toFixed(2));
  return {
    peakHp,
    zeroTo100: Number(zeroTo100.toFixed(2)),
    topSpeedKmh,
    lateralG
  };
}

// ============================================================================
// MAIN VEHICLE DYNAMICS STATE & 120 HZ ASPHALT ARCADE-SIMULATOR
// ============================================================================

export class CarDynamicsSimulator {
  constructor() {
    this.car = HERO_CARS[0];
    this.tune = { ...TUNE_PRESETS.grip, tireCompound: 'sport', boostScale: 1.12 };
    this.assists = { ...ASSIST_PRESETS.standard };
    this.weather = { ...WEATHER_PROFILES.midnight_clear };

    this.state = this.createInitialState(0, 0.1, 0, 0);
    this.nitroBottles = NITRO_BOTTLES;
    this.accumulator = 0;
    this.fixedDt = 1 / 120;

    // 4-Tier Asphalt Nitro Input Edge State
    this.prevNitroPressed = false;
    this.lastNitroTapAt = -999;
    this.prevBrakeTapAt = -999;
    this.prevBrakePressed = false;
    this.simTime = 0;

    // Rewind ring buffer (10s @ 20 Hz)
    this.rewindBuffer = [];
    this.rewindSampleAccum = 0;
    this.isRewinding = false;

    this.stuntEvents = [];

    this.lastTelemetry = {
      speedKmh: 0,
      speedMs: 0,
      rpm: this.car.idleRpm,
      gear: 1,
      boostBar: 0,
      nitrousTank: 85,
      nitroMode: 'off',
      nitrousActive: false,
      shockwavePulse: 0,
      perfectWindow: false,
      isDrifting: false,
      isAirborne: false,
      airtimeSec: 0,
      barrelRollCount: 0,
      spin360Active: false,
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
      heading,
      yawRate: 0,
      pitchRad: 0,
      rollRad: 0,
      visualSpinYaw: 0,
      visualBarrelRoll: 0,
      spin360Timer: 0,
      spin360Dir: 1,
      airtimeSec: 0,
      airBarrelRate: 0,
      barrelRollCount: 0,
      isAirborne: false,
      isDrifting: false,
      steerAngle: 0,
      rpm: this.car.idleRpm,
      gear: 1,
      shiftTimer: 0,
      boostBar: 0,
      nitrousTank: 85,
      nitroMode: 'off', // 'off' | 'yellow' | 'blue' | 'red' | 'shockwave'
      nitrousActive: false,
      shockwavePulse: 0,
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

  pushStuntEvent(type, label, nitroGain = 0, cash = 0) {
    this.stuntEvents.push({ type, label, nitroGain, cash, time: this.simTime });
  }

  consumeStuntEvents() {
    if (!this.stuntEvents.length) return [];
    const copy = this.stuntEvents;
    this.stuntEvents = [];
    return copy;
  }

  trigger360Spin(steerDir = 0) {
    const s = this.state;
    if (s.spin360Timer > 0.05) return false;
    const speedMs = Math.hypot(s.vx, s.vz);
    if (speedMs < 9) return false;
    s.spin360Timer = 0.62;
    s.spin360Dir = steerDir !== 0 ? Math.sign(steerDir) : 1;
    s.nitrousTank = Math.min(100, s.nitrousTank + 24);
    this.pushStuntEvent('spin360', '🌀 360° SPIN!', 24, 300);
    return true;
  }

  triggerShockwaveOrNitroTap() {
    const s = this.state;
    const now = this.simTime;
    const isDoubleTap = now - this.lastNitroTapAt < 0.36;
    this.lastNitroTapAt = now;

    if (s.nitrousTank <= 2) {
      s.nitroMode = 'off';
      s.nitrousActive = false;
      return;
    }

    // 100% Full Tank + Double-Tap (or Shockwave Ready tap while Yellow active near full) -> SHOCKWAVE!
    if ((s.nitrousTank >= 98 && (isDoubleTap || s.nitroMode === 'yellow')) || (s.nitrousTank >= 99.5 && s.nitroMode === 'off' && isDoubleTap)) {
      s.nitroMode = 'shockwave';
      s.nitrousActive = true;
      s.shockwavePulse = 1.0;
      const fwdX = Math.sin(s.heading);
      const fwdZ = -Math.cos(s.heading);
      s.vx += fwdX * 14.5;
      s.vz += fwdZ * 14.5;
      this.pushStuntEvent('shockwave', '⚡ SHOCKWAVE OVERDRIVE!', 0, 400);
      return;
    }

    if (s.nitroMode === 'off') {
      s.nitroMode = 'yellow';
      s.nitrousActive = true;
      return;
    }

    if (s.nitroMode === 'yellow') {
      // Blue Perfect Nitro Sweet-Spot Window: 36% .. 66%
      if (s.nitrousTank >= 36 && s.nitrousTank <= 66) {
        s.nitroMode = 'blue';
        s.nitrousActive = true;
        this.pushStuntEvent('perfect_nitro', '💎 PERFECT NITRO!', 0, 200);
      } else {
        s.nitroMode = 'red';
        s.nitrousActive = true;
        this.pushStuntEvent('double_nitro', '🔥 DOUBLE NITRO!', 0, 100);
      }
      return;
    }

    // Tapping again while in Blue/Red/Shockwave upgrades to Red if not Shockwave
    if (s.nitroMode === 'blue' && isDoubleTap) {
      s.nitroMode = 'red';
    }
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
      fresh.vx = prev.vx * 0.6;
      fresh.vz = prev.vz * 0.6;
      fresh.nitrousTank = Math.max(60, prev.nitrousTank);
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
    this.state.nitrousTank = 90;
    this.state.nitroMode = 'off';
    this.state.nitrousActive = false;
    this.state.spin360Timer = 0;
    this.state.visualSpinYaw = 0;
    this.state.visualBarrelRoll = 0;
    this.rewindBuffer = [];
  }

  shiftUp() {
    if (this.state.gear < this.car.gearRatios.length) {
      this.state.gear = this.state.gear <= 0 ? 1 : this.state.gear + 1;
      this.state.shiftTimer = 0.08;
      this.lastTelemetry.shiftKick = 1.0;
    }
  }

  shiftDown() {
    if (this.state.gear > -1) {
      this.state.gear -= 1;
      this.state.shiftTimer = 0.08;
      this.lastTelemetry.shiftKick = 0.7;
    }
  }

  step(dt, inputs, trafficObstacles = []) {
    const clampedDt = Math.min(Math.max(dt, 0.001), 0.05);
    this.simTime += clampedDt;
    this.lastTelemetry.collisionImpact *= 0.82;
    this.lastTelemetry.backfireFlash *= 0.78;
    this.lastTelemetry.shiftKick *= 0.75;
    this.state.shockwavePulse = Math.max(0, this.state.shockwavePulse - clampedDt * 1.45);

    // Handle edge-triggered Nitro & 360 Spin inputs
    const nitroPressed = Boolean(inputs.nitrous);
    if (nitroPressed && !this.prevNitroPressed) {
      this.triggerShockwaveOrNitroTap();
    } else if (!nitroPressed && this.prevNitroPressed && this.state.nitroMode === 'yellow' && this.state.nitrousTank < 98) {
      // Allow holding or releasing smoothly; keep active if double-tapped into blue/red/shockwave, or stop yellow when released
      if (this.simTime - this.lastNitroTapAt > 0.28) {
        this.state.nitroMode = 'off';
        this.state.nitrousActive = false;
      }
    }
    this.prevNitroPressed = nitroPressed;

    // Explicit 360 spin button/key OR rapid double-tap of brake/handbrake
    const brakePressed = Boolean(inputs.handbrake || (inputs.brake || 0) > 0.5);
    if (inputs.spin360) {
      this.trigger360Spin(inputs.steer || 0);
    } else if (brakePressed && !this.prevBrakePressed) {
      if (this.simTime - this.prevBrakeTapAt < 0.30) {
        this.trigger360Spin(inputs.steer || 0);
      }
      this.prevBrakeTapAt = this.simTime;
    }
    this.prevBrakePressed = brakePressed;

    // Update Nitro Bottle respawn timers & pickups
    for (let i = 0; i < this.nitroBottles.length; i++) {
      const b = this.nitroBottles[i];
      if (b.respawnTimer > 0) {
        b.respawnTimer = Math.max(0, b.respawnTimer - clampedDt);
      } else {
        const d2 = (this.state.x - b.x) ** 2 + (this.state.z - b.z) ** 2;
        if (d2 < 3.6 * 3.6 && Math.abs(this.state.y + 0.8 - b.y) < 3.2) {
          b.respawnTimer = 18.0;
          this.state.nitrousTank = Math.min(100, this.state.nitrousTank + b.amount);
          this.pushStuntEvent(
            'nitro_bottle',
            b.type === 'blue' ? '🔵 BLUE NITRO +55%' : '🟡 NITRO BOTTLE +28%',
            b.amount,
            100
          );
        }
      }
    }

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
        nitroMode: this.state.nitroMode,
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

    const fwdX = Math.sin(s.heading);
    const fwdZ = -Math.cos(s.heading);
    const rightX = Math.cos(s.heading);
    const rightZ = Math.sin(s.heading);

    const vLong = s.vx * fwdX + s.vz * fwdZ;
    const vLat = s.vx * rightX + s.vz * rightZ;
    const speedMs = Math.hypot(vLong, vLat);
    const speedKmh = speedMs * 3.6;

    // TouchDrive / Road-Keep Gentle Assist when enabled
    const surf = getWorldSurfaceAt(s.x, s.z);
    let rawSteer = Math.max(-1, Math.min(1, inputs.steer || 0));
    if (this.assists.touchDrive && surf.nearestPt) {
      const roadHeading = Math.atan2(surf.tangentX, -surf.tangentZ);
      let hErr = roadHeading - s.heading;
      while (hErr > Math.PI) hErr -= Math.PI * 2;
      while (hErr < -Math.PI) hErr += Math.PI * 2;
      const laneTarget = rawSteer * Math.max(3, surf.halfWidth * 0.55);
      const nx = -surf.tangentZ;
      const nz = surf.tangentX;
      const latOffset = (s.x - surf.nearestPt.x) * nx + (s.z - surf.nearestPt.z) * nz;
      const laneSteer = Math.max(-0.85, Math.min(0.85, hErr * 1.45 + (laneTarget - latOffset) * 0.08));
      rawSteer = Math.abs(rawSteer) > 0.15 ? rawSteer * 0.55 + laneSteer * 0.45 : laneSteer;
    }

    const maxSteer = 0.62 / (1 + speedMs * 0.012);
    const targetSteer = rawSteer * maxSteer;
    s.steerAngle += (targetSteer - s.steerAngle) * Math.min(1, dt * 16);

    // Auto-Accelerate option (Asphalt mobile/arcade standard!)
    let throttle = Math.max(0, Math.min(1, inputs.throttle || 0));
    if (this.assists.autoAccel && s.gear >= 1 && (inputs.brake || 0) < 0.25) {
      throttle = Math.max(throttle, 0.96);
    }
    let brake = Math.max(0, Math.min(1, inputs.brake || 0));
    const handbrake = Boolean(inputs.handbrake);

    // Asphalt Drift Mode: tapping Brake/Handbrake at speed while steering triggers clean Power-Drift instead of stopping!
    const wantsAsphaltDrift = (handbrake || brake > 0.35) && speedMs > 12 && Math.abs(rawSteer) > 0.12 && !s.isAirborne;
    s.isDrifting = wantsAsphaltDrift;

    if (wantsAsphaltDrift) {
      // Cancel nitro on drift (Asphalt signature mechanic!), keep throttle flowing smoothly
      if (s.nitroMode !== 'off') {
        s.nitroMode = 'off';
        s.nitrousActive = false;
      }
      throttle = Math.max(throttle, 0.55);
      brake = Math.min(brake, 0.18);
    }

    if (this.assists.transmission === 'auto' && !wantsAsphaltDrift) {
      if (s.gear === -1 && throttle > 0.1 && vLong > -1.5) {
        s.gear = 1;
      } else if (brake > 0.2 && vLong < 1.2 && throttle < 0.05) {
        s.gear = -1;
      }
      if (s.gear === -1) {
        const revThrottle = brake;
        const revBrake = throttle;
        throttle = revThrottle;
        brake = revBrake;
      }
    }

    // 4-Tier Asphalt Nitro Management
    if (s.nitroMode !== 'off') {
      const modeSpec = NITRO_MODES[s.nitroMode] || NITRO_MODES.yellow;
      const eff = car.nitroEfficiency || 1.0;
      s.nitrousTank = Math.max(0, s.nitrousTank - (modeSpec.drainPerSec / eff) * dt);
      s.nitrousActive = true;
      if (s.nitrousTank <= 0.2) {
        s.nitroMode = 'off';
        s.nitrousActive = false;
      }
    } else {
      s.nitrousActive = false;
      // Passive trickling regen + fast Drift-to-Charge!
      const driftCharge = s.isDrifting ? (14.5 + Math.min(14, Math.abs(vLat) * 0.75)) : 0;
      const airCharge = s.isAirborne ? 12.0 : 0;
      const slipstreamCharge = speedKmh > 200 ? 2.8 : 1.4;
      s.nitrousTank = Math.min(100, s.nitrousTank + (slipstreamCharge + driftCharge + airCharge) * dt);
    }

    // Update 360° Flat Spin animation
    if (s.spin360Timer > 0) {
      s.spin360Timer = Math.max(0, s.spin360Timer - dt);
      const progress = 1 - s.spin360Timer / 0.62;
      s.visualSpinYaw = s.spin360Dir * progress * Math.PI * 2;
      if (s.spin360Timer <= 0) {
        s.visualSpinYaw = 0;
      }
    } else {
      s.visualSpinYaw = 0;
    }

    s.district = surf.district;
    s.inTunnel = surf.inTunnel;
    s.surfaceType = surf.surfaceType;

    // Forgiving Asphalt Grip + NASA Horne Hydroplaning
    let surfaceGrip = surf.surfaceType === 'gravel' ? 0.76 : 1.04;
    const wet = this.weather.wetness;
    const hydroplaneKnots = 9 * Math.sqrt(Math.max(18, tune.tirePressurePsi || 31));
    const hydroplaneMs = hydroplaneKnots * 0.51444 * (compound.grooveDepth || 1.0);
    const isHydroplaning = wet > 0.72 && surf.onRoad && speedMs > hydroplaneMs * 1.15 && !surf.inTunnel;
    if (isHydroplaning) {
      surfaceGrip *= 0.88;
    }
    const muEff = compound.muDry * surfaceGrip * (1 - wet * compound.wetPenalty * (surf.inTunnel ? 0.2 : 0.7));

    // Aerodynamics with Asphalt Nitro speed-cap extension
    const modeSpec = NITRO_MODES[s.nitroMode] || NITRO_MODES.off;
    const rho = 1.225;
    const q = 0.5 * rho * speedMs * speedMs;
    const wingMult = 0.65 + (tune.wingAngle || 0.5) * 0.85;
    const downforce = q * car.downforceCoeff * wingMult * car.frontalArea;
    const effectiveDragCoeff = (car.dragCoeff + (tune.wingAngle || 0.5) * 0.03) * (s.nitrousActive ? 0.72 : 1.0);
    const dragForce = q * effectiveDragCoeff * car.frontalArea;

    // Turbo spool ODE
    const prevBoost = s.boostBar;
    const rpmNorm = Math.max(0, (s.rpm - 1400) / (car.redlineRpm - 1400));
    const pTarget = throttle > 0.12 || s.nitrousActive ? car.turboMaxBar * Math.min(1, rpmNorm * 1.2) : -0.4;
    s.boostBar += ((pTarget - s.boostBar) / car.turboSpoolTau) * dt;
    if (prevBoost > 0.6 && throttle < 0.05 && s.rpm > 3800) {
      this.lastTelemetry.backfireFlash = Math.min(1, this.lastTelemetry.backfireFlash + 0.6);
    }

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
        : Math.max(car.idleRpm, wheelRpm * totalRatio + throttle * 520 + (s.nitrousActive ? 420 : 0));

    s.rpm += (targetEngineRpm - s.rpm) * Math.min(1, dt * 20);
    s.rpm = Math.min(car.redlineRpm + 180, Math.max(car.idleRpm * 0.9, s.rpm));

    if (this.assists.transmission === 'auto' && s.gear > 0 && s.shiftTimer <= 0) {
      if (s.rpm > car.redlineRpm * 0.93 && s.gear < car.gearRatios.length) {
        this.shiftUp();
      } else if (s.rpm < car.redlineRpm * 0.38 && s.gear > 1 && speedKmh > 18) {
        this.shiftDown();
      }
    }

    // Drive torque + Asphalt Nitro direct thrust boost
    const effectiveThrottle = s.shiftTimer > 0 ? throttle * 0.45 : throttle;
    const engineTorque = computeEngineTorqueNm(
      car,
      s.rpm,
      effectiveThrottle,
      s.boostBar,
      s.nitroMode,
      tune.boostScale || 1.0
    );
    const wheelTorqueTotal = s.gear === 0 ? 0 : engineTorque * gearRatio * finalDrive * 0.95;
    const nitroThrust = s.nitrousActive ? modeSpec.topSpeedBonusMs * car.massKg * 0.42 : 0;
    const driveForceTotal = wheelTorqueTotal / wheelRadius + nitroThrust;

    // Normal loads & dynamic weight transfer
    const g = 9.81;
    const totalWeight = car.massKg * g + downforce;
    const fzFrontBase = totalWeight * car.frontWeightBias;
    const fzRearBase = totalWeight * (1 - car.frontWeightBias);

    const approxAx = (driveForceTotal - dragForce - brake * car.brakeForceMax) / car.massKg;
    const approxAy = vLong * s.yawRate;
    const dFzLong = (car.cogHeightM / car.wheelbaseM) * car.massKg * approxAx;
    const dFzLat = (car.cogHeightM / car.trackWidthM) * car.massKg * approxAy;

    const fzFL = Math.max(700, 0.5 * (fzFrontBase - dFzLong) - 0.5 * dFzLat);
    const fzFR = Math.max(700, 0.5 * (fzFrontBase - dFzLong) + 0.5 * dFzLat);
    const fzRL = Math.max(700, 0.5 * (fzRearBase + dFzLong) - 0.5 * dFzLat);
    const fzRR = Math.max(700, 0.5 * (fzRearBase + dFzLong) + 0.5 * dFzLat);

    const frontSplit = car.drivetrain === 'AWD' ? (tune.awdFrontSplit ?? car.awdFrontSplit) : 0;
    const rearSplit = 1 - frontSplit;
    const brakeBias = tune.brakeBias ?? 0.6;
    const brakeDir = vLong >= 0 ? -1 : 1;
    const brakeTotal = brake * car.brakeForceMax;

    const fDriveF = driveForceTotal * frontSplit;
    const fDriveR = driveForceTotal * rearSplit;

    const lf = car.wheelbaseM * (1 - car.frontWeightBias);
    const lr = car.wheelbaseM * car.frontWeightBias;
    const vSafe = Math.max(2.5, Math.abs(vLong));
    const alphaFront = Math.atan2(vLat + s.yawRate * lf, vSafe) - s.steerAngle * Math.sign(vLong || 1);
    const alphaRear = Math.atan2(vLat - s.yawRate * lr, vSafe);

    const camBoost = 1 + Math.abs(tune.camberDeg || -2.0) * 0.015;
    const rearDriftGrip = wantsAsphaltDrift ? 0.52 : 1.0;
    let fyFL = -pacejkaForce(alphaFront, fzFL, muEff * camBoost, compound.B, compound.C, compound.E);
    let fyFR = -pacejkaForce(alphaFront, fzFR, muEff * camBoost, compound.B, compound.C, compound.E);
    let fyRL = -pacejkaForce(alphaRear, fzRL, muEff * rearDriftGrip, compound.B, compound.C, compound.E);
    let fyRR = -pacejkaForce(alphaRear, fzRR, muEff * rearDriftGrip, compound.B, compound.C, compound.E);

    const combineWheel = (fxReq, fyReq, fz) => {
      const fMax = muEff * fz * 1.25;
      const ratio = Math.hypot(fxReq / fMax, fyReq / fMax);
      if (ratio > 1) {
        return { fx: fxReq / ratio, fy: fyReq / ratio };
      }
      return { fx: fxReq, fy: fyReq };
    };

    const fxBrakeF = brakeTotal * brakeBias * brakeDir;
    const fxBrakeR = brakeTotal * (1 - brakeBias) * brakeDir;

    const wFL = combineWheel(0.5 * (fDriveF + fxBrakeF), fyFL, fzFL);
    const wFR = combineWheel(0.5 * (fDriveF + fxBrakeF), fyFR, fzFR);
    const wRL = combineWheel(0.5 * (fDriveR + fxBrakeR), fyRL, fzRL);
    const wRR = combineWheel(0.5 * (fDriveR + fxBrakeR), fyRR, fzRR);

    // Asphalt Arcade Stability & Anti-Spinout Yaw Control
    let assistYaw = 0;
    if (speedMs > 4) {
      const targetYawRate = rawSteer * (wantsAsphaltDrift ? 1.48 : 1.18) * Math.min(1, speedMs / 18);
      const assistWeight = wantsAsphaltDrift ? 6.5 : Math.max(2.2, this.assists.steerAssist * 5.8);
      assistYaw = (targetYawRate - s.yawRate) * assistWeight;
    }

    // Drift counter-steer / forward-glide stabilization so drifting feels effortless like Asphalt
    const lateralDamping = wantsAsphaltDrift ? -vLat * 0.85 * car.massKg : -vLat * 1.8 * car.massKg * (this.assists.steerAssist || 0);

    const totalFxLocal = wFL.fx + wFR.fx + wRL.fx + wRR.fx - dragForce * Math.sign(vLong || 1) - vLong * 12;
    const totalFyLocal = wFL.fy + wFR.fy + wRL.fy + wRR.fy + lateralDamping;

    const yawTorque =
      (wFL.fy + wFR.fy) * lf -
      (wRL.fy + wRR.fy) * lr +
      (wFR.fx - wFL.fx + wRR.fx - wRL.fx) * (car.trackWidthM * 0.5);
    const izz = car.massKg * 1.45;
    const yawAccel = yawTorque / izz + assistYaw;

    const axLocal = totalFxLocal / car.massKg;
    const ayLocal = totalFyLocal / car.massKg;

    const axWorld = axLocal * fwdX + ayLocal * rightX;
    const azWorld = axLocal * fwdZ + ayLocal * rightZ;

    s.vx += axWorld * dt;
    s.vz += azWorld * dt;
    s.yawRate += yawAccel * dt;
    s.yawRate *= Math.pow(0.82, dt * 10);

    if (speedMs < 0.45 && throttle < 0.05 && brake > 0.1) {
      s.vx *= 0.85;
      s.vz *= 0.85;
      s.yawRate = 0;
    }

    s.heading += s.yawRate * dt;
    s.x += s.vx * dt;
    s.z += s.vz * dt;
    s.wheelSpinRad += (vLong / wheelRadius) * dt;

    // World boundary clamp
    const maxCoord = 3050;
    if (Math.abs(s.x) > maxCoord) {
      s.x = Math.sign(s.x) * maxCoord;
      s.vx *= -0.45;
    }
    if (Math.abs(s.z) > maxCoord) {
      s.z = Math.sign(s.z) * maxCoord;
      s.vz *= -0.45;
    }

    // Forgiving Asphalt Wall-Scrape Guardrail Bounce (redirects down track instead of sticking!)
    if (surf.guardrail && surf.distFromCenter > surf.halfWidth + 2.4 && surf.nearestPt) {
      const nx = (surf.nearestPt.x - s.x) / Math.max(0.01, surf.distFromCenter);
      const nz = (surf.nearestPt.z - s.z) / Math.max(0.01, surf.distFromCenter);
      s.x = surf.nearestPt.x - nx * (surf.halfWidth + 2.2);
      s.z = surf.nearestPt.z - nz * (surf.halfWidth + 2.2);
      const vn = s.vx * nx + s.vz * nz;
      if (vn < 0) {
        s.vx -= 1.25 * vn * nx;
        s.vz -= 1.25 * vn * nz;
        s.vx *= 0.94;
        s.vz *= 0.94;
        if (Math.abs(vn) > 7) {
          this.lastTelemetry.collisionImpact = Math.min(1, Math.abs(vn) / 30);
        }
      }
    }

    // OBB / Sphere Collision against traffic & rivals (with Knockdown callback flag!)
    for (let i = 0; i < trafficObstacles.length; i++) {
      const obs = trafficObstacles[i];
      const dx = s.x - obs.x;
      const dz = s.z - obs.z;
      const minDist = 2.7;
      const d2 = dx * dx + dz * dz;
      if (d2 < minDist * minDist && d2 > 0.0001) {
        const d = Math.sqrt(d2);
        const nx = dx / d;
        const nz = dz / d;
        const overlap = minDist - d;

        // If player is in Shockwave, 360 Spin, or heavy speed advantage, plow cleanly through!
        const isPowerAttack = s.nitroMode === 'shockwave' || s.spin360Timer > 0 || s.isAirborne;
        if (isPowerAttack && obs.canKnockdown) {
          if (obs.onHit) obs.onHit(-nx * 24, -nz * 24, true);
          this.lastTelemetry.collisionImpact = Math.max(this.lastTelemetry.collisionImpact, 0.75);
          continue;
        }

        s.x += nx * overlap * 0.65;
        s.z += nz * overlap * 0.65;
        const relVx = s.vx - (obs.vx || 0);
        const relVz = s.vz - (obs.vz || 0);
        const relVn = relVx * nx + relVz * nz;
        if (relVn < 0) {
          s.vx -= 1.18 * relVn * nx;
          s.vz -= 1.18 * relVn * nz;
          if (obs.onHit) obs.onHit(nx * relVn, nz * relVn, Math.abs(relVn) > 13);
          const impact = Math.min(1, Math.abs(relVn) / 26);
          this.lastTelemetry.collisionImpact = Math.max(this.lastTelemetry.collisionImpact, impact);
          s.damageFactor = Math.min(1, s.damageFactor + impact * 0.06);
        }
      }
    }

    // Asphalt Barrel-Roll Ramps & Flat Jump Ramps + Airtime Stunt Tracking
    const nextSurf = getWorldSurfaceAt(s.x, s.z);
    const groundY = nextSurf.y + 0.08 + (tune.rideHeightOffset || 0);

    for (const ramp of JUMP_RAMPS) {
      if (Math.hypot(s.x - ramp.x, s.z - ramp.z) < ramp.radius && speedMs > 18 && s.vy <= 0.6 && s.y <= groundY + 0.8) {
        s.vy = Math.min(ramp.boostVy, speedMs * 0.30);
        // Forward ramp launch kick
        s.vx += fwdX * (ramp.forwardBoost || 8.0);
        s.vz += fwdZ * (ramp.forwardBoost || 8.0);
        s.airBarrelRate = ramp.kind === 'barrel' ? (ramp.dirSign || 1) * 5.6 : 0;
        s.barrelRollCount = 0;
        s.airtimeSec = 0;
      }
    }

    if (s.y > groundY + 0.08 || s.vy > 0.1) {
      s.isAirborne = true;
      s.airtimeSec += dt;
      s.vy -= 9.81 * dt;
      s.y += s.vy * dt;
      if (s.airBarrelRate !== 0) {
        const prevRolls = Math.floor(Math.abs(s.visualBarrelRoll) / (Math.PI * 2));
        s.visualBarrelRoll += s.airBarrelRate * dt;
        const newRolls = Math.floor(Math.abs(s.visualBarrelRoll) / (Math.PI * 2));
        if (newRolls > prevRolls) {
          s.barrelRollCount += 1;
          s.nitrousTank = Math.min(100, s.nitrousTank + 32);
          this.pushStuntEvent('barrel_roll', `✈️ BARREL ROLL x${s.barrelRollCount}!`, 32, 450);
        }
      }
      if (s.y <= groundY) {
        if (s.airtimeSec > 0.55) {
          const bonusNitro = Math.min(40, Math.round(s.airtimeSec * 16));
          s.nitrousTank = Math.min(100, s.nitrousTank + bonusNitro);
          this.pushStuntEvent('airtime', `🚀 AIRTIME ${s.airtimeSec.toFixed(1)}s!`, bonusNitro, Math.round(s.airtimeSec * 220));
        }
        if (s.vy < -5) {
          this.lastTelemetry.collisionImpact = Math.max(this.lastTelemetry.collisionImpact, Math.min(1, -s.vy / 24));
        }
        s.y = groundY;
        s.vy = 0;
        s.isAirborne = false;
        s.airBarrelRate = 0;
        s.visualBarrelRoll = 0;
        s.airtimeSec = 0;
      }
    } else {
      s.isAirborne = false;
      s.visualBarrelRoll *= 0.72;
      s.y += (groundY - s.y) * Math.min(1, dt * 22);
      s.vy = 0;
    }

    const stiff = tune.suspensionStiffness || 1.0;
    const targetPitch = s.isAirborne
      ? Math.max(-0.22, Math.min(0.22, -s.vy * 0.015))
      : Math.max(-0.08, Math.min(0.08, (-axLocal * 0.0028) / stiff));
    const targetRoll = Math.max(-0.12, Math.min(0.12, (ayLocal * 0.0038) / stiff));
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
      nitroMode: s.nitroMode,
      nitrousActive: s.nitrousActive,
      shockwavePulse: s.shockwavePulse,
      perfectWindow: s.nitroMode === 'yellow' && s.nitrousTank >= 36 && s.nitrousTank <= 66,
      isDrifting: s.isDrifting,
      isAirborne: s.isAirborne,
      airtimeSec: s.airtimeSec,
      barrelRollCount: s.barrelRollCount,
      spin360Active: s.spin360Timer > 0,
      driftAngleDeg: driftDeg,
      slipRatio: Math.min(1, Math.abs(driftDeg) / 40),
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
