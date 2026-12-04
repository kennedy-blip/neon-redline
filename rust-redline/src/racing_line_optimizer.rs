/// NEON-REDLINE — Curvature-Based Minimum-Time Racing-Line Speed Profile Solver
/// (Forward Acceleration Pass + Backward Braking Pass) & Pure-Pursuit Rival AI.

#[derive(Clone, Debug)]
pub struct RoadNode {
    pub x: f64,
    pub z: f64,
    pub tx: f64,
    pub tz: f64,
}

#[derive(Clone, Debug)]
pub struct RivalAiInput {
    pub x: f64,
    pub z: f64,
    pub heading: f64,
    pub speed_ms: f64,
    pub node_idx: usize,
    pub skill: f64,
    pub gap_to_player_m: f64,
}

#[derive(Clone, Debug)]
pub struct RivalAiCommand {
    pub target_speed_ms: f64,
    pub steer_rate_rad: f64,
    pub throttle: f64,
    pub brake: f64,
}

/// Computes minimum-time racing-line speed profile across a closed road loop:
/// 1) v_max_i = sqrt(mu * g / kappa_i)
/// 2) Forward pass: v_{i+1}^2 <= v_i^2 + 2 * a_acc(v_i) * ds
/// 3) Backward pass: v_i^2 <= v_{i+1}^2 + 2 * a_brake * ds
pub fn solve_speed_profile(
    nodes: &[RoadNode],
    mu: f64,
    max_speed_ms: f64,
    a_acc: f64,
    a_brake: f64,
) -> Vec<f64> {
    let n = nodes.len();
    if n < 3 {
        return vec![];
    }

    let g = 9.81;
    let mut profile = vec![max_speed_ms; n];

    for i in 0..n {
        let p0 = &nodes[(i + n - 1) % n];
        let p1 = &nodes[i];
        let p2 = &nodes[(i + 1) % n];

        let ax = p1.x - p0.x;
        let az = p1.z - p0.z;
        let bx = p2.x - p1.x;
        let bz = p2.z - p1.z;
        let la = (ax * ax + az * az).sqrt().max(1.0);
        let lb = (bx * bx + bz * bz).sqrt().max(1.0);
        let cross = ((ax * bz - az * bx) / (la * lb)).abs();
        let ds = 0.5 * (la + lb);
        let kappa = cross / ds.max(2.0);

        let v_corner = if kappa > 0.0005 {
            ((mu * g) / kappa).sqrt()
        } else {
            max_speed_ms
        };
        profile[i] = v_corner.clamp(14.0, max_speed_ms);
    }

    for _pass in 0..2 {
        for i in 0..n {
            let next = (i + 1) % n;
            let ds = ((nodes[next].x - nodes[i].x).powi(2) + (nodes[next].z - nodes[i].z).powi(2)).sqrt();
            let power_scale = (1.0 - profile[i] / (max_speed_ms * 1.15)).max(0.25);
            let v_next_max = (profile[i] * profile[i] + 2.0 * a_acc * power_scale * ds).sqrt();
            profile[next] = profile[next].min(v_next_max);
        }

        for i in (0..n).rev() {
            let next = (i + 1) % n;
            let ds = ((nodes[next].x - nodes[i].x).powi(2) + (nodes[next].z - nodes[i].z).powi(2)).sqrt();
            let v_cur_max = (profile[next] * profile[next] + 2.0 * a_brake * ds).sqrt();
            profile[i] = profile[i].min(v_cur_max);
        }
    }

    profile
}

/// Pure-pursuit steering + bounded ±6% fair rubber-banding rival controller
pub fn compute_pure_pursuit_ai(
    ai: &RivalAiInput,
    nodes: &[RoadNode],
    speed_profile: &[f64],
) -> RivalAiCommand {
    let n = nodes.len();
    let look = &nodes[(ai.node_idx + 3) % n];
    let dx = look.x - ai.x;
    let dz = look.z - ai.z;

    let desired_heading = dx.atan2(-dz);
    let mut diff = desired_heading - ai.heading;
    while diff > std::f64::consts::PI {
        diff -= 2.0 * std::f64::consts::PI;
    }
    while diff < -std::f64::consts::PI {
        diff += 2.0 * std::f64::consts::PI;
    }

    let rubber_scale = if ai.gap_to_player_m > 55.0 {
        0.94
    } else if ai.gap_to_player_m < -55.0 {
        1.06
    } else {
        1.0
    };

    let base_target = speed_profile.get(ai.node_idx).copied().unwrap_or(38.0);
    let target_speed = (base_target * ai.skill * rubber_scale).min(88.0);
    let err = target_speed - ai.speed_ms;

    RivalAiCommand {
        target_speed_ms: target_speed,
        steer_rate_rad: (diff * 4.5).clamp(-2.6, 2.6),
        throttle: if err > 0.0 { (err / 10.0).clamp(0.15, 1.0) } else { 0.0 },
        brake: if err < -2.0 { (-err / 12.0).clamp(0.0, 1.0) } else { 0.0 },
    }
}
