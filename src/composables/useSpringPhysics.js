import { ref, onUnmounted } from 'vue';

/**
 * Pure ES2024 second-order Hooke's-law ODE spring solver:
 *   x'' = -k * (x - x_target) - c * x'
 * Uses semi-implicit Euler integration with fixed substeps for unconditional stability.
 */
export class SpringDamper {
  constructor({
    initial = 0,
    stiffness = 220,
    damping = 22,
    mass = 1,
    maxSubstep = 1 / 120
  } = {}) {
    this.value = initial;
    this.target = initial;
    this.velocity = 0;
    this.stiffness = stiffness;
    this.damping = damping;
    this.mass = mass;
    this.maxSubstep = maxSubstep;
  }

  setTarget(nextTarget) {
    this.target = nextTarget;
  }

  snap(nextValue) {
    this.value = nextValue;
    this.target = nextValue;
    this.velocity = 0;
  }

  impulse(deltaVelocity) {
    this.velocity += deltaVelocity;
  }

  step(dt) {
    const clampedDt = Math.min(Math.max(dt, 0), 0.05);
    const steps = Math.max(1, Math.ceil(clampedDt / this.maxSubstep));
    const h = clampedDt / steps;
    const invMass = 1 / this.mass;

    for (let i = 0; i < steps; i++) {
      const displacement = this.value - this.target;
      const force = -this.stiffness * displacement - this.damping * this.velocity;
      const accel = force * invMass;
      this.velocity += accel * h;
      this.value += this.velocity * h;
    }
    return this.value;
  }
}

/**
 * Reactive Vue 3.5 spring ref driven by a shared 60Hz+ RAF loop.
 */
export function useSpringValue(initial = 0, options = {}) {
  const spring = new SpringDamper({ initial, ...options });
  const current = ref(initial);
  let rafId = 0;
  let lastTime = performance.now();
  let running = false;

  const tick = (now) => {
    const dt = (now - lastTime) * 0.001;
    lastTime = now;
    spring.step(dt);
    current.value = spring.value;

    const settled =
      Math.abs(spring.value - spring.target) < 0.0005 &&
      Math.abs(spring.velocity) < 0.001;
    if (!settled) {
      rafId = requestAnimationFrame(tick);
    } else {
      spring.value = spring.target;
      spring.velocity = 0;
      current.value = spring.target;
      running = false;
    }
  };

  const setTarget = (next) => {
    spring.setTarget(next);
    if (!running) {
      running = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };

  const impulse = (dv) => {
    spring.impulse(dv);
    if (!running) {
      running = true;
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };

  const snap = (val) => {
    spring.snap(val);
    current.value = val;
  };

  onUnmounted(() => {
    if (rafId) cancelAnimationFrame(rafId);
  });

  return { current, setTarget, impulse, snap, spring };
}

/**
 * Multi-channel HUD spring bank stepped synchronously in the main game RAF loop
 * (zero per-channel RAF overhead).
 */
export function createHudSpringBank() {
  return {
    tachRpm: new SpringDamper({ initial: 950, stiffness: 310, damping: 24 }),
    speedKmh: new SpringDamper({ initial: 0, stiffness: 180, damping: 22 }),
    nitrousPct: new SpringDamper({ initial: 100, stiffness: 190, damping: 20 }),
    wheelAngle: new SpringDamper({ initial: 0, stiffness: 260, damping: 21 }),
    heatScale: new SpringDamper({ initial: 1, stiffness: 360, damping: 14 }),
    camLagYaw: new SpringDamper({ initial: 0, stiffness: 95, damping: 15 }),
    camDriftSwing: new SpringDamper({ initial: 0, stiffness: 110, damping: 16 }),
    dockSpread: new SpringDamper({ initial: 0, stiffness: 240, damping: 19 })
  };
}
