// NEON-REDLINE WebGL2 PBR & Wet-Asphalt Neon Reflection Shader Pack
// Sections parsed by openWorldRacingRenderer.js via // === STAGE === markers

// === VERTEX_WORLD ===
#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;
layout(location = 3) in vec4 aColor;

uniform mat4 uModel;
uniform mat4 uViewProj;
uniform mat3 uNormalMat;

out vec3 vWorldPos;
out vec3 vWorldNormal;
out vec2 vUv;
out vec4 vColor;

void main() {
  vec4 worldPos = uModel * vec4(aPosition, 1.0);
  vWorldPos = worldPos.xyz;
  vWorldNormal = normalize(uNormalMat * aNormal);
  vUv = aUv;
  vColor = aColor;
  gl_Position = uViewProj * worldPos;
}

// === FRAGMENT_WORLD ===
#version 300 es
precision highp float;

in vec3 vWorldPos;
in vec3 vWorldNormal;
in vec2 vUv;
in vec4 vColor;

uniform vec3 uCamPos;
uniform float uTime;
uniform float uWetness;
uniform float uFogDensity;
uniform vec3 uFogColor;
uniform vec3 uSkyTop;
uniform vec3 uSkyHorizon;
uniform vec3 uSunDir;
uniform vec3 uHeadlightPos[2];
uniform vec3 uHeadlightDir;
uniform float uHeadlightPower;
uniform float uMaterialKind;   // 0=asphalt, 1=building/prop, 2=carPaint, 3=emissive, 4=glass/window, 5=terrain
uniform float uFinishType;     // 0=gloss, 1=matte, 2=pearl, 3=chrome, 4=colorFlip
uniform vec3 uPaintPrimary;
uniform vec3 uPaintSecondary;
uniform float uUnderglowOn;
uniform vec3 uUnderglowColor;
uniform vec2 uCarPosXZ;
uniform float uDamageFactor;
uniform sampler2D uLiveryTex;
uniform float uHasLiveryTex;
uniform sampler2D uReflectionTex;
uniform float uHasReflectionTex;
uniform vec2 uResolution;

// Dynamic neon light sources in world space (pos.xyz, radius/type in w)
uniform vec4 uNeonLights[8];
uniform vec4 uNeonColors[8];

out vec4 fragColor;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise2D(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbmPuddle(vec2 p) {
  float v = 0.0;
  float amp = 0.55;
  for (int i = 0; i < 3; i++) {
    v += amp * noise2D(p);
    p *= 2.13;
    amp *= 0.5;
  }
  return v;
}

vec3 schlickFresnel(float cosTheta, vec3 F0) {
  return F0 + (1.0 - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
}

vec3 sampleSkyReflection(vec3 reflDir) {
  float h = clamp(reflDir.y * 0.5 + 0.5, 0.0, 1.0);
  vec3 baseSky = mix(uSkyHorizon, uSkyTop, pow(h, 0.65));
  // Distant neon city horizon glow ribbons
  float az = atan(reflDir.z, reflDir.x);
  float band = smoothstep(0.18, 0.0, abs(reflDir.y - 0.04));
  vec3 cityGlow = mix(vec3(1.0, 0.16, 0.52), vec3(0.0, 0.94, 1.0), 0.5 + 0.5 * sin(az * 3.0 + uTime * 0.15));
  return baseSky + cityGlow * band * 0.42;
}

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(uCamPos - vWorldPos);
  float NdotV = max(dot(N, V), 0.001);
  vec3 R = reflect(-V, N);

  // Pure emissive pass (neon signs, taillights, headlight bulbs, lane markers)
  if (uMaterialKind > 2.5 && uMaterialKind < 3.5) {
    vec3 em = vColor.rgb * (1.35 + 0.25 * sin(uTime * 3.0 + vWorldPos.x * 0.1));
    float dist = length(uCamPos - vWorldPos);
    float fogFactor = 1.0 - exp(-pow(dist * uFogDensity * 0.45, 2.0));
    vec3 col = mix(em, uFogColor, clamp(fogFactor, 0.0, 0.72));
    fragColor = vec4(col, vColor.a);
    return;
  }

  vec3 albedo = vColor.rgb;
  float roughness = 0.68;
  float metallic = 0.08;
  vec3 F0 = vec3(0.04);

  // Material 0: Wet / Dry Asphalt Road
  if (uMaterialKind < 0.5) {
    float puddleNoise = fbmPuddle(vWorldPos.xz * 0.09 + vec2(0.0, 0.0));
    float puddleMask = smoothstep(0.46 - uWetness * 0.24, 0.78 - uWetness * 0.22, puddleNoise) * uWetness;
    // Rain ripples in puddles
    float ripple = sin(length(fract(vWorldPos.xz * 0.85) - 0.5) * 32.0 - uTime * 11.0) * 0.03 * puddleMask;
    N = normalize(N + vec3(ripple, 0.0, ripple));

    float microGrain = (noise2D(vWorldPos.xz * 4.5) - 0.5) * 0.05;
    albedo = vColor.rgb * (1.0 + microGrain);
    // Darken wet asphalt slightly for mirror contrast
    albedo *= mix(1.0, 0.52, puddleMask * 0.85 + uWetness * 0.25);
    roughness = mix(0.62, 0.06, puddleMask);
    F0 = mix(vec3(0.04), vec3(0.14), puddleMask);
  }
  // Material 2: Hero / Traffic Car Paint + Livery + Color-Flip Fresnel
  else if (uMaterialKind > 1.5 && uMaterialKind < 2.5) {
    vec3 paint = uPaintPrimary;
    if (uFinishType > 3.5) {
      // Color-Flip iridescent
      float flip = pow(1.0 - NdotV, 1.4);
      paint = mix(uPaintPrimary, uPaintSecondary, flip);
      roughness = 0.12;
      metallic = 0.72;
      F0 = mix(vec3(0.16), paint, 0.55);
    } else if (uFinishType > 2.5) {
      // Chrome
      paint = mix(uPaintPrimary, vec3(0.88, 0.92, 0.98), 0.7);
      roughness = 0.05;
      metallic = 0.96;
      F0 = vec3(0.88);
    } else if (uFinishType > 1.5) {
      // Pearl
      paint = mix(uPaintPrimary, uPaintSecondary, pow(1.0 - NdotV, 2.2) * 0.65);
      roughness = 0.15;
      metallic = 0.45;
      F0 = vec3(0.09);
    } else if (uFinishType > 0.5) {
      // Matte
      roughness = 0.58;
      metallic = 0.15;
      F0 = vec3(0.04);
    } else {
      // Gloss
      roughness = 0.11;
      metallic = 0.35;
      F0 = vec3(0.08);
    }

    if (uHasLiveryTex > 0.5) {
      vec4 decal = texture(uLiveryTex, vUv);
      paint = mix(paint, decal.rgb, decal.a);
    }
    // Damage scorch/dents tint
    paint = mix(paint, vec3(0.09, 0.09, 0.1), uDamageFactor * 0.45);
    albedo = paint * vColor.rgb;
  }
  // Material 4: Tinted Glass / Windshield
  else if (uMaterialKind > 3.5 && uMaterialKind < 4.5) {
    albedo = vColor.rgb * 0.25;
    roughness = 0.06;
    metallic = 0.2;
    F0 = vec3(0.18);
  }

  vec3 F = schlickFresnel(NdotV, F0);
  vec3 kD = (1.0 - F) * (1.0 - metallic);

  // Ambient sky + moon hemisphere lighting
  float hemi = 0.5 + 0.5 * N.y;
  vec3 ambient = mix(vec3(0.04, 0.05, 0.09), uSkyTop * 0.55 + vec3(0.05, 0.08, 0.14), hemi);
  float moonDiff = max(dot(N, normalize(uSunDir)), 0.0);
  vec3 moonLight = vec3(0.32, 0.44, 0.68) * moonDiff * 0.55;

  vec3 lighting = ambient * albedo + kD * albedo * moonLight;

  // Dynamic local neon lights + streaked wet-road specular highlights
  for (int i = 0; i < 8; i++) {
    vec3 lPos = uNeonLights[i].xyz;
    float lRadius = max(uNeonLights[i].w, 1.0);
    vec3 toLight = lPos - vWorldPos;
    float d = length(toLight);
    if (d < lRadius * 1.6) {
      vec3 L = toLight / max(d, 0.001);
      float atten = clamp(1.0 - d / (lRadius * 1.6), 0.0, 1.0);
      atten = atten * atten * uNeonColors[i].a;

      float diff = max(dot(N, L), 0.0);
      vec3 H = normalize(L + V);
      float shininess = mix(180.0, 12.0, roughness);
      float spec = pow(max(dot(N, H), 0.0), shininess);
      // Elongated vertical streak on wet asphalt
      if (uMaterialKind < 0.5 && uWetness > 0.05) {
        vec3 streakH = normalize(L * vec3(1.0, 0.35, 1.0) + V);
        float streakSpec = pow(max(dot(N, streakH), 0.0), mix(95.0, 14.0, roughness));
        spec = mix(spec, streakSpec * 1.5, uWetness * (1.0 - roughness));
      }

      lighting += (kD * albedo * diff + F * spec * 1.65) * uNeonColors[i].rgb * atten;
    }
  }

  // Dual volumetric cone headlights onto road and nearby geometry
  if (uHeadlightPower > 0.01) {
    vec3 hDir = normalize(uHeadlightDir);
    for (int h = 0; h < 2; h++) {
      vec3 toFrag = vWorldPos - uHeadlightPos[h];
      float dist = length(toFrag);
      if (dist < 110.0) {
        vec3 dir = toFrag / max(dist, 0.001);
        float cone = smoothstep(0.76, 0.96, dot(dir, hDir));
        float atten = clamp(1.0 - dist / 110.0, 0.0, 1.0);
        atten = atten * atten * cone * uHeadlightPower;
        float diff = max(dot(N, -dir), 0.0);
        vec3 H = normalize(-dir + V);
        float spec = pow(max(dot(N, H), 0.0), mix(120.0, 16.0, roughness));
        vec3 beamCol = vec3(0.88, 0.96, 1.0);
        lighting += (kD * albedo * diff * 1.4 + F * spec * 0.9) * beamCol * atten * 2.2;
      }
    }
  }

  // Underglow pool on asphalt beneath player car
  if (uUnderglowOn > 0.5 && uMaterialKind < 0.5) {
    float ud = length(vWorldPos.xz - uCarPosXZ);
    float ug = smoothstep(4.2, 0.8, ud);
    lighting += uUnderglowColor * ug * (0.65 + uWetness * 0.45);
  }

  // Reflections: sample blurred reflection buffer + sky/neon fallback along reflection vector
  vec3 skyRefl = sampleSkyReflection(R);
  vec3 envRefl = skyRefl;
  if (uHasReflectionTex > 0.5 && uMaterialKind < 0.5) {
    vec2 screenUv = gl_FragCoord.xy / max(uResolution, vec2(1.0));
    vec2 reflUv = vec2(screenUv.x, clamp(1.0 - screenUv.y + R.y * 0.14, 0.02, 0.98));
    vec3 bufRefl = texture(uReflectionTex, reflUv).rgb;
    envRefl = mix(skyRefl, bufRefl * 1.45 + skyRefl * 0.35, 0.65 * (1.0 - roughness));
  }
  float reflStrength = (1.0 - roughness * 0.85);
  lighting += F * envRefl * reflStrength * (uMaterialKind < 0.5 ? 1.15 : 0.9);

  // Atmospheric distance fog
  float camDist = length(uCamPos - vWorldPos);
  float fogAmt = 1.0 - exp(-pow(camDist * uFogDensity, 1.65));
  vec3 finalRgb = mix(lighting, uFogColor, clamp(fogAmt, 0.0, 0.92));

  fragColor = vec4(finalRgb, vColor.a);
}

// === VERTEX_PARTICLE ===
#version 300 es
precision highp float;

layout(location = 0) in vec3 aPosition;
layout(location = 1) in vec4 aColor;
layout(location = 2) in float aSize;

uniform mat4 uViewProj;
uniform float uPixelRatio;

out vec4 vColor;

void main() {
  vColor = aColor;
  vec4 clip = uViewProj * vec4(aPosition, 1.0);
  gl_Position = clip;
  gl_PointSize = clamp((aSize * uPixelRatio * 260.0) / max(clip.w, 0.8), 1.5, 48.0);
}

// === FRAGMENT_PARTICLE ===
#version 300 es
precision highp float;

in vec4 vColor;
out vec4 fragColor;

void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(p, p);
  if (r2 > 1.0) discard;
  float soft = pow(1.0 - r2, 1.6);
  fragColor = vec4(vColor.rgb, vColor.a * soft);
}

// === VERTEX_POST ===
#version 300 es
precision highp float;

layout(location = 0) in vec2 aPos;
out vec2 vUv;

void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}

// === FRAGMENT_POST ===
#version 300 es
precision highp float;

in vec2 vUv;

uniform sampler2D uSceneTex;
uniform sampler2D uAccumTex;
uniform float uSpeedNorm;
uniform float uNitrousActive;
uniform float uShockwavePulse;
uniform float uNitroMode; // 0=off, 1=yellow, 2=blue, 3=red, 4=shockwave
uniform float uExposure;
uniform float uDofStrength;
uniform float uLongExposureMix;
uniform float uFilterMode; // 0=none, 1=cyber, 2=tokyo-film, 3=bw-noir, 4=warm-dawn
uniform float uTime;

out vec4 fragColor;

vec3 acesToneMap(vec3 x) {
  float a = 2.51;
  float b = 0.03;
  float c = 2.43;
  float d = 0.59;
  float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

void main() {
  vec2 center = vec2(0.5, 0.48);
  vec2 dir = vUv - center;
  float dist = length(dir);

  // Asphalt Speed Radial Motion Blur + Shockwave Chromatic Warp
  float shockBoost = uNitroMode > 3.5 ? 1.0 : 0.0;
  float blurAmt = (uSpeedNorm * 0.016 + shockBoost * 0.018 + uShockwavePulse * 0.024) * smoothstep(0.10, 0.72, dist);
  float caAmt = (uNitrousActive * 0.008 + shockBoost * 0.014 + uShockwavePulse * 0.022 + uSpeedNorm * 0.0025) * dist;

  vec3 accum = vec3(0.0);
  if (blurAmt > 0.0004 || uDofStrength > 0.01) {
    float coc = uDofStrength * smoothstep(0.12, 0.65, abs(vUv.y - 0.52));
    for (int i = 0; i < 6; i++) {
      float t = (float(i) - 2.5) * 0.45;
      vec2 offset = dir * (blurAmt * t) + vec2(coc * 0.006 * t, coc * 0.004 * sin(float(i)));
      float r = texture(uSceneTex, clamp(vUv - offset + dir * caAmt, 0.001, 0.999)).r;
      float g = texture(uSceneTex, clamp(vUv - offset, 0.001, 0.999)).g;
      float b = texture(uSceneTex, clamp(vUv - offset - dir * caAmt, 0.001, 0.999)).b;
      accum += vec3(r, g, b);
    }
    accum /= 6.0;
  } else {
    float r = texture(uSceneTex, clamp(vUv + dir * caAmt, 0.001, 0.999)).r;
    float g = texture(uSceneTex, vUv).g;
    float b = texture(uSceneTex, clamp(vUv - dir * caAmt, 0.001, 0.999)).b;
    accum = vec3(r, g, b);
  }

  // Long-exposure photo mode light trail blending
  if (uLongExposureMix > 0.01) {
    vec3 trail = texture(uAccumTex, vUv).rgb;
    accum = max(accum, trail * uLongExposureMix);
  }

  // Asphalt Shockwave expanding energy ring & peripheral energy tint
  if (uShockwavePulse > 0.01) {
    float ringR = (1.0 - uShockwavePulse) * 0.95;
    float ring = smoothstep(0.08, 0.0, abs(dist - ringR)) * uShockwavePulse;
    accum += vec3(0.95, 0.25, 1.0) * ring * 0.85;
  }
  if (uNitroMode > 0.5) {
    float edgeMask = smoothstep(0.32, 0.88, dist);
    vec3 nitroTint = uNitroMode > 3.5 ? vec3(0.88, 0.22, 1.0) :
                     uNitroMode > 2.5 ? vec3(1.0, 0.34, 0.08) :
                     uNitroMode > 1.5 ? vec3(0.0, 0.92, 1.0) :
                                        vec3(1.0, 0.82, 0.14);
    accum += nitroTint * edgeMask * (uNitroMode > 3.5 ? 0.22 : 0.10);
  }

  // Punchy HDR bloom lift on emissive peaks
  float luma = dot(accum, vec3(0.2126, 0.7152, 0.0722));
  if (luma > 0.68) {
    accum += (accum - 0.68) * 0.45;
  }

  accum *= uExposure;
  accum = acesToneMap(accum);

  // Photo filters
  if (uFilterMode > 0.5 && uFilterMode < 1.5) {
    // Cyber Neon
    accum = vec3(accum.r * 1.08, accum.g * 0.96, accum.b * 1.16);
  } else if (uFilterMode > 1.5 && uFilterMode < 2.5) {
    // Tokyo Film
    accum = mix(accum, accum * vec3(1.06, 1.02, 0.94) + vec3(0.01, 0.015, 0.03), 0.7);
  } else if (uFilterMode > 2.5 && uFilterMode < 3.5) {
    // Noir Mono
    float g = dot(accum, vec3(0.299, 0.587, 0.114));
    accum = vec3(g * 1.05);
  } else if (uFilterMode > 3.5) {
    // Warm Dawn
    accum *= vec3(1.12, 1.03, 0.92);
  }

  // Subtle peripheral vignette
  float vig = 1.0 - smoothstep(0.55, 1.05, dist * 1.18) * 0.28;
  fragColor = vec4(accum * vig, 1.0);
}
