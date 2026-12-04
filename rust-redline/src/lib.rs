pub mod tire_drivetrain_dynamics;
pub mod racing_line_optimizer;

pub use tire_drivetrain_dynamics::{
    CarSpec, TireCompound, TuneSetup, VehicleDynamicState, step_vehicle_dynamics,
    pacejka_magic_formula, hydroplaning_speed_ms,
};
pub use racing_line_optimizer::{
    RoadNode, RivalAiInput, RivalAiCommand, solve_speed_profile, compute_pure_pursuit_ai,
};

#[no_mangle]
pub extern "C" fn redline_pacejka_eval(slip: f64, fz: f64, mu: f64, b: f64, c: f64, e: f64) -> f64 {
    pacejka_magic_formula(slip, fz, mu, b, c, e)
}

#[no_mangle]
pub extern "C" fn redline_hydroplane_speed_ms(pressure_psi: f64, groove_depth: f64) -> f64 {
    hydroplaning_speed_ms(pressure_psi, groove_depth)
}
