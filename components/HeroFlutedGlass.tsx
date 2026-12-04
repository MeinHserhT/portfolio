'use client';

import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { computeRealClockAngles, type EyeRegionBounds } from '@/lib/hero-eye-contract';
import { createHeroEyeRenderer } from '@/lib/hero-eye-renderer';
import {
  LIQUID_GLASS_SETTLE_EPS,
  clampNum,
  computeDropletKinematics,
  computeDropletRadiusNorm,
  computeDropletRadiusPx,
  computeEyeRevealIntensity,
  computeInteractiveDamping,
  computeStageActivation,
  computeTargetGaze,
  createClockWarpState,
  isClockWarpActive,
  isInteractiveTarget,
  isLensVisuallyActive,
  isLiquidGlassSettled,
  isPointerOverPupilZone,
  smoothstepNum,
  stepClockWarpState,
} from '@/lib/hero-liquid-glass';

export interface HeroFlutedGlassProps {
  sectionRef: React.RefObject<HTMLElement | null>;
}

type RendererKind = 'webgl2' | 'webgl1' | 'canvas2d';

interface UniformState {
  width: number;
  height: number;
  cssWidth: number;
  focalX: number;
  focalY: number;
  entrance: number;
  tilt: number;
  scroll: number;
  pulse: number;
  pulsePhase: number;
  pulseOriginX: number;
  pulseOriginY: number;
  lightMode: number;
  reedCount: number;
  mobile: number;
  eyeCanvas: HTMLCanvasElement;
  eyeBounds: EyeRegionBounds;
  eyeReady: boolean;
  eyeDirty: boolean;
  lensX: number;
  lensY: number;
  lensRadius: number;
  lensStrength: number;
  lensStretch: number;
  lensStretchDirX: number;
  lensStretchDirY: number;
  lensWobbleAmp: number;
  lensWobblePhase: number;
}

interface GlassRenderer {
  kind: RendererKind;
  isSoftware: boolean;
  render: (u: UniformState) => void;
  dispose: () => void;
}

const SWEEP_DURATION_S = 2.5;
const PULSE_DURATION_S = 0.88;

const VERT_WEBGL2 = `#version 300 es
in vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_BODY = `
uniform vec2 uResolution;
uniform vec2 uFocal;
uniform vec4 uStageParams;     // x: entrance, y: tilt, z: scroll, w: lightMode
uniform vec4 uGlassParams;     // x: reedCount, y: mobile, z: eyeReady, w: unused
uniform vec4 uPulseParams;     // x: originX, y: originY, z: pulseAmp, w: pulsePhase
uniform vec4 uEyeBounds;       // x, y, width, height (CSS top-left normalized [0..1])
uniform vec4 uLensGeom;        // x: lensX, y: lensY, z: radiusNormH, w: strength
uniform vec4 uLensKinematics;  // x: stretchDirX, y: stretchDirY, z: stretch, w: wobbleAmp
uniform float uLensWobblePhase;
uniform sampler2D uEyeTex;

float sq(float x) {
  return x * x;
}

vec3 evalField(vec2 p, vec2 focal, float ax, float tilt, float scroll, float pulse) {
  vec2 d = p - focal;
  vec2 da = vec2(d.x * ax, d.y);

  // Diagonal architectural chamfer aligned with the studio identity motif
  float theta = 0.59 + tilt * 0.12 + scroll * 0.08;
  float c = cos(theta);
  float s = sin(theta);

  float dPerp = da.x * c + da.y * s;
  float dAlong = -da.x * s + da.y * c;

  // Subtle volumetric optical bend deep behind the ribbed glass
  float curve = sin(dAlong * 2.3 - scroll * 1.15) * 0.022;
  float bladeDist = dPerp - curve;

  float bladeEnv = exp(-sq((dAlong + 0.03) / (0.58 + pulse * 0.10)));

  // 1. Primary Signal Vermilion architectural light aperture
  float coreW = 0.028 + pulse * 0.014;
  float core = exp(-sq(bladeDist / coreW)) * bladeEnv;

  // 2. Asymmetric internal vermilion scatter (sharper shadow edge, luminous open flank)
  float glowW = bladeDist > 0.0 ? (0.145 + pulse * 0.045) : (0.068 + pulse * 0.022);
  float glow = exp(-sq(bladeDist / glowW)) * exp(-sq((dAlong - 0.02) / 0.72));

  // Secondary caustic vermilion glint refracted off the adjacent plane
  float caustic =
    exp(-sq((bladeDist - 0.165) / 0.082)) *
    exp(-sq((dAlong + 0.11) / 0.46)) * 0.34;

  // 3. Cool architectural silver / slate sculptural counter-planes
  float silverRim =
    smoothstep(-0.22, -0.02, bladeDist) *
    (1.0 - smoothstep(0.01, 0.20, bladeDist)) *
    bladeEnv;
  float silverUpper =
    exp(-sq((bladeDist + 0.115) / 0.135)) *
    exp(-sq((dAlong + 0.16) / 0.68));
  float silverLower =
    exp(-sq((bladeDist - 0.265) / 0.165)) *
    exp(-sq((dAlong - 0.18) / 0.62)) * 0.68;

  float silver = clamp(silverUpper * 0.88 + silverLower + silverRim * 0.24, 0.0, 1.3);

  return vec3(
    core * (1.0 + pulse * 0.42),
    clamp(glow + caustic, 0.0, 1.25),
    silver
  );
}

vec3 sampleEye(vec2 pUv, float eyeReady, float lightMode) {
  vec3 voidCol = mix(vec3(0.0118, 0.0275, 0.0627), vec3(0.0196, 0.0314, 0.0627), lightMode);
  if (eyeReady < 0.5) return voidCol;

  vec2 eUv = (pUv - uEyeBounds.xy) / max(uEyeBounds.zw, vec2(0.0001));
  float inX = smoothstep(0.0, 0.035, eUv.x) * (1.0 - smoothstep(0.965, 1.0, eUv.x));
  float inY = smoothstep(0.0, 0.035, eUv.y) * (1.0 - smoothstep(0.965, 1.0, eUv.y));
  float inside = inX * inY;
  if (inside <= 0.001) return voidCol;

  vec3 texCol = sampleTex2D(uEyeTex, clamp(eUv, vec2(0.002), vec2(0.998))).rgb;
  return mix(voidCol, texCol, inside);
}

vec4 computeGlassColor(vec2 fragCoord) {
  // CSS top-left normalized UV: uv.y = 0 at top, uv.y = 1 at bottom
  vec2 uv = vec2(fragCoord.x / uResolution.x, 1.0 - fragCoord.y / uResolution.y);
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float ax = min(aspect, 1.85);

  float uEntrance = uStageParams.x;
  float uTilt = uStageParams.y;
  float uScroll = uStageParams.z;
  float uLightMode = uStageParams.w;

  float uReedCount = uGlassParams.x;
  float uMobile = uGlassParams.y;
  float uEyeReady = uGlassParams.z;

  vec2 uPulseOrigin = uPulseParams.xy;
  float uPulse = uPulseParams.z;
  float uPulsePhase = uPulseParams.w;

  vec2 uLensPos = uLensGeom.xy;
  float uLensRadius = max(uLensGeom.z, 0.0001);
  float uLensStrength = uLensGeom.w;

  vec2 stretchDir = uLensKinematics.xy;
  float stretchAmt = uLensKinematics.z;
  float wobbleAmp = uLensKinematics.w;

  // --- Liquid Glass Droplet Geometry (computed only inside active droplet envelope) ---
  float r = 10.0;
  vec2 radDir = vec2(0.0, -1.0);
  float lensWeight = 0.0;
  float coreOpen = 0.0;
  float portalCore = 0.0;
  float meniscusRim = 0.0;
  vec2 magOffsetUv = vec2(0.0);
  vec2 meniscusShiftUv = vec2(0.0);

  if (uLensStrength > 0.001) {
    vec2 dLens = vec2((uv.x - uLensPos.x) * aspect, uv.y - uLensPos.y);
    float maxBound = uLensRadius * (1.0 + stretchAmt + wobbleAmp) * 1.32;
    if (abs(dLens.x) < maxBound && abs(dLens.y) < maxBound) {
      float along = dot(dLens, stretchDir);
      vec2 perp = dLens - stretchDir * along;
      float sLong = 1.0 + stretchAmt;
      float sShort = 1.0 / sqrt(max(0.5, sLong));
      vec2 dDeformed = stretchDir * (along / sLong) + perp / sShort;

      float dLen = length(dDeformed);
      if (dLen < uLensRadius * 1.35) {
        radDir = dLen > 0.0001 ? dDeformed / dLen : vec2(0.0, -1.0);
        float deformedRadius = uLensRadius;
        if (wobbleAmp > 0.0005 && dLen > 0.0001) {
          float thetaLens = atan(dDeformed.y, dDeformed.x);
          float harmonic =
            sin(thetaLens * 3.0 - uLensWobblePhase) * 0.54 +
            cos(thetaLens * 5.0 + uLensWobblePhase * 1.35) * 0.30 +
            sin(thetaLens * 2.0 + uLensWobblePhase * 0.72) * 0.16;
          deformedRadius = uLensRadius * (1.0 + harmonic * wobbleAmp);
        }
        r = dLen / max(deformedRadius, 0.0001);

        // Spatial protection keeping left desktop typography & mobile <h1> completely clean
        float deskLensGuard = smoothstep(0.32, 0.44, uv.x) * smoothstep(0.025, 0.085, uv.y);
        float mobLensGuard = (1.0 - smoothstep(0.29, 0.36, uv.y)) * smoothstep(0.04, 0.14, uv.x);
        float lensGuard = mix(deskLensGuard, mobLensGuard, uMobile);
        lensWeight = uLensStrength * lensGuard * uEntrance;

        // Snell's-law liquid glass refraction profile across dome & meniscus rim
        coreOpen = smoothstep(0.22, 0.84, lensWeight);
        portalCore = (1.0 - smoothstep(0.64, 0.94, r)) * coreOpen;
        meniscusRim = smoothstep(0.58, 0.85, r) * (1.0 - smoothstep(0.92, 1.07, r)) * lensWeight;
        float outerMeniscusBend =
          smoothstep(0.84, 0.98, r) * (1.0 - smoothstep(0.98, 1.18, r)) * lensWeight;

        // Convex lens gentle magnification inside core + steep radial meniscus refraction at rim
        float domeMag = smoothstep(1.02, 0.22, r) * 0.105 * coreOpen;
        magOffsetUv = (-dDeformed * domeMag) / vec2(aspect, 1.0);
        meniscusShiftUv =
          (-radDir * (0.044 * meniscusRim + 0.017 * outerMeniscusBend)) / vec2(aspect, 1.0);
      }
    }
  }

  // Damped click/tap expanding liquid optical ring harmonized with the lens
  float distPulse = 0.0;
  float ringEnv = 0.0;
  float ripple = 0.0;
  vec2 pulseShiftUv = vec2(0.0);
  if (uPulse > 0.001) {
    vec2 dPulseIso = vec2((uv.x - uPulseOrigin.x) * aspect, uv.y - uPulseOrigin.y);
    distPulse = length(dPulseIso);
    vec2 pulseDir = distPulse > 0.0001 ? dPulseIso / distPulse : vec2(1.0, 0.0);
    float ringFront = uPulsePhase * 0.046;
    ringEnv = exp(-sq((distPulse - ringFront) / 0.064));
    float ringWave = ringEnv * sin((distPulse - ringFront) * 34.0) * uPulse;
    ripple = sin(distPulse * 14.0 - uPulsePhase) * exp(-distPulse * 2.8) * uPulse + ringWave * 0.55;
    pulseShiftUv = (pulseDir * ringWave * 0.012) / vec2(aspect, 1.0);
  }

  // Clean left-side text clearing into pure --bg (desktop) and upper-band confinement (mobile)
  float deskFieldMask = smoothstep(0.32, 0.66, uv.x);
  float deskVermMask = smoothstep(0.38, 0.66, uv.x);

  // On mobile (< 640px), h1 starts around uv.y ~ 0.33; confine bright glass strictly above it
  float mobUpperField = 1.0 - smoothstep(0.24, 0.37, uv.y);
  float mobUpperVerm = 1.0 - smoothstep(0.20, 0.33, uv.y);
  float mobFieldMask = mobUpperField * smoothstep(0.08, 0.44, uv.x);
  float mobVermMask = mobUpperVerm * smoothstep(0.14, 0.48, uv.x);

  float fieldMask = mix(deskFieldMask, mobFieldMask, uMobile);
  float vermMask = mix(deskVermMask, mobVermMask, uMobile);

  // Soft top clearance behind TopNav and bottom dissolve into section hairline
  float topGuard = mix(
    mix(0.42, 1.0, smoothstep(0.0, 0.13, uv.y)),
    mix(0.68, 1.0, smoothstep(0.0, 0.09, uv.y)),
    uMobile
  );
  float bottomGuard = 1.0 - smoothstep(0.86, 1.0, uv.y);
  float edgeGuard = topGuard * mix(0.28, 1.0, bottomGuard);

  fieldMask *= edgeGuard * uEntrance;
  vermMask *= edgeGuard * uEntrance;

  // Palette anchors
  vec3 darkBg = vec3(0.0431, 0.0549, 0.0667);
  vec3 darkSilverHi = vec3(0.7686, 0.8039, 0.8392);
  vec3 darkVermMid = vec3(0.9098, 0.2902, 0.1529);
  vec3 darkVermCore = vec3(1.0000, 0.4784, 0.3216);
  vec3 lightBg = vec3(0.9686, 0.9725, 0.9804);
  vec3 lightVermDeep = vec3(0.7686, 0.2039, 0.0784);
  vec3 lightSpec = vec3(1.0000, 1.0000, 1.0000);

  // Fast early-out over clean typography negative space (skips all fluted & lighting math)
  if (fieldMask <= 0.0005 && lensWeight <= 0.001 && uPulse <= 0.004) {
    return vec4(uLightMode < 0.5 ? darkBg : lightBg, 1.0);
  }

  vec3 flutedCol = uLightMode < 0.5 ? darkBg : lightBg;
  if (portalCore < 0.995) {
    // Bend the vertical architectural glass flutes physically around the liquid meniscus
    vec2 uvFlute = uv + meniscusShiftUv * 0.88;
    float fluteCoord = uvFlute.x * uReedCount;
    float fluteIdx = floor(fluteCoord);
    float phase = fract(fluteCoord);

    float angle = (phase - 0.5) * 3.14159265;
    float nx = sin(angle);
    float nz = sqrt(max(0.06, 1.0 - nx * nx));

    // Melt vertical glass reed refraction smoothly inside the liquid portal core
    float fluteKeep = clamp(1.0 - portalCore * 0.96, 0.0, 1.0);

    // Subtle per-flute index variance for authentic cast architectural glass (mediump-safe)
    float fluteHash = fract(sin(mod(fluteIdx, 128.0) * 12.9898 + 1.37) * 437.5453) - 0.5;

    // Stepped cylindrical refraction + curved horizontal bending
    float reedCenter = (fluteIdx + 0.5) / uReedCount;
    float steppedX = mix(uvFlute.x, reedCenter, 0.44 * fluteKeep);
    float refractAmp = (0.044 + uPulse * 0.015) * (1.0 + fluteHash * 0.14) * fluteKeep;
    float refX = steppedX + nx * refractAmp + ripple * 0.014;
    float refY = uvFlute.y + (1.0 - nz) * 0.014 * fluteKeep + uScroll * 0.13 + ripple * 0.008;

    // Tight warm-to-cool optical dispersion strictly within palette (zero rainbow)
    float disp = nx * (0.0085 + uPulse * 0.003) * fluteKeep;
    vec3 fieldWarm = evalField(vec2(refX + disp, refY), uFocal, ax, uTilt, uScroll, uPulse);
    vec3 fieldMid = evalField(vec2(refX, refY), uFocal, ax, uTilt, uScroll, uPulse);
    vec3 fieldCool = evalField(vec2(refX - disp, refY), uFocal, ax, uTilt, uScroll, uPulse);

    float vermCore = mix(fieldMid.x, fieldWarm.x, 0.65);
    float vermGlow = mix(fieldMid.y, fieldWarm.y, 0.55);
    float silver = mix(fieldMid.z, fieldCool.z, 0.62);

    // Micro-Fresnel, grazing specular catchlights, and recessed reed grooves
    float fresnel = pow(max(0.0001, 1.0 - nz), 2.2) * fluteKeep;
    float specShoulder =
      (exp(-sq((phase - 0.16) / 0.048)) +
        exp(-sq((phase - 0.85) / 0.042)) * 0.62) *
      fluteKeep;
    float groove = (smoothstep(0.11, 0.0, phase) + smoothstep(0.89, 1.0, phase)) * fluteKeep;
    float cylShade = mix(0.5, nx * 0.5 + 0.5, fluteKeep);

    // Subtle Idle Eye Silhouette Hint (~10-15% refracted organically through vertical flutes at rest)
    float idleDeskMask = smoothstep(0.40, 0.60, uv.x);
    float idleMobMask = (1.0 - smoothstep(0.20, 0.33, uv.y)) * smoothstep(0.16, 0.42, uv.x);
    float idleHintMask = mix(idleDeskMask, idleMobMask, uMobile) * edgeGuard * uEntrance * fluteKeep;

    if (uLightMode < 0.5) {
      // --- Dark Studio Palette (#0B0E11, #E84A27 / #FF7A52, #8FA1B3 / #C4CDD6) ---
      vec3 darkGlassBody = vec3(0.0784, 0.1020, 0.1255);
      vec3 darkSilver = vec3(0.5608, 0.6314, 0.7020);

      float darkPresence = fieldMask * (0.34 + 0.66 * clamp(silver + vermGlow, 0.0, 1.0));
      vec3 colDark = mix(darkBg, darkGlassBody, fieldMask * (0.28 + 0.22 * cylShade));
      colDark += darkSilver * silver * fieldMask * (0.34 + 0.24 * nz);
      colDark += darkVermMid * vermGlow * vermMask * (0.68 + 0.22 * nz);
      colDark += darkVermCore * vermCore * vermMask * (0.96 + 0.28 * (1.0 - groove));

      float darkLocalLight = clamp(vermGlow * 1.10 + vermCore * 1.40 + silver * 0.75, 0.0, 1.40);
      vec3 darkSpecTint = mix(
        darkSilverHi,
        darkVermCore,
        clamp(vermGlow * 0.85 + vermCore, 0.0, 0.72)
      );
      colDark += darkSpecTint * specShoulder * darkLocalLight * fieldMask * 0.36;
      colDark +=
        mix(darkSilver, darkVermMid, clamp(vermGlow, 0.0, 0.60)) *
        fresnel *
        darkLocalLight *
        fieldMask *
        0.16;
      colDark *= 1.0 - groove * darkPresence * 0.42;

      if (idleHintMask > 0.002) {
        vec3 eyeFluted = sampleEye(vec2(refX, refY), uEyeReady, 0.0);
        vec3 eyeFluteGlow = max(eyeFluted - vec3(0.018, 0.030, 0.062), vec3(0.0));
        float eyeRedEnergy = clamp(eyeFluteGlow.r * 1.25 - eyeFluteGlow.g * 0.15, 0.0, 1.0);
        float eyeGoldEnergy = clamp(
          min(eyeFluteGlow.r, eyeFluteGlow.g * 1.25) - eyeFluteGlow.b * 0.55,
          0.0,
          1.0
        );
        float eyeLuma = dot(eyeFluteGlow, vec3(0.42, 0.34, 0.24));
        colDark = mix(
          colDark,
          colDark * 0.82 + eyeFluted * 1.04,
          0.25 * idleHintMask * (0.38 + 0.62 * eyeLuma)
        );
        colDark += vec3(0.95, 0.27, 0.18) * eyeRedEnergy * idleHintMask * (0.17 * (1.0 - groove * 0.42));
        colDark += vec3(1.00, 0.76, 0.34) * eyeGoldEnergy * idleHintMask * (0.24 * (1.0 - groove * 0.35));
      }
      flutedCol = colDark;
    } else {
      // --- Light Studio Palette (#F7F8FA, #C43414 / #E04F2B, #8A97A6 / #DCE3EC) ---
      vec3 lightGlassTint = vec3(0.9176, 0.9333, 0.9529);
      vec3 lightSlateShadow = vec3(0.5412, 0.5922, 0.6510);
      vec3 lightSlateGroove = vec3(0.6902, 0.7373, 0.7882);
      vec3 lightVermBright = vec3(0.8784, 0.3098, 0.1686);

      vec3 colLight = mix(lightBg, lightGlassTint, fieldMask * (0.34 + 0.30 * (1.0 - cylShade)));
      colLight = mix(colLight, lightSlateShadow, clamp(silver * fieldMask * 0.36, 0.0, 0.42));
      colLight = mix(colLight, lightVermDeep, clamp(vermGlow * vermMask * 0.58, 0.0, 0.68));
      colLight = mix(colLight, lightVermBright, clamp(vermCore * vermMask * 0.84, 0.0, 0.88));

      float lightPresence = fieldMask * (0.32 + 0.68 * clamp(silver + vermGlow, 0.0, 1.0));
      colLight = mix(colLight, lightSlateGroove, groove * lightPresence * 0.44);

      float lightLocal = clamp(0.28 + silver * 0.72 + vermGlow * 0.85 + vermCore, 0.0, 1.40);
      colLight = mix(colLight, lightSpec, clamp(specShoulder * lightLocal * fieldMask * 0.62, 0.0, 0.72));
      colLight = mix(colLight, lightSpec, clamp(fresnel * fieldMask * 0.24, 0.0, 0.32));

      if (idleHintMask > 0.002) {
        vec3 eyeFluted = sampleEye(vec2(refX, refY), uEyeReady, 1.0);
        vec3 eyeFluteGlow = max(eyeFluted - vec3(0.018, 0.030, 0.062), vec3(0.0));
        float eyeRedEnergy = clamp(eyeFluteGlow.r * 1.25 - eyeFluteGlow.g * 0.15, 0.0, 1.0);
        float eyeGoldEnergy = clamp(
          min(eyeFluteGlow.r, eyeFluteGlow.g * 1.25) - eyeFluteGlow.b * 0.55,
          0.0,
          1.0
        );
        float eyeLuma = dot(eyeFluteGlow, vec3(0.42, 0.34, 0.24));
        vec3 lightHintTint = mix(
          vec3(0.26, 0.32, 0.44),
          mix(lightVermDeep, vec3(0.86, 0.52, 0.12), clamp(eyeGoldEnergy * 1.6, 0.0, 0.78)),
          clamp((eyeRedEnergy + eyeGoldEnergy) * 1.4, 0.0, 1.0)
        );
        colLight = mix(
          colLight,
          lightHintTint,
          clamp((eyeLuma * 0.23 + eyeGoldEnergy * 0.14) * idleHintMask, 0.0, 0.26)
        );
      }
      flutedCol = colLight;
    }
  }

  // --- Liquid Glass Droplet Portal Composite (Snell's Law + Palette-Locked Dispersion + Fresnel) ---
  vec3 col = flutedCol;
  if (lensWeight > 0.002 && r < 1.28) {
    vec2 lightDir = normalize(vec2(-0.68, -0.73));

    if (portalCore > 0.001) {
      vec2 eyeSampleUv = uv + magOffsetUv + meniscusShiftUv * 1.18 + pulseShiftUv;
      vec3 eyeMid = sampleEye(eyeSampleUv, uEyeReady, uLightMode);
      vec3 eyeLensCol = eyeMid;

      // Palette-locked radial chromatic rim split strictly along the meniscus edge (zero rainbow)
      if (meniscusRim > 0.01) {
        vec2 dispVec = (radDir * (0.0095 * meniscusRim + 0.0025 * uPulse)) / vec2(aspect, 1.0);
        vec3 eyeWarm = sampleEye(eyeSampleUv + dispVec, uEyeReady, uLightMode);
        vec3 eyeCool = sampleEye(eyeSampleUv - dispVec, uEyeReady, uLightMode);
        eyeLensCol = vec3(
          mix(eyeMid.r, eyeWarm.r, 0.66 * meniscusRim),
          eyeMid.g,
          mix(eyeMid.b, eyeCool.b, 0.60 * meniscusRim)
        );
      }

      // Architectural obsidian cutaway chamber floor (deep #090C12 recess in Light Mode)
      vec3 obsidianRecess = uLightMode < 0.5
        ? vec3(0.0196, 0.0275, 0.0471)
        : vec3(0.0353, 0.0471, 0.0706);
      vec3 portalContent = max(obsidianRecess * 0.55, eyeLensCol * (uLightMode < 0.5 ? 1.03 : 1.08));

      // Recessed inner architectural bevel shadow hugging the droplet rim
      float innerBevel = smoothstep(0.72, 0.94, r) * (1.0 - smoothstep(0.95, 1.05, r));
      portalContent *= 1.0 - innerBevel * (uLightMode < 0.5 ? 0.24 : 0.38) * coreOpen;

      // Subtle convex glass dome surface sheen (upper-left soft optical reflection)
      float domeDot = clamp(dot(radDir, lightDir), 0.0, 1.0);
      float domeSheen =
        smoothstep(0.20, 0.72, r) *
        (1.0 - smoothstep(0.72, 0.95, r)) *
        pow(max(0.0001, domeDot), 2.5);
      portalContent +=
        (uLightMode < 0.5 ? darkSilverHi : lightSpec) *
        domeSheen *
        (uLightMode < 0.5 ? 0.055 : 0.10) *
        coreOpen;

      // Blend melted liquid optical window smoothly over the refracted fluted curtain
      col = mix(flutedCol, portalContent, portalCore);
    }

    // Smooth gain tapering damped CTA meniscus quietly while preserving full crisp rim on stage hover
    float rimGain = lensWeight * smoothstep(0.06, 0.55, lensWeight);

    // Outer meniscus contact shadow grounding the raised liquid glass bead
    float outerShadow = exp(-sq((r - 1.030) / 0.062)) * rimGain;
    col = mix(
      col,
      uLightMode < 0.5 ? vec3(0.012, 0.018, 0.028) : vec3(0.42, 0.48, 0.56),
      outerShadow * (uLightMode < 0.5 ? 0.34 : 0.28)
    );

    // Crisp jewel-like Fresnel specular catchlight arcs & palette-locked vermilion/silver caustic rim
    float rimThin = exp(-sq((r - 0.948) / 0.021)) * rimGain;
    float rimWide = exp(-sq((r - 0.922) / 0.075)) * rimGain;

    float upperLeftArc = pow(max(0.0001, clamp(dot(radDir, lightDir), 0.0, 1.0)), 2.4);
    float lowerRightArc = pow(max(0.0001, clamp(dot(radDir, -lightDir), 0.0, 1.0)), 2.2);
    float tightGlint = pow(
      max(0.0001, clamp(dot(radDir, normalize(vec2(-0.74, -0.67))), 0.0, 1.0)),
      8.0
    );

    if (uLightMode < 0.5) {
      // Dark Mode meniscus: sleek cool silver Fresnel arc + Signal Vermilion lower-right caustic
      vec3 rimDark =
        darkSilverHi * (rimThin * (0.20 + 0.44 * upperLeftArc) + rimThin * tightGlint * 0.36) +
        mix(darkVermMid, darkVermCore, 0.55) *
          (rimWide * (0.10 + 0.36 * lowerRightArc) + rimThin * lowerRightArc * 0.34);
      col += rimDark;
    } else {
      // Light Mode meniscus: crisp pure-white Fresnel arc + calibrated #C43414 vermilion bevel
      col = mix(col, lightVermDeep, clamp(rimThin * (0.22 + 0.58 * lowerRightArc) + rimWide * 0.14 * lowerRightArc, 0.0, 0.78));
      col = mix(col, lightSpec, clamp(rimThin * (0.36 + 0.58 * upperLeftArc) + rimThin * tightGlint * 0.48, 0.0, 0.94));
    }
  }

  // Harmonized tap/click expanding liquid ring specular glint
  if (uPulse > 0.004) {
    float ringSpec = ringEnv * exp(-distPulse * 1.45) * uPulse * fieldMask;
    vec3 pulseTint = uLightMode < 0.5
      ? mix(darkSilverHi, darkVermCore, 0.55)
      : mix(lightSpec, lightVermDeep, 0.45);
    col += pulseTint * ringSpec * (uLightMode < 0.5 ? 0.28 : 0.18);
  }

  // Static architectural frosted-glass micro-grain (mediump-safe Interleaved Gradient Noise)
  float grain =
    (fract(52.9829189 * fract(dot(fragCoord, vec2(0.06711056, 0.00583715)))) - 0.5) * 0.014;
  col += grain * max(fieldMask, portalCore * 0.35);

  return vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const FRAG_WEBGL2 = `#version 300 es
precision highp float;
#define sampleTex2D(tex, uv) texture(tex, uv)
${FRAG_BODY}
out vec4 fragColor;
void main() {
  fragColor = computeGlassColor(gl_FragCoord.xy);
}
`;

const VERT_WEBGL1 = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_WEBGL1 = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
#define sampleTex2D(tex, uv) texture2D(tex, uv)
${FRAG_BODY}
void main() {
  gl_FragColor = computeGlassColor(gl_FragCoord.xy);
}
`;

function easeOutExpNormalized(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const k = 5.2;
  return (1 - Math.exp(-k * t)) / (1 - Math.exp(-k));
}

function computeReedCount(cssWidth: number): number {
  return clampNum(Math.round(16 + (cssWidth / 1440) * 34), 22, 56);
}

function getRestingFocal(isMobile: boolean): [number, number] {
  return isMobile ? [0.76, 0.15] : [0.76, 0.46];
}

function compileShader(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const parts: string[] = [];
    const rendererParam = gl.getParameter(gl.RENDERER);
    if (typeof rendererParam === 'string') parts.push(rendererParam);
    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    if (debugExt) {
      const unmasked = gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL);
      if (typeof unmasked === 'string') parts.push(unmasked);
    }
    return /swiftshader|llvmpipe|softpipe|software|microsoft basic render|mesa offscreen/i.test(
      parts.join(' ')
    );
  } catch {
    return false;
  }
}

function createWebGLRenderer(
  canvas: HTMLCanvasElement,
  preferWebGL2: boolean
): GlassRenderer | null {
  const opts: WebGLContextAttributes = {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  };

  const gl = preferWebGL2
    ? (canvas.getContext('webgl2', opts) as WebGL2RenderingContext | null)
    : ((canvas.getContext('webgl', opts) ||
        canvas.getContext('experimental-webgl', opts)) as WebGLRenderingContext | null);

  if (!gl) return null;

  const isSoftware = detectSoftwareWebGL(gl);

  const vs = compileShader(gl, gl.VERTEX_SHADER, preferWebGL2 ? VERT_WEBGL2 : VERT_WEBGL1);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, preferWebGL2 ? FRAG_WEBGL2 : FRAG_WEBGL1);
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs);
    if (fs) gl.deleteShader(fs);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);

  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  const buffer = gl.createBuffer();
  const eyeTex = gl.createTexture();
  if (!buffer || !eyeTex) {
    if (buffer) gl.deleteBuffer(buffer);
    if (eyeTex) gl.deleteTexture(eyeTex);
    gl.deleteProgram(program);
    return null;
  }

  // Single oversized triangle covering the entire clip space
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

  // Configure NPOT-safe LINEAR + CLAMP_TO_EDGE texture for WebGL1 & WebGL2 parity
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, eyeTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

  let uploadedTexW = 0;
  let uploadedTexH = 0;

  const posLoc = gl.getAttribLocation(program, 'aPos');
  const locs = {
    uResolution: gl.getUniformLocation(program, 'uResolution'),
    uFocal: gl.getUniformLocation(program, 'uFocal'),
    uStageParams: gl.getUniformLocation(program, 'uStageParams'),
    uGlassParams: gl.getUniformLocation(program, 'uGlassParams'),
    uPulseParams: gl.getUniformLocation(program, 'uPulseParams'),
    uEyeBounds: gl.getUniformLocation(program, 'uEyeBounds'),
    uLensGeom: gl.getUniformLocation(program, 'uLensGeom'),
    uLensKinematics: gl.getUniformLocation(program, 'uLensKinematics'),
    uLensWobblePhase: gl.getUniformLocation(program, 'uLensWobblePhase'),
    uEyeTex: gl.getUniformLocation(program, 'uEyeTex'),
  };

  return {
    kind: preferWebGL2 ? 'webgl2' : 'webgl1',
    isSoftware,
    render(u: UniformState) {
      if (gl.isContextLost()) return;
      gl.viewport(0, 0, u.width, u.height);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      if (posLoc >= 0) {
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
      }

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, eyeTex);

      const eyeW = u.eyeCanvas.width;
      const eyeH = u.eyeCanvas.height;
      const canUpload = u.eyeReady && eyeW > 0 && eyeH > 0;
      if (canUpload) {
        const sizeChanged = uploadedTexW !== eyeW || uploadedTexH !== eyeH;
        if (sizeChanged || u.eyeDirty) {
          // uv.y is already CSS top-left (0 = top), so UNPACK_FLIP_Y_WEBGL MUST stay false (0)
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
          if (sizeChanged) {
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, u.eyeCanvas);
            uploadedTexW = eyeW;
            uploadedTexH = eyeH;
          } else {
            gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, u.eyeCanvas);
          }
        }
      }

      gl.uniform2f(locs.uResolution, u.width, u.height);
      gl.uniform2f(locs.uFocal, u.focalX, u.focalY);
      gl.uniform4f(locs.uStageParams, u.entrance, u.tilt, u.scroll, u.lightMode);
      gl.uniform4f(
        locs.uGlassParams,
        u.reedCount,
        u.mobile,
        canUpload && uploadedTexW > 0 ? 1 : 0,
        0
      );
      gl.uniform4f(locs.uPulseParams, u.pulseOriginX, u.pulseOriginY, u.pulse, u.pulsePhase);
      gl.uniform4f(
        locs.uEyeBounds,
        u.eyeBounds.x,
        u.eyeBounds.y,
        u.eyeBounds.width,
        u.eyeBounds.height
      );
      gl.uniform4f(locs.uLensGeom, u.lensX, u.lensY, u.lensRadius, u.lensStrength);
      gl.uniform4f(
        locs.uLensKinematics,
        u.lensStretchDirX,
        u.lensStretchDirY,
        u.lensStretch,
        u.lensWobbleAmp
      );
      gl.uniform1f(locs.uLensWobblePhase, u.lensWobblePhase);
      gl.uniform1i(locs.uEyeTex, 0);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
      // Pace CPU-bound software WebGL (SwiftShader/llvmpipe) to prevent GPU command-queue backlog
      if (isSoftware) {
        gl.finish();
      }
    },
    dispose() {
      if (!gl.isContextLost()) {
        gl.bindBuffer(gl.ARRAY_BUFFER, null);
        gl.bindTexture(gl.TEXTURE_2D, null);
        gl.deleteTexture(eyeTex);
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
      }
    },
  };
}

function createCanvas2DRenderer(canvas: HTMLCanvasElement): GlassRenderer | null {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return null;

  return {
    kind: 'canvas2d',
    isSoftware: true,
    render(u: UniformState) {
      const w = u.width;
      const h = u.height;
      if (w <= 0 || h <= 0) return;

      const isLight = u.lightMode > 0.5;
      const isMobile = u.mobile > 0.5;
      const bgHex = isLight ? '#F7F8FA' : '#0B0E11';

      ctx.fillStyle = bgHex;
      ctx.fillRect(0, 0, w, h);

      const reeds = u.reedCount;
      const reedW = w / reeds;
      const reedH = isMobile ? Math.ceil(h * 0.37) : h;
      const aspect = w / Math.max(h, 1);
      const ax = Math.min(aspect, 1.85);
      const theta = 0.59 + u.tilt * 0.12 + u.scroll * 0.08;
      const cosA = Math.cos(theta);
      const sinA = Math.sin(theta);

      const minU = isMobile ? 0.1 : 0.3;

      for (let i = 0; i < reeds; i += 1) {
        const uCenter = (i + 0.5) / reeds;
        if (uCenter < minU) continue;

        const rx = i * reedW;
        const drawW = reedW + 0.75;

        // Deterministic per-flute optical index variance
        const hash = Math.sin(i * 91.7 + 13.37) * 43758.5453;
        const fluteHash = hash - Math.floor(hash) - 0.5;

        const dx = (uCenter - u.focalX) * ax;
        const yBlade = u.focalY - (dx * cosA) / sinA - u.scroll * 0.13 + fluteHash * 0.018;

        const dAlong = -dx * sinA + (yBlade - u.focalY) * cosA;
        const bladeEnv = Math.exp(-Math.pow((dAlong + 0.03) / (0.62 + u.pulse * 0.12), 2));

        const pulseDist = Math.hypot((uCenter - u.pulseOriginX) * ax, yBlade - u.pulseOriginY);
        const ripple =
          Math.sin(pulseDist * 14.0 - u.pulsePhase) * Math.exp(-pulseDist * 2.8) * u.pulse;

        const horizMask = isMobile
          ? smoothstepNum(0.12, 0.58, uCenter)
          : smoothstepNum(0.32, 0.66, uCenter);
        const vermHoriz = isMobile
          ? smoothstepNum(0.18, 0.6, uCenter)
          : smoothstepNum(0.38, 0.66, uCenter);

        const mask = horizMask * u.entrance;
        const vMask = vermHoriz * u.entrance;
        if (mask <= 0.004) continue;

        const yCenterPx = (yBlade + ripple * 0.04) * h;
        const beamSpan = h * (0.64 + u.pulse * 0.12);
        const grad = ctx.createLinearGradient(rx, yCenterPx - beamSpan, rx, yCenterPx + beamSpan);

        const vermStrength = clampNum((0.68 + u.pulse * 0.26) * bladeEnv * vMask, 0, 0.95);
        const coreStrength = clampNum((0.88 + u.pulse * 0.28) * bladeEnv * vMask, 0, 0.98);
        const silverStrength = clampNum(0.44 * mask, 0, 0.65);

        if (isLight) {
          grad.addColorStop(0.0, `rgba(234, 239, 243, ${(0.28 * mask).toFixed(3)})`);
          grad.addColorStop(0.24, `rgba(138, 151, 166, ${(silverStrength * 0.56).toFixed(3)})`);
          grad.addColorStop(0.41, `rgba(196, 52, 20, ${(vermStrength * 0.28).toFixed(3)})`);
          grad.addColorStop(0.5, `rgba(224, 79, 43, ${(coreStrength * 0.84).toFixed(3)})`);
          grad.addColorStop(0.62, `rgba(196, 52, 20, ${(vermStrength * 0.34).toFixed(3)})`);
          grad.addColorStop(0.82, `rgba(138, 151, 166, ${(silverStrength * 0.44).toFixed(3)})`);
          grad.addColorStop(1.0, `rgba(234, 239, 243, ${(0.2 * mask).toFixed(3)})`);
        } else {
          grad.addColorStop(0.0, `rgba(20, 26, 32, ${(0.34 * mask).toFixed(3)})`);
          grad.addColorStop(0.24, `rgba(143, 161, 179, ${(silverStrength * 0.68).toFixed(3)})`);
          grad.addColorStop(0.41, `rgba(232, 74, 39, ${(vermStrength * 0.4).toFixed(3)})`);
          grad.addColorStop(0.5, `rgba(255, 122, 82, ${(coreStrength * 0.94).toFixed(3)})`);
          grad.addColorStop(0.62, `rgba(232, 74, 39, ${(vermStrength * 0.5).toFixed(3)})`);
          grad.addColorStop(0.82, `rgba(143, 161, 179, ${(silverStrength * 0.48).toFixed(3)})`);
          grad.addColorStop(1.0, `rgba(20, 26, 32, ${(0.22 * mask).toFixed(3)})`);
        }

        ctx.fillStyle = grad;
        ctx.fillRect(rx, 0, drawW, reedH);

        const localEnergy = clampNum(0.28 + bladeEnv * 0.85 + u.pulse * 0.25, 0.25, 1.25);
        const ribGrad = ctx.createLinearGradient(rx, 0, rx + reedW, 0);

        if (isLight) {
          const grooveA = (0.36 * mask).toFixed(3);
          const specA = (0.58 * mask * localEnergy).toFixed(3);
          const secSpecA = (0.34 * mask * localEnergy).toFixed(3);
          ribGrad.addColorStop(0.0, `rgba(138, 151, 166, ${grooveA})`);
          ribGrad.addColorStop(0.15, `rgba(255, 255, 255, ${specA})`);
          ribGrad.addColorStop(0.32, 'rgba(255, 255, 255, 0)');
          ribGrad.addColorStop(0.68, `rgba(138, 151, 166, ${(0.12 * mask).toFixed(3)})`);
          ribGrad.addColorStop(0.86, `rgba(255, 255, 255, ${secSpecA})`);
          ribGrad.addColorStop(1.0, `rgba(138, 151, 166, ${grooveA})`);
        } else {
          const grooveA = (0.52 * mask).toFixed(3);
          const warmMix = bladeEnv * vMask;
          const sr = Math.round(196 + (255 - 196) * warmMix * 0.72);
          const sg = Math.round(205 + (138 - 205) * warmMix * 0.72);
          const sb = Math.round(214 + (101 - 214) * warmMix * 0.72);
          const specA = (0.32 * mask * localEnergy).toFixed(3);
          const secSpecA = (0.18 * mask * localEnergy).toFixed(3);
          ribGrad.addColorStop(0.0, `rgba(5, 7, 10, ${grooveA})`);
          ribGrad.addColorStop(0.16, `rgba(${sr}, ${sg}, ${sb}, ${specA})`);
          ribGrad.addColorStop(0.36, 'rgba(11, 14, 17, 0)');
          ribGrad.addColorStop(0.7, `rgba(143, 161, 179, ${(0.07 * mask).toFixed(3)})`);
          ribGrad.addColorStop(0.86, `rgba(${sr}, ${sg}, ${sb}, ${secSpecA})`);
          ribGrad.addColorStop(1.0, `rgba(5, 7, 10, ${grooveA})`);
        }

        ctx.fillStyle = ribGrad;
        ctx.fillRect(rx, 0, drawW, reedH);
      }

      const eyeCanDraw = u.eyeReady && u.eyeCanvas.width > 0 && u.eyeCanvas.height > 0;
      const eyeDestX = u.eyeBounds.x * w;
      const eyeDestY = u.eyeBounds.y * h;
      const eyeDestW = u.eyeBounds.width * w;
      const eyeDestH = u.eyeBounds.height * h;

      // Subtle idle golden-vermilion eye bleed (~24-25%) refracted behind vertical reeds inside the right/upper zone
      if (eyeCanDraw && u.entrance > 0.05) {
        ctx.save();
        if (isMobile) {
          ctx.beginPath();
          ctx.rect(w * 0.16, 0, w * 0.84, h * 0.34);
          ctx.clip();
        } else {
          ctx.beginPath();
          ctx.rect(w * 0.42, 0, w * 0.58, h);
          ctx.clip();
        }
        if (isLight) {
          // Seamless radial translucent silhouette hint (avoids dark rectangular ROI multiply seams)
          const ix = u.eyeBounds.irisCenterX * w;
          const iy = u.eyeBounds.irisCenterY * h;
          const ir = Math.min(eyeDestW, eyeDestH) * 0.44;
          const hintGrad = ctx.createRadialGradient(ix, iy, ir * 0.06, ix, iy, ir);
          hintGrad.addColorStop(0, `rgba(218, 128, 32, ${(0.20 * u.entrance).toFixed(3)})`);
          hintGrad.addColorStop(0.32, `rgba(196, 52, 20, ${(0.15 * u.entrance).toFixed(3)})`);
          hintGrad.addColorStop(0.68, `rgba(51, 69, 104, ${(0.07 * u.entrance).toFixed(3)})`);
          hintGrad.addColorStop(1, 'rgba(51, 69, 104, 0)');
          ctx.fillStyle = hintGrad;
          ctx.beginPath();
          ctx.arc(ix, iy, ir, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.25 * u.entrance;
          ctx.drawImage(u.eyeCanvas, eyeDestX, eyeDestY, eyeDestW, eyeDestH);
        }
        ctx.restore();
      }

      // Clean left-side, top-nav, bottom-edge, and mobile text clearing into pure --bg
      const bgRgb = isLight ? '247, 248, 250' : '11, 14, 17';

      const horizClear = ctx.createLinearGradient(0, 0, w, 0);
      horizClear.addColorStop(0.0, `rgba(${bgRgb}, 1)`);
      horizClear.addColorStop(isMobile ? 0.14 : 0.34, `rgba(${bgRgb}, 1)`);
      horizClear.addColorStop(isMobile ? 0.56 : 0.58, `rgba(${bgRgb}, 0)`);
      horizClear.addColorStop(1.0, `rgba(${bgRgb}, 0)`);
      ctx.fillStyle = horizClear;
      ctx.fillRect(0, 0, w, h);

      if (isMobile) {
        const mobLowerClear = ctx.createLinearGradient(0, 0, 0, h);
        mobLowerClear.addColorStop(0.0, `rgba(${bgRgb}, 0.32)`);
        mobLowerClear.addColorStop(0.09, `rgba(${bgRgb}, 0)`);
        mobLowerClear.addColorStop(0.21, `rgba(${bgRgb}, 0)`);
        mobLowerClear.addColorStop(0.35, `rgba(${bgRgb}, 1)`);
        mobLowerClear.addColorStop(1.0, `rgba(${bgRgb}, 1)`);
        ctx.fillStyle = mobLowerClear;
        ctx.fillRect(0, 0, w, h);
      } else {
        const vertClear = ctx.createLinearGradient(0, 0, 0, h);
        vertClear.addColorStop(0.0, `rgba(${bgRgb}, 0.58)`);
        vertClear.addColorStop(0.14, `rgba(${bgRgb}, 0)`);
        vertClear.addColorStop(0.86, `rgba(${bgRgb}, 0)`);
        vertClear.addColorStop(1.0, `rgba(${bgRgb}, 0.82)`);
        ctx.fillStyle = vertClear;
        ctx.fillRect(0, 0, w, h);
      }

      // --- Feature-Parity Canvas2D Liquid Glass Droplet Portal ---
      const lensWeight = u.lensStrength * u.entrance;
      const radPx = u.lensRadius * h;
      if (lensWeight > 0.01 && radPx > 2) {
        const cx = u.lensX * w;
        const cy = u.lensY * h;
        const stretchAngle = Math.atan2(u.lensStretchDirY, u.lensStretchDirX);
        const sLong = 1 + u.lensStretch;
        const sShort = 1 / Math.sqrt(Math.max(0.5, sLong));
        const rx = radPx * sLong;
        const ry = radPx * sShort;
        const coreOpen = smoothstepNum(0.22, 0.84, lensWeight);
        const rimGain = lensWeight * smoothstepNum(0.06, 0.55, lensWeight);

        ctx.save();
        // Enforce strict left-text (desktop) and upper-band (mobile) stage safety clipping
        ctx.beginPath();
        if (isMobile) {
          ctx.rect(w * 0.08, 0, w * 0.92, h * 0.355);
        } else {
          ctx.rect(w * 0.36, h * 0.04, w * 0.64, h * 0.96);
        }
        ctx.clip();

        // Outer soft meniscus contact shadow halo hugging the glass lip seamlessly
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(stretchAngle);
        ctx.scale(sLong, sShort);
        const haloGrad = ctx.createRadialGradient(0, 0, radPx * 0.92, 0, 0, radPx * 1.14);
        if (isLight) {
          haloGrad.addColorStop(0, `rgba(14, 19, 24, ${(0.28 * rimGain).toFixed(3)})`);
          haloGrad.addColorStop(0.45, `rgba(74, 86, 102, ${(0.14 * rimGain).toFixed(3)})`);
          haloGrad.addColorStop(1, 'rgba(74, 86, 102, 0)');
        } else {
          haloGrad.addColorStop(0, `rgba(3, 5, 10, ${(0.48 * rimGain).toFixed(3)})`);
          haloGrad.addColorStop(0.5, `rgba(3, 5, 10, ${(0.22 * rimGain).toFixed(3)})`);
          haloGrad.addColorStop(1, 'rgba(3, 5, 10, 0)');
        }
        ctx.fillStyle = haloGrad;
        ctx.beginPath();
        ctx.arc(0, 0, radPx * 1.14, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Clipped droplet interior: obsidian cutaway recess + magnified eye illustration
        if (coreOpen > 0.01) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(stretchAngle);
          ctx.beginPath();
          ctx.ellipse(0, 0, rx * 0.955, ry * 0.955, 0, 0, Math.PI * 2);
          ctx.clip();

          // Undo rotation so eye stays aligned along hero coordinates, then apply gentle convex 1.09x magnification
          ctx.rotate(-stretchAngle);
          ctx.globalAlpha = coreOpen;
          ctx.fillStyle = isLight ? '#090C12' : '#030710';
          ctx.fillRect(-radPx * 1.4, -radPx * 1.4, radPx * 2.8, radPx * 2.8);

          if (eyeCanDraw) {
            const mag = 1.09;
            ctx.save();
            ctx.scale(mag, mag);
            ctx.drawImage(u.eyeCanvas, eyeDestX - cx, eyeDestY - cy, eyeDestW, eyeDestH);
            ctx.restore();
          }

          // Inner recessed architectural bevel shadow
          const bevelGrad = ctx.createRadialGradient(0, 0, radPx * 0.62, 0, 0, radPx * 1.02);
          bevelGrad.addColorStop(0, 'rgba(3, 6, 12, 0)');
          bevelGrad.addColorStop(0.75, 'rgba(3, 6, 12, 0.12)');
          bevelGrad.addColorStop(
            1,
            isLight ? 'rgba(4, 7, 12, 0.66)' : 'rgba(3, 5, 10, 0.52)'
          );
          ctx.fillStyle = bevelGrad;
          ctx.fillRect(-radPx * 1.4, -radPx * 1.4, radPx * 2.8, radPx * 2.8);

          // Upper-left soft convex glass surface sheen
          const sheenGrad = ctx.createRadialGradient(
            -radPx * 0.36,
            -radPx * 0.38,
            radPx * 0.04,
            -radPx * 0.28,
            -radPx * 0.3,
            radPx * 0.85
          );
          sheenGrad.addColorStop(
            0,
            isLight
              ? `rgba(255, 255, 255, ${(0.14 * coreOpen).toFixed(3)})`
              : `rgba(196, 205, 214, ${(0.08 * coreOpen).toFixed(3)})`
          );
          sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = sheenGrad;
          ctx.fillRect(-radPx * 1.4, -radPx * 1.4, radPx * 2.8, radPx * 2.8);

          ctx.restore();
        }

        // Curved Fresnel specular rim + palette-locked Signal Vermilion caustic edge
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(stretchAngle);

        // Full translucent meniscus perimeter ring
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * 0.955, ry * 0.955, 0, 0, Math.PI * 2);
        ctx.strokeStyle = isLight
          ? `rgba(255, 255, 255, ${(0.52 * rimGain).toFixed(3)})`
          : `rgba(196, 205, 214, ${(0.24 * rimGain).toFixed(3)})`;
        ctx.lineWidth = Math.max(1.4, radPx * 0.018);
        ctx.stroke();

        // Upper-left crisp Fresnel catchlight arc
        const upperStart = Math.PI * 0.92 - stretchAngle;
        const upperEnd = Math.PI * 1.62 - stretchAngle;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * 0.955, ry * 0.955, 0, upperStart, upperEnd);
        ctx.strokeStyle = isLight
          ? `rgba(255, 255, 255, ${(0.92 * rimGain).toFixed(3)})`
          : `rgba(210, 220, 230, ${(0.64 * rimGain).toFixed(3)})`;
        ctx.lineWidth = Math.max(1.8, radPx * 0.025);
        ctx.lineCap = 'round';
        ctx.stroke();

        // Lower-right Signal Vermilion caustic rim arc
        const lowerStart = -Math.PI * 0.08 - stretchAngle;
        const lowerEnd = Math.PI * 0.62 - stretchAngle;
        ctx.beginPath();
        ctx.ellipse(0, 0, rx * 0.96, ry * 0.96, 0, lowerStart, lowerEnd);
        ctx.strokeStyle = isLight
          ? `rgba(196, 52, 20, ${(0.78 * rimGain).toFixed(3)})`
          : `rgba(255, 110, 74, ${(0.58 * rimGain).toFixed(3)})`;
        ctx.lineWidth = Math.max(1.6, radPx * 0.023);
        ctx.lineCap = 'round';
        ctx.stroke();

        ctx.restore();
        ctx.restore();
      }

      // Harmonized click/tap expanding liquid ring (clipped to stage safety rect)
      if (u.pulse > 0.01) {
        const ringR = u.pulsePhase * 0.046 * h;
        const px = u.pulseOriginX * w;
        const py = u.pulseOriginY * h;
        ctx.save();
        ctx.beginPath();
        if (isMobile) {
          ctx.rect(w * 0.08, 0, w * 0.92, h * 0.355);
        } else {
          ctx.rect(w * 0.36, h * 0.04, w * 0.64, h * 0.96);
        }
        ctx.clip();
        ctx.beginPath();
        ctx.arc(px, py, Math.max(2, ringR), 0, Math.PI * 2);
        ctx.strokeStyle = isLight
          ? `rgba(196, 52, 20, ${(0.34 * u.pulse).toFixed(3)})`
          : `rgba(255, 122, 82, ${(0.36 * u.pulse).toFixed(3)})`;
        ctx.lineWidth = Math.max(1.5, h * 0.004);
        ctx.stroke();
        ctx.restore();
      }
    },
    dispose() {
      // Canvas 2D context requires no explicit GPU buffer cleanup
    },
  };
}

function initRenderer(canvas: HTMLCanvasElement): GlassRenderer | null {
  return (
    createWebGLRenderer(canvas, true) ??
    createWebGLRenderer(canvas, false) ??
    createCanvas2DRenderer(canvas)
  );
}

export default function HeroFlutedGlass({ sectionRef }: HeroFlutedGlassProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;

    let renderer = initRenderer(canvas);
    if (!renderer) return;

    const eyeRenderer = createHeroEyeRenderer();
    let eyeHasPainted = false;

    canvas.dataset.renderer = renderer.kind;
    canvas.dataset.settled = 'false';
    canvas.dataset.lensActive = 'false';
    canvas.dataset.eyeReady = 'false';

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;
    let isLightMode = !document.documentElement.classList.contains('dark');
    let isSectionVisible = true;
    let isTabVisible = !document.hidden;

    let cssWidth = Math.max(1, section.clientWidth);
    let cssHeight = Math.max(1, section.clientHeight);
    let isMobile = cssWidth < 640;
    let [restX, restY] = getRestingFocal(isMobile);

    // Fluted light-field spring state (mutable, zero React re-renders per frame)
    let sweepElapsed = reducedMotion ? SWEEP_DURATION_S : 0;
    let curX = restX;
    let curY = restY;
    let targetX = restX;
    let targetY = restY;
    let velX = 0;
    let velY = 0;

    let curTilt = 0;
    let targetTilt = 0;

    let curScroll = 0;
    let targetScroll = 0;

    let pulseActive = false;
    let pulseAge = 0;
    let pulseOriginX = restX;
    let pulseOriginY = restY;

    // Liquid glass droplet & eye gaze state
    const initialBounds = eyeRenderer.getBounds();
    let lensX = initialBounds.irisCenterX;
    let lensY = initialBounds.irisCenterY;
    let targetLensX = lensX;
    let targetLensY = lensY;
    let lensVelX = 0;
    let lensVelY = 0;

    let lensStrength = 0;
    let targetLensStrength = 0;
    let lensStrengthVel = 0;

    let gazeX = 0;
    let gazeY = 0;
    let targetGazeX = 0;
    let targetGazeY = 0;

    let eyeReveal = 0;
    let targetEyeReveal = 0;

    let wobbleEnergy = 0;
    let wobblePhase = 0;
    let lastTouchPulseMs = -1000;

    // Real-time clockwork eye, living hover glow & long-hover time-warp state
    let clockAnimTime = 0;
    let clockGlowPulse = 0;
    let clockWarp = createClockWarpState();
    let pointerActiveInHero = false;
    let pointerNx = initialBounds.irisCenterX;
    let pointerNy = initialBounds.irisCenterY;
    let pointerHoveringInteractive = false;
    let settledClockSnapshot = computeRealClockAngles();

    let rafId: number | null = null;
    let lastTimeMs: number | null = null;
    let hasPaintedFirstFrame = false;
    let disposed = false;

    const syncCanvasSize = () => {
      const rect = section.getBoundingClientRect();
      cssWidth = Math.max(1, Math.round(rect.width));
      cssHeight = Math.max(1, Math.round(rect.height));

      const nextMobile = cssWidth < 640;
      const crossedBreakpoint = nextMobile !== isMobile;
      if (crossedBreakpoint) {
        isMobile = nextMobile;
        [restX, restY] = getRestingFocal(isMobile);
        curX = restX;
        curY = restY;
        targetX = restX;
        targetY = restY;
        velX = 0;
        velY = 0;
        curTilt = 0;
        targetTilt = 0;
        const nextScroll =
          !reducedMotion && rect.height > 0 ? clampNum(-rect.top / rect.height, 0, 1) : 0;
        curScroll = nextScroll;
        targetScroll = nextScroll;
        lensStrength = 0;
        targetLensStrength = 0;
        lensStrengthVel = 0;
        lensVelX = 0;
        lensVelY = 0;
        gazeX = 0;
        gazeY = 0;
        targetGazeX = 0;
        targetGazeY = 0;
        eyeReveal = 0;
        targetEyeReveal = 0;
        wobbleEnergy = 0;
        pulseActive = false;
        pulseAge = 0;
        clockGlowPulse = 0;
        clockWarp = createClockWarpState();
        pointerActiveInHero = false;
        pointerHoveringInteractive = false;
      }

      const isSoftware = renderer?.isSoftware ?? false;
      const maxDpr = isSoftware ? 1 : 2;
      const canvasDpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      let nextW = Math.max(1, Math.round(cssWidth * canvasDpr));
      let nextH = Math.max(1, Math.round(cssHeight * canvasDpr));

      // Keep CPU-bound software WebGL/Canvas2D backing store smooth while real GPUs stay full 2x Retina
      if (isSoftware) {
        const maxSoftwarePixels = 520_000;
        const area = nextW * nextH;
        if (area > maxSoftwarePixels) {
          const scale = Math.sqrt(maxSoftwarePixels / area);
          nextW = Math.max(1, Math.round(nextW * scale));
          nextH = Math.max(1, Math.round(nextH * scale));
        }
      }

      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }

      // Keep the compact ROI eye texture razor-sharp at up to 2x DPR across all renderer tiers
      const eyeDpr = Math.min(window.devicePixelRatio || 1, 2);
      eyeRenderer.resize(cssWidth, cssHeight, eyeDpr, isMobile);
      const bounds = eyeRenderer.getBounds();
      if (crossedBreakpoint || lensStrength < 0.02) {
        lensX = bounds.irisCenterX;
        lensY = bounds.irisCenterY;
        targetLensX = bounds.irisCenterX;
        targetLensY = bounds.irisCenterY;
      }
    };

    const renderCurrentFrame = () => {
      if (!renderer || disposed) return;

      const sweepT = clampNum(sweepElapsed / SWEEP_DURATION_S, 0, 1);
      const sweepEase = easeOutExpNormalized(sweepT);

      // Sweeps smoothly from offstage right into the balanced architectural resting pose
      const sweepOffsetX = (1 - sweepEase) * 0.4;
      const sweepOffsetY = (1 - sweepEase) * -0.1;
      const entranceIntensity = reducedMotion ? 1 : 0.34 + 0.66 * sweepEase;

      let pulseAmp = 0;
      let pulsePhase = 0;
      if (pulseActive && !reducedMotion) {
        const attack = Math.sin(clampNum(pulseAge / 0.11, 0, 1) * Math.PI * 0.5);
        const decay = Math.exp(-pulseAge * 5.0);
        const tailFade = 1 - smoothstepNum(PULSE_DURATION_S - 0.14, PULSE_DURATION_S, pulseAge);
        pulseAmp = attack * decay * tailFade;
        pulsePhase = pulseAge * 7.8;
      }

      const warpActive = isClockWarpActive(clockWarp);
      const isClockLive =
        warpActive ||
        (!reducedMotion &&
          (eyeReveal >= LIQUID_GLASS_SETTLE_EPS ||
            targetEyeReveal >= LIQUID_GLASS_SETTLE_EPS ||
            pulseActive));

      if (isClockLive || reducedMotion || !hasPaintedFirstFrame) {
        settledClockSnapshot = computeRealClockAngles();
      }

      const clockHourRad = settledClockSnapshot.hourRad + clockWarp.hourOffsetRad;
      const clockMinuteRad = settledClockSnapshot.minuteRad + clockWarp.minuteOffsetRad;
      const clockSecondRad = settledClockSnapshot.secondRad + clockWarp.secondOffsetRad;

      // Render decoupled underlying eye only when quantized state or size changes (dirty flag)
      const eyeDirty = eyeRenderer.render({
        gazeX,
        gazeY,
        reveal: eyeReveal,
        lightMode: isLightMode,
        reducedMotion,
        mobile: isMobile,
        clockHourRad,
        clockMinuteRad,
        clockSecondRad,
        clockGlowPulse: reducedMotion ? 0 : clockGlowPulse,
        timeWarpIntensity: clockWarp.intensity,
        overloadIntensity: clockWarp.overloadIntensity,
        clockShakeX: clockWarp.shakeX,
        clockShakeY: clockWarp.shakeY,
        clickFlare: reducedMotion ? 0 : pulseAmp,
      });

      if (!eyeHasPainted && eyeDirty && eyeRenderer.canvas.width > 0 && eyeRenderer.canvas.height > 0) {
        eyeHasPainted = true;
        canvas.dataset.eyeReady = 'true';
      }

      const eyeBounds = eyeRenderer.getBounds();
      const aspect = cssWidth / Math.max(cssHeight, 1);
      const effectiveLensStrength = clampNum(lensStrength, 0, 1);
      const radiusPx = computeDropletRadiusPx({
        cssWidth,
        cssHeight,
        pointerX: lensX,
        pointerY: lensY,
        irisCenterX: eyeBounds.irisCenterX,
        irisCenterY: eyeBounds.irisCenterY,
        mobile: isMobile,
        lensStrength: effectiveLensStrength,
      });
      const lensRadiusNorm = computeDropletRadiusNorm(radiusPx, cssHeight);
      const kinematics = computeDropletKinematics(
        reducedMotion ? 0 : lensVelX,
        reducedMotion ? 0 : lensVelY,
        aspect,
        reducedMotion ? 0 : wobbleEnergy,
        wobblePhase
      );

      const lensTremorX = reducedMotion ? 0 : clockWarp.shakeX * 0.0022;
      const lensTremorY = reducedMotion ? 0 : clockWarp.shakeY * 0.0032;

      canvas.dataset.lensActive = isLensVisuallyActive(effectiveLensStrength, reducedMotion)
        ? 'true'
        : 'false';
      canvas.dataset.clockWarp = clockWarp.mode;

      renderer.render({
        width: canvas.width,
        height: canvas.height,
        cssWidth,
        focalX: curX + sweepOffsetX,
        focalY: curY + sweepOffsetY,
        entrance: entranceIntensity,
        tilt: curTilt,
        scroll: curScroll,
        pulse: pulseAmp,
        pulsePhase,
        pulseOriginX,
        pulseOriginY,
        lightMode: isLightMode ? 1 : 0,
        reedCount: computeReedCount(cssWidth),
        mobile: isMobile ? 1 : 0,
        eyeCanvas: eyeRenderer.canvas,
        eyeBounds,
        eyeReady: eyeHasPainted,
        eyeDirty,
        lensX: clampNum(lensX + lensTremorX, 0, 1),
        lensY: clampNum(lensY + lensTremorY, 0, 1),
        lensRadius: lensRadiusNorm,
        lensStrength: effectiveLensStrength,
        lensStretch: kinematics.stretch,
        lensStretchDirX: kinematics.stretchDirX,
        lensStretchDirY: kinematics.stretchDirY,
        lensWobbleAmp: kinematics.wobbleAmp,
        lensWobblePhase: kinematics.wobblePhase,
      });

      if (!hasPaintedFirstFrame) {
        hasPaintedFirstFrame = true;
        setReady(true);
      }
    };

    const isSettled = () => {
      const warpActive = isClockWarpActive(clockWarp);
      const clockLivingActive =
        !reducedMotion &&
        (eyeReveal >= LIQUID_GLASS_SETTLE_EPS ||
          targetEyeReveal >= LIQUID_GLASS_SETTLE_EPS ||
          clockGlowPulse >= LIQUID_GLASS_SETTLE_EPS ||
          warpActive);

      return isLiquidGlassSettled(
        {
          reducedMotion,
          sweepElapsed,
          sweepDuration: SWEEP_DURATION_S,
          focalX: curX,
          focalY: curY,
          targetFocalX: targetX,
          targetFocalY: targetY,
          focalVelX: velX,
          focalVelY: velY,
          tilt: curTilt,
          targetTilt,
          scroll: curScroll,
          targetScroll,
          lensX,
          lensY,
          targetLensX,
          targetLensY,
          lensVelX,
          lensVelY,
          lensStrength,
          targetLensStrength,
          lensStrengthVel,
          gazeX,
          gazeY,
          targetGazeX,
          targetGazeY,
          eyeReveal,
          targetEyeReveal,
          wobbleEnergy,
          pulseActive,
          clockLivingActive,
          warpActive,
        },
        LIQUID_GLASS_SETTLE_EPS
      );
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTimeMs = null;
    };

    let lastSoftwareDrawMs = -1000;

    const tick = (nowMs: number) => {
      rafId = null;
      if (disposed || !isSectionVisible || !isTabVisible) {
        lastTimeMs = null;
        return;
      }

      const wallDt =
        lastTimeMs === null ? 1 / 60 : clampNum((nowMs - lastTimeMs) / 1000, 0.001, 0.5);
      lastTimeMs = nowMs;

      const aspect = cssWidth / Math.max(cssHeight, 1);

      if (!reducedMotion) {
        if (sweepElapsed < SWEEP_DURATION_S) {
          sweepElapsed = Math.min(SWEEP_DURATION_S, sweepElapsed + wallDt);
        }

        // Sub-step critically-damped springs (<= 16ms increments) for unconditional stability
        const maxSubStep = 0.016;
        const steps = Math.min(32, Math.max(1, Math.ceil(wallDt / maxSubStep)));
        const subDt = wallDt / steps;

        const focalStiffness = 72;
        const focalDamping = 17.0;
        const lensStiffness = 185;
        const lensDamping = 25.0;
        const strengthStiffness = 132;
        const strengthDamping = 21.5;

        for (let s = 0; s < steps; s += 1) {
          const ax = (targetX - curX) * focalStiffness - velX * focalDamping;
          const ay = (targetY - curY) * focalStiffness - velY * focalDamping;
          velX += ax * subDt;
          velY += ay * subDt;
          curX += velX * subDt;
          curY += velY * subDt;

          const lax = (targetLensX - lensX) * lensStiffness - lensVelX * lensDamping;
          const lay = (targetLensY - lensY) * lensStiffness - lensVelY * lensDamping;
          lensVelX += lax * subDt;
          lensVelY += lay * subDt;
          lensX += lensVelX * subDt;
          lensY += lensVelY * subDt;

          const sa =
            (targetLensStrength - lensStrength) * strengthStiffness -
            lensStrengthVel * strengthDamping;
          lensStrengthVel += sa * subDt;
          lensStrength = clampNum(lensStrength + lensStrengthVel * subDt, 0, 1);
        }

        const lerpRate = 1 - Math.exp(-12.0 * wallDt);
        curTilt += (targetTilt - curTilt) * lerpRate;
        curScroll += (targetScroll - curScroll) * lerpRate;

        const gazeRate = 1 - Math.exp(-11.5 * wallDt);
        gazeX += (targetGazeX - gazeX) * gazeRate;
        gazeY += (targetGazeY - gazeY) * gazeRate;

        const revealRate = 1 - Math.exp(-10.0 * wallDt);
        eyeReveal += (targetEyeReveal - eyeReveal) * revealRate;

        // Excite wobble gently from droplet motion and damp cleanly to 0 at rest
        const speedIso = Math.hypot(lensVelX * aspect, lensVelY);
        const transitionDrive = Math.abs(lensStrengthVel) * 0.26 + speedIso * 0.16;
        if (transitionDrive > 0.015) {
          wobbleEnergy = Math.min(1, wobbleEnergy + transitionDrive * wallDt * 2.2);
        }
        wobbleEnergy *= Math.exp(-6.2 * wallDt);
        if (wobbleEnergy >= LIQUID_GLASS_SETTLE_EPS) {
          wobblePhase += wallDt * (6.2 + speedIso * 3.0);
        } else {
          wobbleEnergy = 0;
        }

        if (pulseActive) {
          pulseAge += wallDt;
          if (pulseAge >= PULSE_DURATION_S) {
            pulseActive = false;
            pulseAge = 0;
          }
        }

        if (eyeReveal >= LIQUID_GLASS_SETTLE_EPS || targetEyeReveal >= LIQUID_GLASS_SETTLE_EPS) {
          clockAnimTime += wallDt;
          const targetGlow =
            smoothstepNum(0.05, 0.72, eyeReveal) * (0.5 + 0.5 * Math.sin(clockAnimTime * 2.15));
          clockGlowPulse += (targetGlow - clockGlowPulse) * (1 - Math.exp(-8.5 * wallDt));
        } else {
          clockGlowPulse *= Math.exp(-8.5 * wallDt);
          if (clockGlowPulse < LIQUID_GLASS_SETTLE_EPS) {
            clockGlowPulse = 0;
          }
        }
      }

      // Advance pupil long-hover (~1.15s dwell -> ~2.5s counter-rotation burst -> cooldown)
      // Confined strictly inside the iris; settles to 0% idle GPU once burst finishes.
      const bounds = eyeRenderer.getBounds();
      const effectivePortalStrength = Math.max(lensStrength, targetLensStrength);
      const inPupilZone =
        pointerActiveInHero &&
        isPointerOverPupilZone(
          pointerNx,
          pointerNy,
          bounds,
          aspect,
          isMobile,
          effectivePortalStrength,
          pointerHoveringInteractive,
          false
        );
      const inBurstKeepZone =
        pointerActiveInHero &&
        isPointerOverPupilZone(
          pointerNx,
          pointerNy,
          bounds,
          aspect,
          isMobile,
          effectivePortalStrength,
          pointerHoveringInteractive,
          true
        );

      clockWarp = stepClockWarpState(clockWarp, {
        dt: wallDt,
        inPupilZone,
        inBurstKeepZone,
        reducedMotion,
      });

      if (!reducedMotion && clockWarp.overloadIntensity > 0.01) {
        wobbleEnergy = Math.max(wobbleEnergy, clockWarp.overloadIntensity * 0.44);
        wobblePhase += wallDt * (16.0 * clockWarp.overloadIntensity);
      }

      if (isSettled()) {
        curX = targetX;
        curY = targetY;
        velX = 0;
        velY = 0;
        curTilt = targetTilt;
        curScroll = targetScroll;
        lensX = targetLensX;
        lensY = targetLensY;
        lensVelX = 0;
        lensVelY = 0;
        lensStrength = targetLensStrength;
        lensStrengthVel = 0;
        gazeX = targetGazeX;
        gazeY = targetGazeY;
        eyeReveal = targetEyeReveal;
        wobbleEnergy = 0;
        pulseActive = false;
        clockGlowPulse = 0;
        renderCurrentFrame();
        lastSoftwareDrawMs = nowMs;
        canvas.dataset.settled = 'true';
        lastTimeMs = null;
        return;
      }

      // Pace intermediate draws on CPU-bound software renderers (~24fps) to avoid Skia/SwiftShader queue buildup
      if (!renderer?.isSoftware || nowMs - lastSoftwareDrawMs >= 42) {
        renderCurrentFrame();
        lastSoftwareDrawMs = nowMs;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const wakeLoop = () => {
      if (disposed || !renderer || !isSectionVisible || !isTabVisible) return;
      if (reducedMotion && isSettled()) {
        renderCurrentFrame();
        canvas.dataset.settled = 'true';
        return;
      }
      canvas.dataset.settled = 'false';
      if (rafId === null) {
        lastTimeMs = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const resetToRest = () => {
      pointerActiveInHero = false;
      pointerHoveringInteractive = false;
      targetX = restX;
      targetY = restY;
      targetTilt = 0;
      targetLensStrength = 0;
      targetGazeX = 0;
      targetGazeY = 0;
      targetEyeReveal = 0;
      if (reducedMotion) {
        stopLoop();
        clockGlowPulse = 0;
        const hadWarp = isClockWarpActive(clockWarp) || clockWarp.mode !== 'armed';
        clockWarp = createClockWarpState();
        if (hadWarp || lensStrength > 0 || lensVelX !== 0 || lensVelY !== 0 || lensStrengthVel !== 0) {
          curX = restX;
          curY = restY;
          velX = 0;
          velY = 0;
          curTilt = 0;
          lensStrength = 0;
          lensStrengthVel = 0;
          lensVelX = 0;
          lensVelY = 0;
          gazeX = 0;
          gazeY = 0;
          eyeReveal = 0;
          wobbleEnergy = 0;
          pulseActive = false;
          renderCurrentFrame();
          canvas.dataset.settled = 'true';
        }
        return;
      }
      if (!isSettled()) {
        wakeLoop();
      }
    };

    const updateInteractionFromClient = (
      clientX: number,
      clientY: number,
      hoveringInteractive: boolean
    ) => {
      const rect = section.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const localY = clientY - rect.top;
      const nx = clampNum((clientX - rect.left) / rect.width, 0, 1);
      const ny = clampNum(localY / rect.height, 0, 1);

      pointerActiveInHero = true;
      pointerNx = nx;
      pointerNy = ny;
      pointerHoveringInteractive = hoveringInteractive;

      const stageAct = computeStageActivation(nx, ny, isMobile);
      const damp = computeInteractiveDamping({
        localY: Math.min(localY, clientY),
        hoveringInteractive,
        pointerInsideHero: true,
      });
      const nextStrength = stageAct * damp;

      if (reducedMotion) {
        // Direct static hover/touch reveal with zero springs/wobble/parallax/ripples;
        // allows pupil-confined clock continuous spin & gentle overload shimmer while held over the eye.
        const bounds = eyeRenderer.getBounds();
        const aspect = rect.width / Math.max(rect.height, 1);
        const inPupilZone = isPointerOverPupilZone(
          nx,
          ny,
          bounds,
          aspect,
          isMobile,
          nextStrength,
          hoveringInteractive,
          false
        );
        const inBurstKeepZone = isPointerOverPupilZone(
          nx,
          ny,
          bounds,
          aspect,
          isMobile,
          nextStrength,
          hoveringInteractive,
          true
        );

        const wasOpen = lensStrength > 0.001;
        const isOpen = nextStrength > 0.001;
        const wasWarpActive = isClockWarpActive(clockWarp);
        if (!wasOpen && !isOpen && !wasWarpActive) return;

        const posChanged = Math.hypot(nx - lensX, ny - lensY) > 0.001;
        const strengthChanged = Math.abs(nextStrength - lensStrength) > 0.002;
        const needsWarpStep =
          (inPupilZone && clockWarp.mode === 'armed') ||
          (!inBurstKeepZone &&
            (clockWarp.mode === 'spinning' || clockWarp.mode === 'overloading'));

        if (!posChanged && !strengthChanged && !needsWarpStep) return;

        curX = restX;
        curY = restY;
        velX = 0;
        velY = 0;
        curTilt = 0;
        lensX = nx;
        lensY = ny;
        targetLensX = nx;
        targetLensY = ny;
        lensVelX = 0;
        lensVelY = 0;
        lensStrength = nextStrength;
        targetLensStrength = nextStrength;
        lensStrengthVel = 0;
        gazeX = 0;
        gazeY = 0;
        targetGazeX = 0;
        targetGazeY = 0;
        eyeReveal = 0;
        targetEyeReveal = 0;
        wobbleEnergy = 0;
        pulseActive = false;
        clockGlowPulse = 0;

        if (needsWarpStep) {
          clockWarp = stepClockWarpState(clockWarp, {
            dt: 0.001,
            inPupilZone,
            inBurstKeepZone,
            reducedMotion: true,
          });
        }

        if (isSectionVisible && isTabVisible) {
          renderCurrentFrame();
          if (isClockWarpActive(clockWarp)) {
            wakeLoop();
          } else {
            stopLoop();
            canvas.dataset.settled = 'true';
          }
        }
        return;
      }

      // Keep fluted curtain calmly anchored over left typography & CTA; subtle micro-parallax over right stage
      const fluteMove = hoveringInteractive ? 0 : nextStrength;
      if (fluteMove > 0.01) {
        targetX = restX + (nx - restX) * (isMobile ? 0.05 : 0.055) * fluteMove;
        targetY = restY + (ny - restY) * (isMobile ? 0.035 : 0.05) * fluteMove;
        targetTilt = (nx - restX) * 0.12 * fluteMove;
      } else {
        targetX = restX;
        targetY = restY;
        targetTilt = 0;
      }

      // Bloom cleanly under the pointer when waking from a closed droplet
      if (lensStrength < 0.03 && nextStrength > 0.05) {
        lensX = nx;
        lensY = ny;
        lensVelX = 0;
        lensVelY = 0;
        wobbleEnergy = Math.min(1, Math.max(wobbleEnergy, 0.34));
      }

      if (nextStrength > 0.001 || lensStrength > 0.001) {
        targetLensX = nx;
        targetLensY = ny;
      }
      targetLensStrength = nextStrength;

      const bounds = eyeRenderer.getBounds();
      const aspect = rect.width / Math.max(rect.height, 1);
      const gaze = computeTargetGaze(
        nx,
        ny,
        bounds,
        hoveringInteractive ? 0 : nextStrength,
        isMobile,
        reducedMotion
      );
      targetGazeX = gaze.gazeX;
      targetGazeY = gaze.gazeY;
      targetEyeReveal = computeEyeRevealIntensity(
        hoveringInteractive ? 0 : nextStrength,
        nx,
        ny,
        bounds,
        aspect,
        reducedMotion
      );

      if (!isSettled()) {
        wakeLoop();
      }
    };

    const triggerPulseAtClient = (clientX: number, clientY: number) => {
      if (reducedMotion) return;
      const rect = section.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = clampNum((clientX - rect.left) / rect.width, 0, 1);
      const ny = clampNum((clientY - rect.top) / rect.height, 0, 1);

      pulseOriginX = Math.max(isMobile ? 0.22 : 0.42, nx);
      pulseOriginY = isMobile ? Math.min(0.34, ny) : ny;
      pulseAge = 0;
      pulseActive = true;
      wobbleEnergy = Math.min(1, Math.max(wobbleEnergy, 0.48));
    };

    const handlePointerMove = (e: PointerEvent) => {
      updateInteractionFromClient(e.clientX, e.clientY, isInteractiveTarget(e.target));
    };

    const handlePointerDown = (e: PointerEvent) => {
      const interactive = isInteractiveTarget(e.target);
      if (!reducedMotion) {
        const rect = section.getBoundingClientRect();
        const nx = rect.width > 0 ? clampNum((e.clientX - rect.left) / rect.width, 0, 1) : 0;
        const ny = rect.height > 0 ? clampNum((e.clientY - rect.top) / rect.height, 0, 1) : 1;
        const stageAct = computeStageActivation(nx, ny, isMobile);
        const now = performance.now();
        if (
          !interactive &&
          stageAct > 0.05 &&
          (e.pointerType !== 'touch' || now - lastTouchPulseMs > 60)
        ) {
          if (e.pointerType === 'touch') {
            lastTouchPulseMs = now;
          }
          triggerPulseAtClient(e.clientX, e.clientY);
        }
      }
      updateInteractionFromClient(e.clientX, e.clientY, interactive);
    };

    const handlePointerUpOrCancel = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        resetToRest();
      }
    };

    const handlePointerLeave = () => {
      resetToRest();
    };

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      const interactive = isInteractiveTarget(e.target);
      if (!reducedMotion) {
        const rect = section.getBoundingClientRect();
        const nx = rect.width > 0 ? clampNum((touch.clientX - rect.left) / rect.width, 0, 1) : 0;
        const ny = rect.height > 0 ? clampNum((touch.clientY - rect.top) / rect.height, 0, 1) : 1;
        const stageAct = computeStageActivation(nx, ny, isMobile);
        const now = performance.now();
        if (!interactive && stageAct > 0.05 && now - lastTouchPulseMs > 60) {
          lastTouchPulseMs = now;
          triggerPulseAtClient(touch.clientX, touch.clientY);
        }
      }
      updateInteractionFromClient(touch.clientX, touch.clientY, interactive);
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      updateInteractionFromClient(touch.clientX, touch.clientY, isInteractiveTarget(e.target));
    };

    const handleTouchEnd = () => {
      resetToRest();
    };

    const handleScroll = () => {
      if (reducedMotion || !isSectionVisible) return;
      const rect = section.getBoundingClientRect();
      if (rect.height <= 0) return;
      targetScroll = clampNum(-rect.top / rect.height, 0, 1);
      wakeLoop();
    };

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (!isTabVisible) {
        stopLoop();
      } else if (!isSettled()) {
        wakeLoop();
      }
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        stopLoop();
        sweepElapsed = SWEEP_DURATION_S;
        curX = restX;
        curY = restY;
        targetX = restX;
        targetY = restY;
        velX = 0;
        velY = 0;
        curTilt = 0;
        targetTilt = 0;
        curScroll = 0;
        targetScroll = 0;
        lensStrength = 0;
        targetLensStrength = 0;
        lensStrengthVel = 0;
        lensVelX = 0;
        lensVelY = 0;
        gazeX = 0;
        gazeY = 0;
        targetGazeX = 0;
        targetGazeY = 0;
        eyeReveal = 0;
        targetEyeReveal = 0;
        wobbleEnergy = 0;
        pulseActive = false;
        clockGlowPulse = 0;
        clockWarp = createClockWarpState();
        pointerActiveInHero = false;
        pointerHoveringInteractive = false;
        renderCurrentFrame();
        canvas.dataset.settled = 'true';
        canvas.dataset.lensActive = 'false';
        canvas.dataset.clockWarp = 'armed';
      } else {
        wakeLoop();
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      stopLoop();
      // WebGL spec §5.15.2 destroys pre-loss objects automatically; discard reference so
      // restoration/unmount never calls gl.delete* on invalidated pre-loss handles.
      renderer = null;
    };

    const handleContextRestored = () => {
      if (disposed) return;
      renderer = initRenderer(canvas);
      if (renderer) {
        canvas.dataset.renderer = renderer.kind;
        syncCanvasSize();
        renderCurrentFrame();
        if (!reducedMotion && !isSettled()) {
          wakeLoop();
        } else {
          stopLoop();
          canvas.dataset.settled = 'true';
        }
      }
    };

    // Theme synchronization (.dark class on <html>)
    const themeObserver = new MutationObserver(() => {
      const nextLight = !document.documentElement.classList.contains('dark');
      if (nextLight !== isLightMode) {
        isLightMode = nextLight;
        renderCurrentFrame();
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    // Resize handling
    let resizeObserver: ResizeObserver | null = null;
    const handleResize = () => {
      syncCanvasSize();
      renderCurrentFrame();
      if (!reducedMotion && !isSettled()) {
        wakeLoop();
      } else {
        stopLoop();
        canvas.dataset.settled = 'true';
      }
    };
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(section);
    }

    // Off-screen pause via IntersectionObserver
    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isSectionVisible = entry.isIntersecting;
          if (!isSectionVisible) {
            stopLoop();
          } else {
            if (!reducedMotion) {
              const rect = section.getBoundingClientRect();
              if (rect.height > 0) {
                targetScroll = clampNum(-rect.top / rect.height, 0, 1);
              }
            }
            if (!isSettled()) {
              wakeLoop();
            }
          }
        },
        { threshold: 0 }
      );
      intersectionObserver.observe(section);
    }

    section.addEventListener('pointermove', handlePointerMove, { passive: true });
    section.addEventListener('pointerdown', handlePointerDown, { passive: true });
    section.addEventListener('pointerup', handlePointerUpOrCancel, { passive: true });
    section.addEventListener('pointercancel', handlePointerUpOrCancel, { passive: true });
    section.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    section.addEventListener('touchstart', handleTouchStart, { passive: true });
    section.addEventListener('touchmove', handleTouchMove, { passive: true });
    section.addEventListener('touchend', handleTouchEnd, { passive: true });
    section.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    motionQuery.addEventListener('change', handleMotionChange);
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    // Initial size + immediate first frame + entrance sweep (or single static frame if reduced motion)
    syncCanvasSize();
    renderCurrentFrame();

    if (reducedMotion) {
      canvas.dataset.settled = 'true';
    } else {
      wakeLoop();
    }

    return () => {
      disposed = true;
      stopLoop();
      themeObserver.disconnect();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      section.removeEventListener('pointermove', handlePointerMove);
      section.removeEventListener('pointerdown', handlePointerDown);
      section.removeEventListener('pointerup', handlePointerUpOrCancel);
      section.removeEventListener('pointercancel', handlePointerUpOrCancel);
      section.removeEventListener('pointerleave', handlePointerLeave);
      section.removeEventListener('touchstart', handleTouchStart);
      section.removeEventListener('touchmove', handleTouchMove);
      section.removeEventListener('touchend', handleTouchEnd);
      section.removeEventListener('touchcancel', handleTouchEnd);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery.removeEventListener('change', handleMotionChange);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      renderer?.dispose();
      eyeRenderer.dispose();
    };
  }, [sectionRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`absolute inset-0 w-full h-full pointer-events-none select-none transition-[opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
        ready ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );
}
