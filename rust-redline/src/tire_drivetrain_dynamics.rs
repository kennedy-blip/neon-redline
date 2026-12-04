/// NEON-REDLINE — Pacejka Combined-Slip Tire Physics, Load Transfer,
/// Turbo Spool ODE, LSD Torque Bias, Aero Downforce & NASA Horne Hydroplaning.

#[derive(Clone, Debug)]
pub struct CarSpec {
    pub mass_kg: f64,
    pub wheelbase_m: f64,
    pub track_width_m: f64,
    pub cog_height_m: f64,
    pub front_weight_bias: f64,
    pub peak_torque_nm: f64,
    pub idle_rpm: f64,
    pub redline_rpm: f64,
    pub turbo_max_bar: f64,
    pub turbo_spool_tau: f64,
    pub final_drive: f64,
    pub gear_ratios: [f64; 6],
    pub drag_coeff: f64,
    pub frontal_area: f64,
    pub downforce_coeff: f64,
    pub brake_force_max: f64,
    pub awd_front_split: f64,
}

#[derive(Clone, Debug)]
pub struct TireCompound {
    pub mu_dry: f64,
    pub wet_penalty: f64,
    pub b: f64,
    pub c: f64,
    pub e: f64,
    pub groove_depth: f64,
}

#[derive(Clone, Debug)]
pub struct TuneSetup {
    pub tire_pressure_psi: f64,
    pub final_drive_scale: f64,
    pub boost_scale: f64,
    pub lsd_lock: f64,
    pub awd_front_split: f64,
    pub wing_angle: f64,
    pub brake_bias: f64,
    pub camber_deg: f64,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum NitroMode {
    Off,
    Yellow,
    BluePerfect,
    RedDouble,
    Shockwave,
}

impl NitroMode {
    pub fn torque_mult(self) -> f64 {
        match self {
            NitroMode::Off => 1.0,
            NitroMode::Yellow => 1.28,
            NitroMode::BluePerfect => 1.44,
            NitroMode::RedDouble => 1.52,
            NitroMode::Shockwave => 1.82,
        }
    }

    pub fn drain_per_sec(self) -> f64 {
        match self {
            NitroMode::Off => 0.0,
            NitroMode::Yellow => 11.5,
            NitroMode::BluePerfect => 8.2,
            NitroMode::RedDouble => 17.5,
            NitroMode::Shockwave => 26.0,
        }
    }
}

#[derive(Clone, Debug)]
pub struct VehicleDynamicState {
    pub x: f64,
    pub z: f64,
    pub vx: f64,
    pub vz: f64,
    pub heading: f64,
    pub yaw_rate: f64,
    pub steer_angle: f64,
    pub rpm: f64,
    pub gear: i32,
    pub boost_bar: f64,
    pub nitrous_tank: f64,
    pub nitro_mode: NitroMode,
}

/// Pacejka Magic Formula:
/// F_y(alpha) = D * sin(C * atan(B * alpha - E * (B * alpha - atan(B * alpha))))
pub fn pacejka_magic_formula(slip: f64, fz: f64, mu: f64, b: f64, c: f64, e: f64) -> f64 {
    let peak = mu * fz;
    let bx = b * slip;
    let inner = bx - e * (bx - bx.atan());
    peak * (c * inner.atan()).sin()
}

/// NASA Horne Hydroplaning Speed: v_hp ≈ 9 * sqrt(p_psi) knots
pub fn hydroplaning_speed_ms(pressure_psi: f64, groove_depth: f64) -> f64 {
    let knots = 9.0 * pressure_psi.max(18.0).sqrt();
    knots * 0.51444 * groove_depth.max(0.4)
}

/// Combined-slip friction ellipse clamp: (Fx/Fx_max)^2 + (Fy/Fy_max)^2 <= 1
pub fn friction_ellipse_clamp(fx_req: f64, fy_req: f64, mu_eff: f64, fz: f64) -> (f64, f64) {
    let f_max = (mu_eff * fz * 1.12).max(100.0);
    let ratio = ((fx_req / f_max).powi(2) + (fy_req / f_max).powi(2)).sqrt();
    if ratio > 1.0 {
        (fx_req / ratio, fy_req / ratio)
    } else {
        (fx_req, fy_req)
    }
}

/// Fixed 120 Hz dynamics substep matching carDynamicsEngine.js
pub fn step_vehicle_dynamics(
    state: &mut VehicleDynamicState,
    car: &CarSpec,
    compound: &TireCompound,
    tune: &TuneSetup,
    throttle: f64,
    brake: f64,
    steer_input: f64,
    handbrake: bool,
    nitrous: bool,
    wetness: f64,
    surface_grip: f64,
    dt: f64,
) {
    let fwd_x = state.heading.sin();
    let fwd_z = -state.heading.cos();
    let right_x = state.heading.cos();
    let right_z = state.heading.sin();

    let v_long = state.vx * fwd_x + state.vz * fwd_z;
    let v_lat = state.vx * right_x + state.vz * right_z;
    let speed_ms = (v_long * v_long + v_lat * v_lat).sqrt();

    let max_steer = 0.56 / (1.0 + speed_ms * 0.018);
    let target_steer = steer_input.clamp(-1.0, 1.0) * max_steer;
    state.steer_angle += (target_steer - state.steer_angle) * (dt * 14.0).min(1.0);

    // Effective grip with wetness & hydroplaning
    let hp_speed = hydroplaning_speed_ms(tune.tire_pressure_psi, compound.groove_depth);
    let mut grip = surface_grip;
    if wetness > 0.65 && speed_ms > hp_speed {
        let excess = ((speed_ms - hp_speed) / 18.0).min(1.0);
        grip *= 1.0 - excess * 0.36;
    }
    let mu_eff = compound.mu_dry * grip * (1.0 - wetness * compound.wet_penalty);

    // Aerodynamic downforce & drag
    let rho = 1.225;
    let q = 0.5 * rho * speed_ms * speed_ms;
    let downforce = q * car.downforce_coeff * (0.65 + tune.wing_angle * 0.85) * car.frontal_area;
    let drag_force = q * (car.drag_coeff + tune.wing_angle * 0.04) * car.frontal_area;

    // Turbo boost spool ODE: dp/dt = (p_target - p) / tau
    let rpm_norm = ((state.rpm - 1400.0) / (car.redline_rpm - 1400.0)).max(0.0);
    let p_target = if throttle > 0.12 {
        car.turbo_max_bar * (rpm_norm * 1.15).min(1.0) * throttle
    } else {
        -0.45
    };
    state.boost_bar += ((p_target - state.boost_bar) / car.turbo_spool_tau) * dt;

    // Wheel RPM & gear torque
    let wheel_radius = 0.34;
    let gear_idx = (state.gear - 1).clamp(0, 5) as usize;
    let gear_ratio = if state.gear == -1 { -3.15 } else { car.gear_ratios[gear_idx] };
    let total_ratio = gear_ratio.abs() * car.final_drive * tune.final_drive_scale;
    let wheel_rpm = (v_long.abs() / (2.0 * std::f64::consts::PI * wheel_radius)) * 60.0;
    let target_rpm = (wheel_rpm * total_ratio + throttle * 450.0).max(car.idle_rpm);
    state.rpm += (target_rpm - state.rpm) * (dt * 18.0).min(1.0);
    state.rpm = state.rpm.clamp(car.idle_rpm * 0.9, car.redline_rpm + 180.0);

    let nos_mult = if nitrous && state.nitrous_tank > 0.5 && state.nitro_mode != NitroMode::Off {
        state.nitrous_tank = (state.nitrous_tank - dt * state.nitro_mode.drain_per_sec()).max(0.0);
        if state.nitrous_tank <= 0.2 {
            state.nitro_mode = NitroMode::Off;
        }
        state.nitro_mode.torque_mult()
    } else {
        state.nitrous_tank = (state.nitrous_tank + dt * 2.8).min(100.0);
        1.0
    };

    let boost_mult = 1.0 + state.boost_bar.max(0.0) * 0.28 * tune.boost_scale;
    let engine_torque = car.peak_torque_nm * (0.65 + 0.35 * (rpm_norm * 2.2).sin().abs()) * boost_mult * nos_mult * throttle;
    let drive_force = (engine_torque * gear_ratio * car.final_drive * tune.final_drive_scale * 0.92) / wheel_radius;

    // Load transfer: ΔFz_long = (h/L)*m*ax, ΔFz_lat = (h/t)*m*ay
    let total_weight = car.mass_kg * 9.81 + downforce;
    let approx_ax = (drive_force - drag_force - brake * car.brake_force_max) / car.mass_kg;
    let approx_ay = v_long * state.yaw_rate;
    let dfz_long = (car.cog_height_m / car.wheelbase_m) * car.mass_kg * approx_ax;
    let dfz_lat = (car.cog_height_m / car.track_width_m) * car.mass_kg * approx_ay;

    let fz_front = total_weight * car.front_weight_bias - dfz_long;
    let fz_rear = total_weight * (1.0 - car.front_weight_bias) + dfz_long;
    let fz_fl = (0.5 * fz_front - 0.5 * dfz_lat).max(600.0);
    let fz_fr = (0.5 * fz_front + 0.5 * dfz_lat).max(600.0);
    let fz_rl = (0.5 * fz_rear - 0.5 * dfz_lat).max(600.0);
    let fz_rr = (0.5 * fz_rear + 0.5 * dfz_lat).max(600.0);

    let lf = car.wheelbase_m * (1.0 - car.front_weight_bias);
    let lr = car.wheelbase_m * car.front_weight_bias;
    let v_safe = v_long.abs().max(2.2);
    let alpha_f = (v_lat + state.yaw_rate * lf).atan2(v_safe) - state.steer_angle;
    let alpha_r = (v_lat - state.yaw_rate * lr).atan2(v_safe);

    let cam_boost = 1.0 + tune.camber_deg.abs() * 0.015;
    let rear_hb = if handbrake { 0.22 } else { 1.0 };

    let fy_fl_raw = -pacejka_magic_formula(alpha_f, fz_fl, mu_eff * cam_boost, compound.b, compound.c, compound.e);
    let fy_fr_raw = -pacejka_magic_formula(alpha_f, fz_fr, mu_eff * cam_boost, compound.b, compound.c, compound.e);
    let fy_rl_raw = -pacejka_magic_formula(alpha_r, fz_rl, mu_eff * rear_hb, compound.b, compound.c, compound.e);
    let fy_rr_raw = -pacejka_magic_formula(alpha_r, fz_rr, mu_eff * rear_hb, compound.b, compound.c, compound.e);

    let brake_dir = if v_long >= 0.0 { -1.0 } else { 1.0 };
    let brake_total = brake * car.brake_force_max;
    let fx_f = 0.5 * (drive_force * tune.awd_front_split + brake_total * tune.brake_bias * brake_dir);
    let fx_r = 0.5 * (drive_force * (1.0 - tune.awd_front_split) + (brake_total * (1.0 - tune.brake_bias) + if handbrake { 8500.0 } else { 0.0 }) * brake_dir);

    let (wfl_x, wfl_y) = friction_ellipse_clamp(fx_f, fy_fl_raw, mu_eff, fz_fl);
    let (wfr_x, wfr_y) = friction_ellipse_clamp(fx_f, fy_fr_raw, mu_eff, fz_fr);
    let (wrl_x, wrl_y) = friction_ellipse_clamp(fx_r, fy_rl_raw, mu_eff, fz_rl);
    let (wrr_x, wrr_y) = friction_ellipse_clamp(fx_r, fy_rr_raw, mu_eff, fz_rr);

    let total_fx = wfl_x + wfr_x + wrl_x + wrr_x - drag_force - v_long * 18.0;
    let total_fy = wfl_y + wfr_y + wrl_y + wrr_y;

    let yaw_torque = (wfl_y + wfr_y) * lf - (wrl_y + wrr_y) * lr
        + (wfr_x - wfl_x + wrr_x - wrl_x) * (car.track_width_m * 0.5);
    let izz = car.mass_kg * 1.45;
    let lsd_yaw = tune.lsd_lock * (drive_force / car.mass_kg) * alpha_r.signum() * 0.05;
    state.yaw_rate += (yaw_torque / izz + lsd_yaw) * dt;
    state.yaw_rate *= 0.84_f64.powf(dt * 10.0);

    let ax_local = total_fx / car.mass_kg;
    let ay_local = total_fy / car.mass_kg;
    state.vx += (ax_local * fwd_x + ay_local * right_x) * dt;
    state.vz += (ax_local * fwd_z + ay_local * right_z) * dt;

    state.heading += state.yaw_rate * dt;
    state.x += state.vx * dt;
    state.z += state.vz * dt;
}
