'use client';

import type React from 'react';
import { useEffect, useRef, useState } from 'react';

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
}

interface GlassRenderer {
  kind: RendererKind;
  render: (u: UniformState) => void;
  dispose: () => void;
}

const SWEEP_DURATION_S = 2.5;
const PULSE_DURATION_S = 0.88;
const SETTLE_EPS = 0.001;

const VERT_WEBGL2 = `#version 300 es
in vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_BODY = `
uniform vec2 uResolution;
uniform vec2 uFocal;
uniform float uEntrance;
uniform float uTilt;
uniform float uScroll;
uniform float uPulse;
uniform float uPulsePhase;
uniform vec2 uPulseOrigin;
uniform float uLightMode;
uniform float uReedCount;
uniform float uMobile;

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

  float bladeEnv = exp(-pow((dAlong + 0.03) / (0.58 + pulse * 0.10), 2.0));

  // 1. Primary Signal Vermilion architectural light aperture
  float coreW = 0.028 + pulse * 0.014;
  float core = exp(-pow(bladeDist / coreW, 2.0)) * bladeEnv;

  // 2. Asymmetric internal vermilion scatter (sharper shadow edge, luminous open flank)
  float glowW = bladeDist > 0.0 ? (0.145 + pulse * 0.045) : (0.068 + pulse * 0.022);
  float glow = exp(-pow(bladeDist / glowW, 2.0)) * exp(-pow((dAlong - 0.02) / 0.72, 2.0));

  // Secondary caustic vermilion glint refracted off the adjacent plane
  float caustic =
    exp(-pow((bladeDist - 0.165) / 0.082, 2.0)) *
    exp(-pow((dAlong + 0.11) / 0.46, 2.0)) * 0.34;

  // 3. Cool architectural silver / slate sculptural counter-planes
  float silverRim =
    smoothstep(-0.22, -0.02, bladeDist) *
    (1.0 - smoothstep(0.01, 0.20, bladeDist)) *
    bladeEnv;
  float silverUpper =
    exp(-pow((bladeDist + 0.115) / 0.135, 2.0)) *
    exp(-pow((dAlong + 0.16) / 0.68, 2.0));
  float silverLower =
    exp(-pow((bladeDist - 0.265) / 0.165, 2.0)) *
    exp(-pow((dAlong - 0.18) / 0.62, 2.0)) * 0.68;

  float silver = clamp(silverUpper * 0.88 + silverLower + silverRim * 0.24, 0.0, 1.3);

  return vec3(
    core * (1.0 + pulse * 0.42),
    clamp(glow + caustic, 0.0, 1.25),
    silver
  );
}

vec4 computeGlassColor(vec2 fragCoord) {
  vec2 uv = vec2(fragCoord.x / uResolution.x, 1.0 - fragCoord.y / uResolution.y);
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float ax = min(aspect, 1.85);

  // Cylindrical vertical architectural glass flutes
  float fluteCoord = uv.x * uReedCount;
  float fluteIdx = floor(fluteCoord);
  float phase = fract(fluteCoord);

  float angle = (phase - 0.5) * 3.14159265;
  float nx = sin(angle);
  float nz = sqrt(max(0.06, 1.0 - nx * nx));

  // Subtle per-flute index variance for authentic cast architectural glass
  float fluteHash = fract(sin(fluteIdx * 91.7 + 13.37) * 43758.5453) - 0.5;

  // Damped tap/click optical wave across the flutes
  float distPulse = length((uv - uPulseOrigin) * vec2(ax, 1.0));
  float ripple = sin(distPulse * 14.0 - uPulsePhase) * exp(-distPulse * 2.8) * uPulse;

  // Stepped cylindrical refraction + curved horizontal bending
  float reedCenter = (fluteIdx + 0.5) / uReedCount;
  float steppedX = mix(uv.x, reedCenter, 0.44);
  float refractAmp = (0.044 + uPulse * 0.015) * (1.0 + fluteHash * 0.14);
  float refX = steppedX + nx * refractAmp + ripple * 0.016;
  float refY = uv.y + (1.0 - nz) * 0.014 + uScroll * 0.13 + ripple * 0.009;

  // Tight warm-to-cool optical dispersion strictly within palette (zero rainbow)
  float disp = nx * (0.0085 + uPulse * 0.003);
  vec3 fieldWarm = evalField(vec2(refX + disp, refY), uFocal, ax, uTilt, uScroll, uPulse);
  vec3 fieldMid = evalField(vec2(refX, refY), uFocal, ax, uTilt, uScroll, uPulse);
  vec3 fieldCool = evalField(vec2(refX - disp, refY), uFocal, ax, uTilt, uScroll, uPulse);

  float vermCore = mix(fieldMid.x, fieldWarm.x, 0.65);
  float vermGlow = mix(fieldMid.y, fieldWarm.y, 0.55);
  float silver = mix(fieldMid.z, fieldCool.z, 0.62);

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

  // Micro-Fresnel, grazing specular catchlights, and recessed reed grooves
  float fresnel = pow(1.0 - nz, 2.2);
  float specShoulder =
    exp(-pow((phase - 0.16) / 0.048, 2.0)) +
    exp(-pow((phase - 0.85) / 0.042, 2.0)) * 0.62;
  float groove = smoothstep(0.11, 0.0, phase) + smoothstep(0.89, 1.0, phase);
  float cylShade = nx * 0.5 + 0.5;

  // --- Dark Studio Palette (#0B0E11, #E84A27 / #FF7A52, #8FA1B3 / #C4CDD6) ---
  vec3 darkBg = vec3(0.0431, 0.0549, 0.0667);
  vec3 darkGlassBody = vec3(0.0784, 0.1020, 0.1255);
  vec3 darkSilver = vec3(0.5608, 0.6314, 0.7020);
  vec3 darkSilverHi = vec3(0.7686, 0.8039, 0.8392);
  vec3 darkVermMid = vec3(0.9098, 0.2902, 0.1529);
  vec3 darkVermCore = vec3(1.0000, 0.4784, 0.3216);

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

  // --- Light Studio Palette (#F7F8FA, #C43414 / #E04F2B, #8A97A6 / #DCE3EC) ---
  vec3 lightBg = vec3(0.9686, 0.9725, 0.9804);
  vec3 lightGlassTint = vec3(0.9176, 0.9333, 0.9529);
  vec3 lightSlateShadow = vec3(0.5412, 0.5922, 0.6510);
  vec3 lightSlateGroove = vec3(0.6902, 0.7373, 0.7882);
  vec3 lightVermDeep = vec3(0.7686, 0.2039, 0.0784);
  vec3 lightVermBright = vec3(0.8784, 0.3098, 0.1686);
  vec3 lightSpec = vec3(1.0000, 1.0000, 1.0000);

  vec3 colLight = mix(lightBg, lightGlassTint, fieldMask * (0.34 + 0.30 * (1.0 - cylShade)));
  colLight = mix(colLight, lightSlateShadow, clamp(silver * fieldMask * 0.36, 0.0, 0.42));
  colLight = mix(colLight, lightVermDeep, clamp(vermGlow * vermMask * 0.58, 0.0, 0.68));
  colLight = mix(colLight, lightVermBright, clamp(vermCore * vermMask * 0.84, 0.0, 0.88));

  float lightPresence = fieldMask * (0.32 + 0.68 * clamp(silver + vermGlow, 0.0, 1.0));
  colLight = mix(colLight, lightSlateGroove, groove * lightPresence * 0.44);

  float lightLocal = clamp(0.28 + silver * 0.72 + vermGlow * 0.85 + vermCore, 0.0, 1.40);
  colLight = mix(colLight, lightSpec, clamp(specShoulder * lightLocal * fieldMask * 0.62, 0.0, 0.72));
  colLight = mix(colLight, lightSpec, clamp(fresnel * fieldMask * 0.24, 0.0, 0.32));

  vec3 col = mix(colDark, colLight, uLightMode);

  // Static architectural frosted-glass micro-grain (eliminates banding without flickering)
  float grain =
    (fract(sin(dot(fragCoord, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.015;
  col += grain * fieldMask;

  return vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const FRAG_WEBGL2 = `#version 300 es
precision highp float;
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
${FRAG_BODY}
void main() {
  gl_FragColor = computeGlassColor(gl_FragCoord.xy);
}
`;

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeOutExpNormalized(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const k = 5.2;
  return (1 - Math.exp(-k * t)) / (1 - Math.exp(-k));
}

function computeReedCount(cssWidth: number): number {
  return clamp(Math.round(16 + (cssWidth / 1440) * 34), 22, 56);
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
  if (!buffer) {
    gl.deleteProgram(program);
    return null;
  }

  // Single oversized triangle covering the entire clip space
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

  const posLoc = gl.getAttribLocation(program, 'aPos');
  const locs = {
    uResolution: gl.getUniformLocation(program, 'uResolution'),
    uFocal: gl.getUniformLocation(program, 'uFocal'),
    uEntrance: gl.getUniformLocation(program, 'uEntrance'),
    uTilt: gl.getUniformLocation(program, 'uTilt'),
    uScroll: gl.getUniformLocation(program, 'uScroll'),
    uPulse: gl.getUniformLocation(program, 'uPulse'),
    uPulsePhase: gl.getUniformLocation(program, 'uPulsePhase'),
    uPulseOrigin: gl.getUniformLocation(program, 'uPulseOrigin'),
    uLightMode: gl.getUniformLocation(program, 'uLightMode'),
    uReedCount: gl.getUniformLocation(program, 'uReedCount'),
    uMobile: gl.getUniformLocation(program, 'uMobile'),
  };

  return {
    kind: preferWebGL2 ? 'webgl2' : 'webgl1',
    render(u: UniformState) {
      if (gl.isContextLost()) return;
      gl.viewport(0, 0, u.width, u.height);
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      if (posLoc >= 0) {
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
      }

      gl.uniform2f(locs.uResolution, u.width, u.height);
      gl.uniform2f(locs.uFocal, u.focalX, u.focalY);
      gl.uniform1f(locs.uEntrance, u.entrance);
      gl.uniform1f(locs.uTilt, u.tilt);
      gl.uniform1f(locs.uScroll, u.scroll);
      gl.uniform1f(locs.uPulse, u.pulse);
      gl.uniform1f(locs.uPulsePhase, u.pulsePhase);
      gl.uniform2f(locs.uPulseOrigin, u.pulseOriginX, u.pulseOriginY);
      gl.uniform1f(locs.uLightMode, u.lightMode);
      gl.uniform1f(locs.uReedCount, u.reedCount);
      gl.uniform1f(locs.uMobile, u.mobile);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      if (!gl.isContextLost()) {
        gl.bindBuffer(gl.ARRAY_BUFFER, null);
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
      const aspect = w / Math.max(h, 1);
      const ax = Math.min(aspect, 1.85);
      const theta = 0.59 + u.tilt * 0.12 + u.scroll * 0.08;
      const cosA = Math.cos(theta);
      const sinA = Math.sin(theta);

      const minU = isMobile ? 0.10 : 0.30;

      for (let i = 0; i < reeds; i += 1) {
        const uCenter = (i + 0.5) / reeds;
        if (uCenter < minU) continue;

        const rx = i * reedW;
        const drawW = reedW + 0.75;

        // Deterministic per-flute optical index variance
        const hash = Math.sin(i * 91.7 + 13.37) * 43758.5453;
        const fluteHash = hash - Math.floor(hash) - 0.5;

        const dx = (uCenter - u.focalX) * ax;
        // Vertical intersection of the diagonal vermilion aperture with this glass reed
        const yBlade = u.focalY - (dx * cosA) / sinA - u.scroll * 0.13 + fluteHash * 0.018;

        // Distance along diagonal for sculptural envelope attenuation
        const dAlong = -dx * sinA + (yBlade - u.focalY) * cosA;
        const bladeEnv = Math.exp(-Math.pow((dAlong + 0.03) / (0.62 + u.pulse * 0.12), 2));

        // Tap pulse optical wave per reed
        const pulseDist = Math.hypot((uCenter - u.pulseOriginX) * ax, yBlade - u.pulseOriginY);
        const ripple =
          Math.sin(pulseDist * 14.0 - u.pulsePhase) * Math.exp(-pulseDist * 2.8) * u.pulse;

        const horizMask = isMobile
          ? smoothstep(0.12, 0.58, uCenter)
          : smoothstep(0.32, 0.66, uCenter);
        const vermHoriz = isMobile
          ? smoothstep(0.18, 0.60, uCenter)
          : smoothstep(0.38, 0.66, uCenter);

        const mask = horizMask * u.entrance;
        const vMask = vermHoriz * u.entrance;
        if (mask <= 0.004) continue;

        // 1. Stepped vertical light gradient centered on the true diagonal intersection
        // Using off-canvas endpoints lets far reeds clip naturally without edge hotspots
        const yCenterPx = (yBlade + ripple * 0.04) * h;
        const beamSpan = h * (0.64 + u.pulse * 0.12);
        const grad = ctx.createLinearGradient(rx, yCenterPx - beamSpan, rx, yCenterPx + beamSpan);

        const vermStrength = clamp((0.68 + u.pulse * 0.26) * bladeEnv * vMask, 0, 0.95);
        const coreStrength = clamp((0.88 + u.pulse * 0.28) * bladeEnv * vMask, 0, 0.98);
        const silverStrength = clamp(0.44 * mask, 0, 0.65);

        if (isLight) {
          grad.addColorStop(0.0, `rgba(234, 239, 243, ${(0.28 * mask).toFixed(3)})`);
          grad.addColorStop(0.24, `rgba(138, 151, 166, ${(silverStrength * 0.56).toFixed(3)})`);
          grad.addColorStop(0.41, `rgba(196, 52, 20, ${(vermStrength * 0.28).toFixed(3)})`);
          grad.addColorStop(0.50, `rgba(224, 79, 43, ${(coreStrength * 0.84).toFixed(3)})`);
          grad.addColorStop(0.62, `rgba(196, 52, 20, ${(vermStrength * 0.34).toFixed(3)})`);
          grad.addColorStop(0.82, `rgba(138, 151, 166, ${(silverStrength * 0.44).toFixed(3)})`);
          grad.addColorStop(1.0, `rgba(234, 239, 243, ${(0.20 * mask).toFixed(3)})`);
        } else {
          grad.addColorStop(0.0, `rgba(20, 26, 32, ${(0.34 * mask).toFixed(3)})`);
          grad.addColorStop(0.24, `rgba(143, 161, 179, ${(silverStrength * 0.68).toFixed(3)})`);
          grad.addColorStop(0.41, `rgba(232, 74, 39, ${(vermStrength * 0.40).toFixed(3)})`);
          grad.addColorStop(0.50, `rgba(255, 122, 82, ${(coreStrength * 0.94).toFixed(3)})`);
          grad.addColorStop(0.62, `rgba(232, 74, 39, ${(vermStrength * 0.50).toFixed(3)})`);
          grad.addColorStop(0.82, `rgba(143, 161, 179, ${(silverStrength * 0.48).toFixed(3)})`);
          grad.addColorStop(1.0, `rgba(20, 26, 32, ${(0.22 * mask).toFixed(3)})`);
        }

        ctx.fillStyle = grad;
        ctx.fillRect(rx, 0, drawW, h);

        // 2. Cylindrical flute relief: recessed seams + grazing Fresnel specular catchlights
        const localEnergy = clamp(0.28 + bladeEnv * 0.85 + u.pulse * 0.25, 0.25, 1.25);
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
          ribGrad.addColorStop(0.70, `rgba(143, 161, 179, ${(0.07 * mask).toFixed(3)})`);
          ribGrad.addColorStop(0.86, `rgba(${sr}, ${sg}, ${sb}, ${secSpecA})`);
          ribGrad.addColorStop(1.0, `rgba(5, 7, 10, ${grooveA})`);
        }

        ctx.fillStyle = ribGrad;
        ctx.fillRect(rx, 0, drawW, h);
      }

      // 3. Clean left-side, top-nav, bottom-edge, and mobile text clearing into pure --bg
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

    canvas.dataset.renderer = renderer.kind;
    canvas.dataset.settled = 'false';

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;
    let isLightMode = !document.documentElement.classList.contains('dark');
    let isSectionVisible = true;
    let isTabVisible = !document.hidden;

    let cssWidth = Math.max(1, section.clientWidth);
    let cssHeight = Math.max(1, section.clientHeight);
    let isMobile = cssWidth < 640;
    let [restX, restY] = getRestingFocal(isMobile);

    // Optical & spring state (mutable, zero React re-renders per frame)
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

    let rafId: number | null = null;
    let lastTimeMs: number | null = null;
    let hasPaintedFirstFrame = false;
    let disposed = false;

    const syncCanvasSize = () => {
      const rect = section.getBoundingClientRect();
      cssWidth = Math.max(1, Math.round(rect.width));
      cssHeight = Math.max(1, Math.round(rect.height));

      const nextMobile = cssWidth < 640;
      if (nextMobile !== isMobile) {
        isMobile = nextMobile;
        [restX, restY] = getRestingFocal(isMobile);
        targetX = restX;
        targetY = restY;
        if (reducedMotion) {
          curX = restX;
          curY = restY;
        }
      }

      const maxDpr = renderer?.kind === 'canvas2d' ? 1.5 : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const nextW = Math.max(1, Math.round(cssWidth * dpr));
      const nextH = Math.max(1, Math.round(cssHeight * dpr));

      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
    };

    const renderCurrentFrame = () => {
      if (!renderer || disposed) return;

      const sweepT = clamp(sweepElapsed / SWEEP_DURATION_S, 0, 1);
      const sweepEase = easeOutExpNormalized(sweepT);

      // Sweeps smoothly from offstage right into the balanced architectural resting pose
      const sweepOffsetX = (1 - sweepEase) * 0.40;
      const sweepOffsetY = (1 - sweepEase) * -0.10;
      const entranceIntensity = reducedMotion ? 1 : 0.34 + 0.66 * sweepEase;

      let pulseAmp = 0;
      let pulsePhase = 0;
      if (pulseActive && !reducedMotion) {
        const attack = Math.sin(clamp(pulseAge / 0.11, 0, 1) * Math.PI * 0.5);
        const decay = Math.exp(-pulseAge * 5.0);
        const tailFade = 1 - smoothstep(PULSE_DURATION_S - 0.14, PULSE_DURATION_S, pulseAge);
        pulseAmp = attack * decay * tailFade;
        pulsePhase = pulseAge * 7.8;
      }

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
      });

      if (!hasPaintedFirstFrame) {
        hasPaintedFirstFrame = true;
        setReady(true);
      }
    };

    const isSettled = () => {
      if (reducedMotion) return true;
      const sweepDone = sweepElapsed >= SWEEP_DURATION_S;
      const posDone = Math.hypot(targetX - curX, targetY - curY) < SETTLE_EPS;
      const velDone = Math.hypot(velX, velY) < SETTLE_EPS;
      const tiltDone = Math.abs(targetTilt - curTilt) < SETTLE_EPS;
      const scrollDone = Math.abs(targetScroll - curScroll) < SETTLE_EPS;
      return sweepDone && posDone && velDone && tiltDone && scrollDone && !pulseActive;
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTimeMs = null;
    };

    const tick = (nowMs: number) => {
      rafId = null;
      if (disposed || !isSectionVisible || !isTabVisible) {
        lastTimeMs = null;
        return;
      }

      // Advance entrance sweep, tap pulse, and spring in real wall-clock time so
      // low-FPS or software WebGL devices still settle reliably on schedule.
      const wallDt =
        lastTimeMs === null ? 1 / 60 : clamp((nowMs - lastTimeMs) / 1000, 0.001, 0.5);
      lastTimeMs = nowMs;

      if (!reducedMotion) {
        if (sweepElapsed < SWEEP_DURATION_S) {
          sweepElapsed = Math.min(SWEEP_DURATION_S, sweepElapsed + wallDt);
        }

        // Sub-step critically-damped spring (<= 16ms increments) for unconditional stability
        const maxSubStep = 0.016;
        const steps = Math.min(32, Math.max(1, Math.ceil(wallDt / maxSubStep)));
        const subDt = wallDt / steps;
        const stiffness = 56;
        const damping = 15.0;
        for (let s = 0; s < steps; s += 1) {
          const ax = (targetX - curX) * stiffness - velX * damping;
          const ay = (targetY - curY) * stiffness - velY * damping;
          velX += ax * subDt;
          velY += ay * subDt;
          curX += velX * subDt;
          curY += velY * subDt;
        }

        const lerpRate = 1 - Math.exp(-11.0 * wallDt);
        curTilt += (targetTilt - curTilt) * lerpRate;
        curScroll += (targetScroll - curScroll) * lerpRate;

        if (pulseActive) {
          pulseAge += wallDt;
          if (pulseAge >= PULSE_DURATION_S) {
            pulseActive = false;
            pulseAge = 0;
          }
        }
      }

      if (isSettled()) {
        curX = targetX;
        curY = targetY;
        velX = 0;
        velY = 0;
        curTilt = targetTilt;
        curScroll = targetScroll;
        pulseActive = false;
        renderCurrentFrame();
        canvas.dataset.settled = 'true';
        lastTimeMs = null;
        return;
      }

      renderCurrentFrame();
      rafId = window.requestAnimationFrame(tick);
    };

    const wakeLoop = () => {
      if (disposed || !isSectionVisible || !isTabVisible) return;
      if (reducedMotion) {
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

    const updateTargetFromClient = (clientX: number, clientY: number) => {
      if (reducedMotion) return;
      const rect = section.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = clamp((clientX - rect.left) / rect.width, 0, 1);
      const ny = clamp((clientY - rect.top) / rect.height, 0, 1);

      if (isMobile) {
        targetX = 0.62 + nx * 0.28;
        targetY = 0.10 + ny * 0.12;
      } else {
        targetX = 0.62 + nx * 0.30;
        targetY = 0.28 + ny * 0.38;
      }
      targetTilt = nx - 0.5;
      wakeLoop();
    };

    const handlePointerMove = (e: PointerEvent) => {
      updateTargetFromClient(e.clientX, e.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      updateTargetFromClient(touch.clientX, touch.clientY);
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (reducedMotion) return;
      const rect = section.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = clamp((e.clientX - rect.left) / rect.width, 0, 1);
      const ny = clamp((e.clientY - rect.top) / rect.height, 0, 1);

      pulseOriginX = Math.max(isMobile ? 0.36 : 0.48, nx);
      pulseOriginY = ny;
      pulseAge = 0;
      pulseActive = true;
      updateTargetFromClient(e.clientX, e.clientY);
      wakeLoop();
    };

    const handlePointerLeave = () => {
      if (reducedMotion) return;
      targetX = restX;
      targetY = restY;
      targetTilt = 0;
      wakeLoop();
    };

    const handleScroll = () => {
      if (reducedMotion || !isSectionVisible) return;
      const rect = section.getBoundingClientRect();
      if (rect.height <= 0) return;
      targetScroll = clamp(-rect.top / rect.height, 0, 1);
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
        pulseActive = false;
        renderCurrentFrame();
        canvas.dataset.settled = 'true';
      } else {
        wakeLoop();
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      stopLoop();
    };

    const handleContextRestored = () => {
      if (disposed) return;
      renderer?.dispose();
      renderer = initRenderer(canvas);
      if (renderer) {
        canvas.dataset.renderer = renderer.kind;
        syncCanvasSize();
        renderCurrentFrame();
        if (!isSettled()) wakeLoop();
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
                targetScroll = clamp(-rect.top / rect.height, 0, 1);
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
    section.addEventListener('touchmove', handleTouchMove, { passive: true });
    section.addEventListener('pointerdown', handlePointerDown, { passive: true });
    section.addEventListener('pointerleave', handlePointerLeave, { passive: true });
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
      section.removeEventListener('touchmove', handleTouchMove);
      section.removeEventListener('pointerdown', handlePointerDown);
      section.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery.removeEventListener('change', handleMotionChange);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      renderer?.dispose();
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
