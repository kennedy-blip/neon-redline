/**
 * NEON-REDLINE — 100% Procedural Web Audio Engine & 4-Station Night Radio
 * Zero external audio assets. Synthesizes RPM harmonics, turbo spool, BOV flutter,
 * backfire pops, tire squeal, tunnel convolution reverb, rain, and 4 radio stations.
 */

export const RADIO_STATIONS = [
  { id: 'neon_drive', name: 'NEON DRIVE FM', icon: '🌆', bpm: 114, genre: 'Midnight Synthwave' },
  { id: 'eurobeat', name: 'EUROBEAT 160', icon: '⚡', bpm: 160, genre: 'Touge Hyper-Arp' },
  { id: 'lofi', name: 'MIDNIGHT LO-FI', icon: '☕', bpm: 78, genre: 'Rainy Rhodes & Vinyl' },
  { id: 'engine_only', name: 'ENGINE ONLY', icon: '🔇', bpm: 0, genre: 'Pure Drivetrain & Rain' }
];

export class EngineProceduralAudioEngine {
  constructor() {
    this.ctx = null;
    this.initialized = false;
    this.muted = false;
    this.stationId = 'neon_drive';

    this.mix = {
      master: 0.72,
      engine: 0.80,
      turboExhaust: 0.70,
      tiresEnv: 0.65,
      radio: 0.42
    };

    this.lastBoost = 0;
    this.lastGear = 1;
    this.radioStep = 0;
    this.nextNoteTime = 0;
    this.tunnelMix = 0;

    // Mic shout-to-nitrous state
    this.micActive = false;
    this.micRms = 0;
    this.micThreshold = 0.22;
    this.micStream = null;
    this.micAnalyser = null;
    this.micData = null;
  }

  ensureInit() {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return true;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    // Master & Buses
    this.masterGain = ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : this.mix.master;
    this.masterGain.connect(ctx.destination);

    this.engineGain = ctx.createGain();
    this.engineGain.gain.value = this.mix.engine;

    this.dryBus = ctx.createGain();
    this.dryBus.gain.value = 1.0;
    this.wetBus = ctx.createGain();
    this.wetBus.gain.value = 0.0;

    // Procedural tunnel convolution impulse response
    this.convolver = ctx.createConvolver();
    this.convolver.buffer = this.createTunnelImpulse(ctx, 1.4, 3.2);
    this.wetBus.connect(this.convolver);
    this.convolver.connect(this.masterGain);
    this.dryBus.connect(this.masterGain);

    this.engineGain.connect(this.dryBus);
    this.engineGain.connect(this.wetBus);

    // Engine Dual Oscillator + Formant Filter + Waveshaper
    this.oscPrimary = ctx.createOscillator();
    this.oscHarmonic = ctx.createOscillator();
    this.oscSub = ctx.createOscillator();

    this.oscPrimary.type = 'sawtooth';
    this.oscHarmonic.type = 'triangle';
    this.oscSub.type = 'sine';

    this.shaper = ctx.createWaveShaper();
    this.shaper.curve = this.makeSaturationCurve(28);

    this.formant = ctx.createBiquadFilter();
    this.formant.type = 'lowpass';
    this.formant.frequency.value = 620;
    this.formant.Q.value = 2.6;

    this.oscPrimary.connect(this.shaper);
    this.oscHarmonic.connect(this.shaper);
    this.oscSub.connect(this.shaper);
    this.shaper.connect(this.formant);
    this.formant.connect(this.engineGain);

    this.oscPrimary.start();
    this.oscHarmonic.start();
    this.oscSub.start();

    // Turbo Whistle Oscillator
    this.turboOsc = ctx.createOscillator();
    this.turboOsc.type = 'sine';
    this.turboOsc.frequency.value = 1600;
    this.turboGain = ctx.createGain();
    this.turboGain.gain.value = 0;
    this.turboOsc.connect(this.turboGain);
    this.turboGain.connect(this.dryBus);
    this.turboOsc.start();

    // Shared Noise Buffer for Tire Squeal & Rain
    this.noiseBuf = this.createNoiseBuffer(ctx, 2.0);

    // Tire Squeal Bandpass
    this.squealSrc = ctx.createBufferSource();
    this.squealSrc.buffer = this.noiseBuf;
    this.squealSrc.loop = true;
    this.squealFilter = ctx.createBiquadFilter();
    this.squealFilter.type = 'bandpass';
    this.squealFilter.frequency.value = 1850;
    this.squealFilter.Q.value = 7.5;
    this.squealGain = ctx.createGain();
    this.squealGain.gain.value = 0;
    this.squealSrc.connect(this.squealFilter);
    this.squealFilter.connect(this.squealGain);
    this.squealGain.connect(this.dryBus);
    this.squealSrc.start();

    // Rain Roof Ambience
    this.rainSrc = ctx.createBufferSource();
    this.rainSrc.buffer = this.noiseBuf;
    this.rainSrc.loop = true;
    this.rainFilter = ctx.createBiquadFilter();
    this.rainFilter.type = 'highpass';
    this.rainFilter.frequency.value = 1200;
    this.rainGain = ctx.createGain();
    this.rainGain.gain.value = 0;
    this.rainSrc.connect(this.rainFilter);
    this.rainFilter.connect(this.rainGain);
    this.rainGain.connect(this.masterGain);
    this.rainSrc.start();

    // Night Radio Bus
    this.radioGain = ctx.createGain();
    this.radioGain.gain.value = this.mix.radio;
    this.radioGain.connect(this.masterGain);

    this.nextNoteTime = ctx.currentTime + 0.05;
    this.initialized = true;
    return true;
  }

  createNoiseBuffer(ctx, seconds) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buf;
  }

  createTunnelImpulse(ctx, seconds, decay) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
    }
    return buf;
  }

  makeSaturationCurve(amount) {
    const n = 256;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = ((3 + amount) * x * 20 * (Math.PI / 180)) / (Math.PI + amount * Math.abs(x));
    }
    return curve;
  }

  setStation(stationId) {
    this.stationId = stationId;
    this.radioStep = 0;
    if (this.ctx) {
      this.nextNoteTime = this.ctx.currentTime + 0.05;
    }
  }

  cycleStation() {
    const idx = RADIO_STATIONS.findIndex((s) => s.id === this.stationId);
    const next = RADIO_STATIONS[(idx + 1) % RADIO_STATIONS.length];
    this.setStation(next.id);
    return next;
  }

  setMix(key, value) {
    this.mix[key] = value;
    if (!this.initialized) return;
    if (key === 'master') this.masterGain.gain.value = this.muted ? 0 : value;
    if (key === 'engine') this.engineGain.gain.value = value * 0.25;
    if (key === 'radio') this.radioGain.gain.value = value;
  }

  triggerBackfire() {
    if (!this.initialized || this.muted) return;
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 540;
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.28 * this.mix.turboExhaust, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.dryBus);
    gain.connect(this.wetBus);
    src.start(now);
    src.stop(now + 0.14);
  }

  triggerTrafficPassbyDoppler(relSpeedMs = 45) {
    if (!this.initialized || this.muted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 2.4;
    const peakFreq = Math.min(1800, 420 + Math.abs(relSpeedMs) * 14);
    filter.frequency.setValueAtTime(peakFreq, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(140, peakFreq * 0.36), now + 0.32);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16 * this.mix.tiresEnv, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.dryBus);
    src.start(now);
    src.stop(now + 0.36);
  }

  triggerNitroIgnition(mode = 'yellow') {
    if (!this.ensureInit() || this.muted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    if (mode === 'shockwave') {
      // Sub-bass Shockwave boom + upward plasma sweep
      const sub = ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(140, now);
      sub.frequency.exponentialRampToValueAtTime(34, now + 0.42);
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.32 * this.mix.turboExhaust, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      sub.connect(sg);
      sg.connect(this.dryBus);
      sub.start(now);
      sub.stop(now + 0.46);

      const sweep = ctx.createOscillator();
      sweep.type = 'sawtooth';
      sweep.frequency.setValueAtTime(220, now);
      sweep.frequency.exponentialRampToValueAtTime(1180, now + 0.28);
      const wg = ctx.createGain();
      wg.gain.setValueAtTime(0.14 * this.mix.turboExhaust, now);
      wg.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      sweep.connect(wg);
      wg.connect(this.wetBus);
      wg.connect(this.dryBus);
      sweep.start(now);
      sweep.stop(now + 0.34);
    } else if (mode === 'blue') {
      // Perfect Nitro crystal harmonic chime
      for (const f of [587.33, 880, 1174.66]) {
        this.synthNote(f, 'triangle', now, 0.16, 0.08 * this.mix.turboExhaust, 4200);
      }
    } else {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(mode === 'red' ? 320 : 240, now);
      osc.frequency.exponentialRampToValueAtTime(mode === 'red' ? 760 : 520, now + 0.14);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.11 * this.mix.turboExhaust, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(g);
      g.connect(this.dryBus);
      osc.start(now);
      osc.stop(now + 0.18);
    }
  }

  triggerNitroBottlePickup(isBlue = false) {
    if (!this.ensureInit() || this.muted) return;
    const now = this.ctx.currentTime;
    const notes = isBlue ? [659.25, 987.77, 1318.51] : [523.25, 783.99];
    notes.forEach((f, idx) => {
      this.synthNote(f, 'sine', now + idx * 0.04, 0.14, 0.11, 5000);
    });
  }

  triggerKnockdownCrunch() {
    if (!this.ensureInit() || this.muted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(1400, now);
    flt.frequency.exponentialRampToValueAtTime(180, now + 0.34);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.35, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    src.connect(flt);
    flt.connect(g);
    g.connect(this.dryBus);
    src.start(now);
    src.stop(now + 0.38);
    this.synthKick(now, 0.28);
  }

  trigger360Whoosh() {
    if (!this.ensureInit() || this.muted) return;
    this.triggerTrafficPassbyDoppler(68);
  }

  triggerHorn() {
    if (!this.ensureInit() || this.muted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    for (const freq of [392, 493.88]) {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.09, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(g);
      g.connect(this.dryBus);
      osc.start(now);
      osc.stop(now + 0.24);
    }
  }

  async toggleVoiceNitrous() {
    if (this.micActive) {
      this.micActive = false;
      if (this.micStream) {
        this.micStream.getTracks().forEach((t) => t.stop());
      }
      this.micStream = null;
      return false;
    }
    if (!navigator.mediaDevices?.getUserMedia) return false;
    try {
      this.ensureInit();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      });
      const src = this.ctx.createMediaStreamSource(stream);
      this.micAnalyser = this.ctx.createAnalyser();
      this.micAnalyser.fftSize = 256;
      this.micData = new Uint8Array(this.micAnalyser.frequencyBinCount);
      src.connect(this.micAnalyser);
      this.micStream = stream;
      this.micActive = true;
      return true;
    } catch {
      return false;
    }
  }

  sampleMicShout() {
    if (!this.micActive || !this.micAnalyser || !this.micData) {
      this.micRms = 0;
      return false;
    }
    this.micAnalyser.getByteTimeDomainData(this.micData);
    let sum = 0;
    for (let i = 0; i < this.micData.length; i++) {
      const v = (this.micData[i] - 128) / 128;
      sum += v * v;
    }
    this.micRms = Math.sqrt(sum / this.micData.length);
    return this.micRms > this.micThreshold;
  }

  update(dt, car, state, telemetry, weather) {
    if (!this.initialized || !this.ctx) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // 4-stroke firing frequency: f = (RPM / 60) * (N_cyl / 2)
    const firingFreq = Math.max(24, (state.rpm / 60) * (car.cylinders / 2));
    const rpmNorm = Math.max(0, Math.min(1, (state.rpm - car.idleRpm) / (car.redlineRpm - car.idleRpm)));

    if (car.engineType === 'ROTARY') {
      this.oscPrimary.type = 'sawtooth';
      this.oscHarmonic.type = 'square';
      this.oscPrimary.frequency.setTargetAtTime(firingFreq * 1.15, now, 0.02);
      this.oscHarmonic.frequency.setTargetAtTime(firingFreq * 2.3, now, 0.02);
      this.formant.frequency.setTargetAtTime(480 + rpmNorm * 2200, now, 0.03);
    } else if (car.engineType === 'V8_SC') {
      this.oscPrimary.type = 'sawtooth';
      this.oscHarmonic.type = 'triangle';
      this.oscPrimary.frequency.setTargetAtTime(firingFreq * 0.72, now, 0.02);
      this.oscHarmonic.frequency.setTargetAtTime(firingFreq * 1.44, now, 0.02);
      this.formant.frequency.setTargetAtTime(240 + rpmNorm * 1150, now, 0.03);
    } else if (car.engineType === 'V10_NA') {
      this.oscPrimary.type = 'sawtooth';
      this.oscHarmonic.type = 'sawtooth';
      this.oscPrimary.frequency.setTargetAtTime(firingFreq * 1.04, now, 0.02);
      this.oscHarmonic.frequency.setTargetAtTime(firingFreq * 2.08, now, 0.02);
      this.formant.frequency.setTargetAtTime(520 + rpmNorm * 2600, now, 0.03);
    } else {
      this.oscPrimary.type = 'sawtooth';
      this.oscHarmonic.type = 'triangle';
      this.oscPrimary.frequency.setTargetAtTime(firingFreq, now, 0.02);
      this.oscHarmonic.frequency.setTargetAtTime(firingFreq * 2.0, now, 0.02);
      this.formant.frequency.setTargetAtTime(340 + rpmNorm * 1650, now, 0.03);
    }

    this.oscSub.frequency.setTargetAtTime(firingFreq * 0.5, now, 0.02);
    this.engineGain.gain.setTargetAtTime((0.06 + rpmNorm * 0.14) * this.mix.engine, now, 0.04);

    // Turbo spool whistle & BOV flutter
    const boost = Math.max(0, state.boostBar || 0);
    this.turboOsc.frequency.setTargetAtTime(1400 + boost * 2400, now, 0.04);
    this.turboGain.gain.setTargetAtTime(boost * 0.025 * this.mix.turboExhaust, now, 0.04);

    if (this.lastBoost > 0.55 && boost < 0.25) {
      this.triggerBackfire();
    }
    if (state.gear !== this.lastGear && telemetry.speedKmh > 40) {
      this.triggerBackfire();
    }
    this.lastBoost = boost;
    this.lastGear = state.gear;

    // Tire squeal scaled by slip angle
    const slip = telemetry.slipRatio || 0;
    const squealVol = slip > 0.18 && telemetry.speedKmh > 25 ? Math.min(0.16, (slip - 0.18) * 0.22) * this.mix.tiresEnv : 0;
    this.squealGain.gain.setTargetAtTime(squealVol, now, 0.04);
    this.squealFilter.frequency.setTargetAtTime(1600 + slip * 800, now, 0.05);

    // Rain ambience
    const rainVol = (weather?.rainIntensity || 0) * 0.06 * this.mix.tiresEnv;
    this.rainGain.gain.setTargetAtTime(rainVol, now, 0.1);

    // Tunnel convolution reverb mix
    const targetWet = state.inTunnel ? 0.55 : 0.0;
    this.tunnelMix += (targetWet - this.tunnelMix) * Math.min(1, dt * 6);
    this.wetBus.gain.setTargetAtTime(this.tunnelMix, now, 0.05);

    // Schedule Procedural Night Radio Sequencer
    this.scheduleRadio(now);
  }

  scheduleRadio(now) {
    const station = RADIO_STATIONS.find((s) => s.id === this.stationId);
    if (!station || station.bpm <= 0 || this.muted || this.mix.radio < 0.01) return;

    const sixteenthSec = 60 / station.bpm / 4;
    while (this.nextNoteTime < now + 0.16) {
      this.playRadioStep(station.id, this.radioStep, this.nextNoteTime);
      this.nextNoteTime += sixteenthSec;
      this.radioStep = (this.radioStep + 1) % 32;
    }
  }

  playRadioStep(stationId, step, t) {
    const ctx = this.ctx;
    if (stationId === 'neon_drive') {
      // Synthwave Bass + Arpeggio + Gated Snare on 4 & 12
      const bassNotes = [55, 55, 65.41, 73.42];
      const bassF = bassNotes[Math.floor(step / 8) % 4];
      if (step % 2 === 0) {
        this.synthNote(bassF, 'sawtooth', t, 0.14, 0.14, 420);
      }
      const arp = [220, 261.63, 329.63, 392, 440, 392, 329.63, 261.63];
      this.synthNote(arp[step % arp.length], 'triangle', t, 0.11, 0.07, 1800);
      if (step % 8 === 4) {
        this.synthSnare(t, 0.08);
      }
    } else if (stationId === 'eurobeat') {
      const bass = [73.42, 73.42, 87.31, 98.0][Math.floor(step / 8) % 4];
      this.synthNote(step % 2 === 0 ? bass : bass * 2, 'sawtooth', t, 0.09, 0.12, 950);
      const lead = [587.33, 659.25, 783.99, 880, 783.99, 659.25, 587.33, 523.25];
      this.synthNote(lead[step % 8], 'sawtooth', t, 0.09, 0.08, 2800);
      if (step % 4 === 0) this.synthKick(t, 0.14);
    } else if (stationId === 'lofi') {
      if (step % 8 === 0) {
        const chord = step < 16 ? [261.63, 329.63, 392, 493.88] : [220, 261.63, 329.63, 392];
        chord.forEach((f) => this.synthNote(f, 'sine', t, 0.72, 0.045, 900));
      }
      if (step % 8 === 4) this.synthSnare(t, 0.03);
    }
  }

  synthNote(freq, type, t, dur, vol, cutoff) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    const flt = ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(cutoff, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    osc.connect(flt);
    flt.connect(g);
    g.connect(this.radioGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  synthKick(t, vol) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(128, t);
    osc.frequency.exponentialRampToValueAtTime(38, t + 0.11);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    osc.connect(g);
    g.connect(this.radioGain);
    osc.start(t);
    osc.stop(t + 0.14);
  }

  synthSnare(t, vol) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'highpass';
    flt.frequency.value = 900;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    src.connect(flt);
    flt.connect(g);
    g.connect(this.radioGain);
    src.start(t);
    src.stop(t + 0.15);
  }
}
