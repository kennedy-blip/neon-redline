// NEON-REDLINE Ambient Glass Underlay & Refractive Specular Dispersion Shader
// Used by the optional GPU glass shimmer canvas or Eco/Obsidian backdrop accents.

#version 300 es
precision mediump float;

in vec2 vUv;
uniform float uTime;
uniform vec2 uLightPos;
uniform vec3 uPrimaryNeon;
uniform vec3 uSecondaryNeon;

out vec4 fragColor;

void main() {
  vec2 p = vUv - uLightPos;
  float d = length(p);
  float rim = exp(-d * 4.5);
  float wave = 0.5 + 0.5 * sin(vUv.x * 6.28 + uTime * 0.8 + vUv.y * 3.14);
  vec3 tint = mix(uPrimaryNeon, uSecondaryNeon, wave);
  fragColor = vec4(tint * rim * 0.25, rim * 0.35);
}
