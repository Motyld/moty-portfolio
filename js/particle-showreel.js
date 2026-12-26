// 01 / GPU WebGL Particle Showreel for MOTY (@dirtymoty)
// Pure WebGL (gl.POINTS) rendering ~116,000-162,000 ultra-fine micro-particles on a 100% transparent canvas:
//   - Seamless Cinema Obsidian (#0A0A0B) native background (premultiplied alpha, gl.clearColor(0,0,0,0))
//   - Soft top & bottom particle alpha dissolve directly into #0A0A0B with zero borders or boxes
//   - High fill factor (~0.96-1.08 * step) + delicate filmic brightness lift so frames stay vivid and alive
//   - Quiet asynchronous per-particle XY micro-drift at rest (~1.6-2.4 CSS px, unique phase & speed per dot)
//   - Zero size/alpha/brightness pulsation, zero ripple rings, zero synchronous waves or spring bounce
//   - Slide transition (~1.35s): horizontal gather from both sides into center mist -> color crossfade -> bloom back out (ZERO rotation)
//   - Tactile 1:1 CSS-pixel cursor physics (zero left/right perspective offset):
//       * Compact neat black core dot (~15-16.5px radius) directly under the cursor (minimal living cursor with cursor: none)
//       * Smooth outward density gradient from airy fine grains near core to full dense image at ~115-122px
//       * Ring-buffered inertial delay wake (~0.52s strictly monotonic exponential settle behind cursor movement)
//   - Scroll down dissolves particles smoothly into Z-depth all the way to alpha = 0
//   - Clean native <img> fallback with CSS edge mask on mobile (<=768px), coarse pointer, reduced motion, or no WebGL

const TRAIL_COUNT = 12;
const TRAIL_LIFE_SEC = 0.56;

const VERT_SRC = `
precision highp float;

attribute vec2 aPos;
attribute vec4 aColorA;
attribute vec4 aColorB;
attribute vec3 aSeed;

uniform vec2 uSize;
uniform float uDpr;
uniform float uStep;
uniform float uTime;
uniform float uMorph;
uniform float uScroll;
uniform vec2 uMouse;
uniform vec2 uMouseVel;
uniform float uMouseStrength;
uniform float uTrailActive;
uniform vec4 uTrailPos[${TRAIL_COUNT}];
uniform vec2 uTrailVel[${TRAIL_COUNT}];

varying vec3 vColor;
varying float vAlpha;

float easeInOutCubic(float t) {
  return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) * 0.5;
}

void main() {
  float m = clamp(uMorph, 0.0, 1.0);
  vec2 center = uSize * 0.5;

  // 1. Base 1:1 CSS pixel position + quiet asynchronous per-particle XY micro-drift at rest (~1.6-2.4 CSS px)
  //    Each micro-particle has its own uncorrelated phase & speed (z stays 0.0 -> persp === 1.0, zero size/alpha/color pulse)
  float driftAmp = 1.6 + 0.8 * fract(aSeed.x * 7.31 + aSeed.y * 13.73 + aSeed.z * 19.19);
  float speedX1 = 0.78 + 0.68 * fract(aSeed.x * 11.71 + aSeed.z * 5.37);
  float speedY1 = 0.74 + 0.72 * fract(aSeed.y * 13.19 + aSeed.x * 6.83);
  float speedX2 = 1.38 + 0.86 * fract(aSeed.z * 17.41 + aSeed.y * 4.29);
  float speedY2 = 1.32 + 0.90 * fract(aSeed.x * 15.83 + aSeed.z * 8.11);

  float phaseX1 = fract(aSeed.x * 19.37 + aSeed.y * 7.13) * 6.2831853;
  float phaseY1 = fract(aSeed.y * 23.71 + aSeed.z * 11.29) * 6.2831853;
  float phaseX2 = fract(aSeed.z * 31.17 + aSeed.x * 13.41) * 6.2831853;
  float phaseY2 = fract(aSeed.x * 29.03 + aSeed.z * 17.83) * 6.2831853;

  vec2 idleDrift = vec2(
    sin(uTime * speedX1 + phaseX1) * 0.68 + cos(uTime * speedX2 + phaseX2) * 0.32,
    cos(uTime * speedY1 + phaseY1) * 0.68 + sin(uTime * speedY2 + phaseY2) * 0.32
  ) * driftAmp;

  vec2 pos = aPos + idleDrift;

  // Color & luminance blend concentrated in center mist (0.40 -> 0.60)
  float colMix = smoothstep(0.40, 0.60, m);
  vec3 col = mix(aColorA.rgb, aColorB.rgb, colMix);
  float lum = mix(aColorA.a, aColorB.a, colMix);

  // 2. Horizontal Center-Gather -> Center-Bloom Slide Transition (ZERO rotation, ZERO flip)
  float morphZ = 0.0;
  float gatherPeak = 0.0;
  if (m > 0.0005 && m < 0.9995) {
    float normX = abs(aPos.x - center.x) / max(1.0, center.x);
    float stagger = (aSeed.z - 0.5) * 0.10 + (normX - 0.5) * 0.06;
    float localM = clamp(m + stagger * sin(m * 3.14159265), 0.0, 1.0);

    float gather = localM < 0.5
      ? easeInOutCubic(localM * 2.0)
      : easeInOutCubic((1.0 - localM) * 2.0);
    gatherPeak = gather;

    // Pull horizontally from left & right edges toward a soft organic sand column at center
    float mistSpreadX = (aSeed.x - 0.5) * uSize.x * 0.22 + (aSeed.y - 0.5) * 90.0;
    float targetCenterX = center.x + mistSpreadX;
    pos.x = mix(pos.x, targetCenterX, gather * 0.94);

    // Subtle organic vertical breathing inside the center stream (no spin, no inversion)
    pos.y += (aSeed.y - 0.5) * 42.0 * gather;
    morphZ = ((aSeed.z - 0.5) * 200.0 + (lum - 0.5) * 110.0) * gather;
  }

  // Steady per-particle stochastic dispersion basis (zero time oscillation)
  float sAngle = fract(aSeed.x * 13.371 + aSeed.y * 7.913 + aSeed.z * 5.237) * 6.2831853;
  vec2 scatterDir = vec2(cos(sAngle), sin(sAngle));
  float sRand = fract(aSeed.y * 17.137 + aSeed.z * 11.419 + aSeed.x * 3.719);
  float sAmp = 0.36 + 0.64 * sRand;

  // 3. Exact 1:1 CSS-pixel Tactile Matter Physics (zero pulsation, zero ripples):
  //    (a) Smooth, strictly monotonic inertial delay wake (~0.52s viscous settle behind cursor path)
  //    (b) Compact neat black core dot (~15-16.5px radius) + smooth outward density gradient (~115-122px)
  float coreR = clamp(14.2 + uSize.x * 0.0011, 15.0, 16.5);
  float outerR = clamp(96.0 + uSize.x * 0.0135, 112.0, 124.0);

  float hoverEnergy = 0.0;
  float wakeEnergy = 0.0;
  float coreMask = 1.0;

  vec2 wakeDisp = vec2(0.0);

  // 3a. Ring-buffered monotonic inertial delay wake
  if (uTrailActive > 0.5) {
    for (int i = 0; i < ${TRAIL_COUNT}; i++) {
      vec4 tPos = uTrailPos[i];
      float baseAmp = tPos.w;
      if (baseAmp <= 0.001) continue;

      float age = max(0.0, uTime - tPos.z);
      if (age >= ${TRAIL_LIFE_SEC.toFixed(2)}) continue;

      float wakeR = outerR * (0.74 - 0.18 * (age / ${TRAIL_LIFE_SEC.toFixed(2)}));
      vec2 td = pos - tPos.xy;
      float d2 = dot(td, td);
      if (d2 > wakeR * wakeR) continue;

      float dist = sqrt(d2);
      vec2 tDir = dist > 0.001 ? td / dist : scatterDir;

      // Purely monotonic exponential decay (no bounce, no spring oscillation, no rings)
      float wakeDecay = exp(-age * 4.2) * (1.0 - smoothstep(0.32, ${TRAIL_LIFE_SEC.toFixed(2)}, age));
      float wAmp = baseAmp * wakeDecay;

      float wn = 1.0 - dist / wakeR;
      float ww = wn * wn * (3.0 - 2.0 * wn) * wAmp;

      float wRadial = ww * (9.0 * (1.0 - 0.32 * (dist / wakeR)));
      float wScatter = uStep * 3.10 * sAmp * ww;
      vec2 wDrag = uTrailVel[i] * (ww * (0.32 + 0.32 * aSeed.z));

      wakeDisp += tDir * wRadial + scatterDir * wScatter + wDrag;
      wakeEnergy += ww * 0.76;
    }

    // Smooth physical saturation so rapid sweeps stay velvety and coherent
    float wLen = length(wakeDisp);
    if (wLen > 0.001) {
      wakeDisp *= (24.0 * (1.0 - exp(-wLen / 24.0))) / wLen;
    }
    wakeEnergy = clamp(wakeEnergy / (1.0 + wakeEnergy * 0.52), 0.0, 0.85);

    pos += wakeDisp;
  }

  // 3b. Primary cursor core dot + smooth density gradient to outerR (~115-122px)
  if (uMouseStrength > 0.002) {
    vec2 diff = pos - uMouse;
    float dist = length(diff);

    if (dist < outerR) {
      float norm = 1.0 - dist / outerR;
      float grad = norm * norm * (3.0 - 2.0 * norm);
      float coreWeight = pow(max(norm, 0.0001), 1.45) * uMouseStrength;
      float wave = grad * uMouseStrength;

      vec2 dir = dist > 0.001 ? diff / dist : vec2(cos(aSeed.x * 6.2831853), sin(aSeed.x * 6.2831853));
      float coreRim = coreR * (0.93 + 0.16 * aSeed.z);

      // Gentle radial push that opens a compact neat black core without building a harsh compressed wall
      float radialPush = coreRim * coreWeight;

      // Per-particle stochastic dispersion strongest near core, smoothly vanishing at outerR
      float velBoost = 1.0 + clamp(length(uMouseVel) * 0.025, 0.0, 0.34);
      float scatterPx = uStep * 3.15 * sAmp * wave * velBoost;

      // Subtle directional wake right at the pointer tip
      vec2 velWake = uMouseVel * (wave * (0.12 + 0.20 * aSeed.z));

      pos += dir * radialPush + scatterDir * scatterPx + velWake;
      hoverEnergy = wave;
    }

    // Enforce clean compact black core directly under cursor (prevents stray scattered grains inside core)
    vec2 postDiff = pos - uMouse;
    float postDist = length(postDiff);
    float minCore = coreR * (0.92 + 0.14 * aSeed.z) * uMouseStrength;
    if (postDist < minCore) {
      vec2 pushDir = postDist > 0.001 ? postDiff / postDist : scatterDir;
      pos = uMouse + pushDir * minCore;
      postDist = minCore;
      hoverEnergy = max(hoverEnergy, uMouseStrength);
    }

    // Crisp soft feather on the immediate core rim (~15-16.5px radius)
    float innerFeather = smoothstep(coreR * 0.80 * uMouseStrength, coreR * 1.06 * uMouseStrength + 0.001, postDist);
    coreMask = mix(1.0, innerFeather, uMouseStrength);
  }

  // 4. Scroll down Z-depth dissolve (Hero -> Selected Works, fades all the way to alpha = 0)
  float scrollZ = 0.0;
  float scrollEase = uScroll * uScroll * (3.0 - 2.0 * uScroll);
  if (scrollEase > 0.001) {
    float scAngle = aSeed.x * 6.2831853;
    float spread = (32.0 + aSeed.z * 84.0) * scrollEase;
    pos.x += cos(scAngle) * spread;
    pos.y += sin(scAngle) * spread * 0.72 - (44.0 + aSeed.z * 82.0) * scrollEase;
    scrollZ = ((lum * 2.0 - 1.0) * 220.0 + (aSeed.y * 2.0 - 1.0) * 260.0) * scrollEase;
  }

  // Apply perspective ONLY to morphZ + scrollZ (at rest z = 0 -> persp === 1.0000 everywhere!)
  float z = morphZ + scrollZ;
  float focal = 820.0;
  float persp = z == 0.0 ? 1.0 : focal / max(220.0, focal - z);
  vec2 proj = z == 0.0 ? pos : center + (pos - center) * persp;

  // Exact 1:1 CSS pixels -> WebGL NDC [-1, 1]
  vec2 ndc = (proj / uSize) * 2.0 - 1.0;
  gl_Position = vec4(ndc.x, -ndc.y, 0.0, 1.0);

  // High fill factor (~0.96-1.08 * step) at rest; steady dot-size gradient near core & along monotonic wake
  float fillFactor = 0.96 + lum * 0.12;
  float sizeDrop = hoverEnergy * (0.34 + (aSeed.z - 0.5) * 0.08) + wakeEnergy * 0.22;
  float hoverScale = clamp(1.0 - sizeDrop, 0.56, 1.04);
  float cssSize = uStep * fillFactor * persp * hoverScale * (1.0 + gatherPeak * 0.12);
  gl_PointSize = clamp(cssSize * uDpr, 1.55 * uDpr, 7.5 * uDpr);

  // Delicate optical brightness compensation (~1.13x midtone/brightness lift with soft highlight shoulder, zero shimmer pulse)
  vec3 lifted = pow(max(col, vec3(0.0005)), vec3(0.90)) * (1.13 + hoverEnergy * 0.15 + wakeEnergy * 0.06);
  vec3 filmic = lifted / (vec3(1.0) + max(lifted - vec3(0.88), vec3(0.0)) * 0.50);
  float luma = dot(filmic, vec3(0.299, 0.587, 0.114));
  vec3 vivid = clamp(mix(vec3(luma), filmic, 1.09), 0.0, 1.0);
  vec3 accent = vec3(0.7882, 0.2902, 0.1647);
  float glint = clamp(
    hoverEnergy * hoverEnergy * (0.14 + 0.16 * aSeed.z) +
    wakeEnergy * wakeEnergy * 0.09 +
    gatherPeak * aSeed.z * 0.12,
    0.0,
    0.28
  );
  vColor = mix(vivid, accent, glint);

  // Seamless top & bottom alpha dissolve directly into #0A0A0B + full scroll dissolve to 0
  float topFade = smoothstep(2.0, 82.0, proj.y);
  float bottomFade = smoothstep(2.0, 88.0, uSize.y - proj.y);
  float depthFade = clamp(0.78 + persp * 0.22, 0.35, 1.0);
  float scrollFade = 1.0 - smoothstep(0.05, 0.86, scrollEase);
  vAlpha = (0.96 + lum * 0.04) * topFade * bottomFade * depthFade * scrollFade * coreMask;
}
`;

const FRAG_SRC = `
precision mediump float;

varying vec3 vColor;
varying float vAlpha;

void main() {
  if (vAlpha <= 0.002) discard;
  vec2 uv = gl_PointCoord - vec2(0.5);
  float dist = length(uv);
  if (dist > 0.5) discard;
  float edge = smoothstep(0.5, 0.34, dist);
  float a = vAlpha * edge;
  gl_FragColor = vec4(vColor * a, a);
}
`;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function compileShader(gl, type, src) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function createProgram(gl, vSrc, fSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fSrc);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    return null;
  }
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  return prog;
}

export class ParticleShowreel {
  constructor({ canvas, viewportEl, heroSectionEl, slides, onSetImageOpacity }) {
    this.canvas = canvas;
    this.viewportEl = viewportEl;
    this.heroSectionEl = heroSectionEl;
    this.slides = Array.isArray(slides) ? slides : [];
    this.onSetImageOpacity = typeof onSetImageOpacity === 'function' ? onSetImageOpacity : () => {};

    this.gl = null;
    this.program = null;
    this.loc = {};
    this.buf = {};
    this.webglSupported = false;

    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.cols = 0;
    this.rows = 0;
    this.step = 3.3;
    this.count = 0;

    this.images = new Array(this.slides.length).fill(null);
    this.samples = new Array(this.slides.length).fill(null);
    this.offCanvas = document.createElement('canvas');
    this.offCtx = this.offCanvas.getContext('2d', { willReadFrequently: true });

    this.currentSlide = 0;
    this.hasUploadedInitial = false;
    this.imgAlpha = 1;

    // Cursor state in exact canvas-local CSS pixels
    this.pointer = {
      active: false,
      x: -9999,
      y: -9999,
      targetX: -9999,
      targetY: -9999,
      vx: 0,
      vy: 0,
      strength: 0,
      lastEmitX: -9999,
      lastEmitY: -9999,
      lastEmitTime: -10
    };

    // Ring buffer of monotonic inertial delay wake nodes (12 slots, zero pulsation)
    this.trailPosData = new Float32Array(TRAIL_COUNT * 4);
    this.trailVelData = new Float32Array(TRAIL_COUNT * 2);
    this.trailCursor = 0;
    this.activeTrailNodes = 0;
    this.clearTrail();

    // Slide morph state (~1.35s horizontal center-gather -> center-bloom)
    this.morph = {
      active: false,
      startTime: 0,
      duration: 1350,
      fromIndex: 0,
      toIndex: 0,
      progress: 0,
      swapped: false,
      onSwap: null
    };

    // Scroll dissolve state
    this.scrollTarget = 0;
    this.scrollProg = 0;

    // Lifecycle
    this.rafId = null;
    this.paused = false;
    this.heroVisible = true;
    this.resizeTimer = null;
    this.startClock = performance.now();
    this.lastFrameNow = this.startClock;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.coarsePointer = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    this.enabled = false;

    if (!this.canvas || !this.viewportEl) return;

    this.initWebGL();
    this.preloadSlides();
    this.updateMode();
    this.bind();
  }

  clearTrail() {
    for (let i = 0; i < TRAIL_COUNT; i++) {
      const o4 = i * 4;
      this.trailPosData[o4] = -9999;
      this.trailPosData[o4 + 1] = -9999;
      this.trailPosData[o4 + 2] = -10;
      this.trailPosData[o4 + 3] = 0;
      const o2 = i * 2;
      this.trailVelData[o2] = 0;
      this.trailVelData[o2 + 1] = 0;
    }
    this.trailCursor = 0;
    this.activeTrailNodes = 0;
  }

  emitTrailNode(x, y, vx, vy, wakeAmp, timeSec) {
    const o4 = this.trailCursor * 4;
    this.trailPosData[o4] = x;
    this.trailPosData[o4 + 1] = y;
    this.trailPosData[o4 + 2] = timeSec;
    this.trailPosData[o4 + 3] = clamp(wakeAmp, 0, 1);

    const o2 = this.trailCursor * 2;
    this.trailVelData[o2] = clamp(vx, -36, 36);
    this.trailVelData[o2 + 1] = clamp(vy, -36, 36);

    this.trailCursor = (this.trailCursor + 1) % TRAIL_COUNT;
    this.pointer.lastEmitX = x;
    this.pointer.lastEmitY = y;
    this.pointer.lastEmitTime = timeSec;
  }

  initWebGL() {
    const ctxAttrs = {
      alpha: true,
      antialias: true,
      depth: false,
      powerPreference: 'high-performance',
      premultipliedAlpha: true
    };
    const gl =
      this.canvas.getContext('webgl', ctxAttrs) ||
      this.canvas.getContext('experimental-webgl', ctxAttrs);
    if (!gl) return;

    const program = createProgram(gl, VERT_SRC, FRAG_SRC);
    if (!program) return;

    this.gl = gl;
    this.program = program;
    this.webglSupported = true;

    this.loc = {
      aPos: gl.getAttribLocation(program, 'aPos'),
      aColorA: gl.getAttribLocation(program, 'aColorA'),
      aColorB: gl.getAttribLocation(program, 'aColorB'),
      aSeed: gl.getAttribLocation(program, 'aSeed'),
      uSize: gl.getUniformLocation(program, 'uSize'),
      uDpr: gl.getUniformLocation(program, 'uDpr'),
      uStep: gl.getUniformLocation(program, 'uStep'),
      uTime: gl.getUniformLocation(program, 'uTime'),
      uMorph: gl.getUniformLocation(program, 'uMorph'),
      uScroll: gl.getUniformLocation(program, 'uScroll'),
      uMouse: gl.getUniformLocation(program, 'uMouse'),
      uMouseVel: gl.getUniformLocation(program, 'uMouseVel'),
      uMouseStrength: gl.getUniformLocation(program, 'uMouseStrength'),
      uTrailActive: gl.getUniformLocation(program, 'uTrailActive'),
      uTrailPos: gl.getUniformLocation(program, 'uTrailPos[0]') || gl.getUniformLocation(program, 'uTrailPos'),
      uTrailVel: gl.getUniformLocation(program, 'uTrailVel[0]') || gl.getUniformLocation(program, 'uTrailVel')
    };

    this.buf = {
      pos: gl.createBuffer(),
      colA: gl.createBuffer(),
      colB: gl.createBuffer(),
      seed: gl.createBuffer()
    };

    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
  }

  isLiteMode() {
    return !this.webglSupported || this.reducedMotion || this.coarsePointer || window.innerWidth <= 768;
  }

  isEnabled() {
    return this.enabled;
  }

  updateMode() {
    const nextEnabled = !this.isLiteMode();
    this.enabled = nextEnabled;
    this.viewportEl.classList.toggle('has-particle-reel', nextEnabled);

    if (!nextEnabled) {
      this.stopLoop();
      this.morph.active = false;
      this.morph.progress = 0;
      this.scrollProg = 0;
      this.scrollTarget = 0;
      this.pointer.active = false;
      this.pointer.strength = 0;
      this.clearTrail();
      this.imgAlpha = 1;
      this.onSetImageOpacity(1);
      if (this.gl) {
        this.gl.clear(this.gl.COLOR_BUFFER_BIT);
      }
      return;
    }

    this.resizeAndBuildGrid();
    this.syncScrollTarget();
    if (this.hasUploadedInitial) {
      this.imgAlpha = 0;
      this.onSetImageOpacity(0);
    }
    this.startLoop();
  }

  preloadSlides() {
    this.slides.forEach((slide, idx) => {
      if (!slide || !slide.src) return;
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        this.images[idx] = img;
        if (this.enabled && this.cols > 0 && this.rows > 0) {
          this.sampleSlide(idx);
          if (idx === this.currentSlide && !this.hasUploadedInitial) {
            this.uploadCurrentAsBase(idx);
          }
        }
      };
      img.src = slide.src;
      if (img.complete && img.naturalWidth > 0) {
        this.images[idx] = img;
      }
    });
  }

  resizeAndBuildGrid() {
    if (!this.gl || !this.canvas || document.body.classList.contains('is-case-open')) return;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = rect.width;
    const h = rect.height;
    const cw = Math.max(1, Math.round(w * dpr));
    const ch = Math.max(1, Math.round(h * dpr));

    this.dpr = dpr;
    this.width = w;
    this.height = h;
    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw;
      this.canvas.height = ch;
    }
    this.gl.viewport(0, 0, cw, ch);

    // High-density micro-particle budget:
    //   1920x1080 (~1920x930): step ~3.2-3.36px (~152k-162k particles)
    //   1440x900  (~1440x754): step ~3.0-3.28px (~108k-118k particles)
    const area = w * h;
    let targetCount;
    let minStep;
    let maxStep;
    if (w >= 1700) {
      targetCount = dpr > 1.75 ? 152000 : 162000;
      minStep = 3.20;
      maxStep = 3.36;
    } else if (w >= 1280) {
      const t = clamp((w - 1280) / (1700 - 1280), 0, 1);
      targetCount = Math.round((108000 + t * 46000) * (dpr > 1.75 ? 0.96 : 1.0));
      minStep = 3.00 + t * 0.20;
      maxStep = 3.28 + t * 0.08;
    } else {
      targetCount = Math.round(clamp(area / 9.8, 52000, 102000));
      minStep = 2.95;
      maxStep = 3.35;
    }

    const step = clamp(Math.sqrt(area / targetCount), minStep, maxStep);
    const cols = Math.max(240, Math.round(w / step));
    const rows = Math.max(120, Math.round(h / step));
    const count = cols * rows;

    this.cols = cols;
    this.rows = rows;
    this.step = (w / cols + h / rows) * 0.5;
    this.count = count;

    const positions = new Float32Array(count * 2);
    const seeds = new Float32Array(count * 3);

    const cellW = w / cols;
    const cellH = h / rows;
    let idx = 0;
    for (let r = 0; r < rows; r++) {
      const baseY = (r + 0.5) * cellH;
      for (let c = 0; c < cols; c++) {
        const baseX = (c + 0.5) * cellW;
        const h1 = Math.sin(idx * 12.9898 + r * 78.233) * 43758.5453;
        const h2 = Math.sin(idx * 93.989 + c * 67.345) * 24634.6345;
        const h3 = Math.sin(idx * 45.164 + (r + c) * 31.17) * 19532.321;
        const s1 = h1 - Math.floor(h1);
        const s2 = h2 - Math.floor(h2);
        const s3 = h3 - Math.floor(h3);

        // Subtle organic stipple jitter (+/-0.14 * step) breaks sterile grid while keeping lush coverage
        const jx = (s1 - 0.5) * 0.28 * cellW;
        const jy = (s2 - 0.5) * 0.28 * cellH;

        const p2 = idx * 2;
        positions[p2] = baseX + jx;
        positions[p2 + 1] = baseY + jy;

        const sIdx = idx * 3;
        seeds[sIdx] = s1;
        seeds[sIdx + 1] = s2;
        seeds[sIdx + 2] = s3;
        idx++;
      }
    }

    const gl = this.gl;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf.pos);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf.seed);
    gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);

    this.samples.fill(null);
    for (let i = 0; i < this.images.length; i++) {
      if (this.images[i]) this.sampleSlide(i);
    }

    if (this.samples[this.currentSlide]) {
      this.uploadCurrentAsBase(this.currentSlide);
    }
  }

  sampleSlide(slideIdx) {
    const img = this.images[slideIdx];
    if (!img || !img.complete || img.naturalWidth < 1 || this.cols < 1 || this.rows < 1) return null;

    const cols = this.cols;
    const rows = this.rows;
    if (this.offCanvas.width !== cols || this.offCanvas.height !== rows) {
      this.offCanvas.width = cols;
      this.offCanvas.height = rows;
    }

    // Exact object-fit: cover crop matching .reel-slide
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = this.width / Math.max(1, this.height);
    let sx = 0;
    let sy = 0;
    let sw = img.naturalWidth;
    let sh = img.naturalHeight;
    if (imgRatio > boxRatio) {
      sw = img.naturalHeight * boxRatio;
      sx = (img.naturalWidth - sw) * 0.5;
    } else {
      sh = img.naturalWidth / boxRatio;
      sy = (img.naturalHeight - sh) * 0.5;
    }

    try {
      this.offCtx.clearRect(0, 0, cols, rows);
      this.offCtx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows);
      const data = this.offCtx.getImageData(0, 0, cols, rows).data;
      const count = cols * rows;
      const rgba = new Float32Array(count * 4);
      for (let i = 0; i < count; i++) {
        const p = i * 4;
        const r = data[p] / 255;
        const g = data[p + 1] / 255;
        const b = data[p + 2] / 255;
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        rgba[p] = r;
        rgba[p + 1] = g;
        rgba[p + 2] = b;
        rgba[p + 3] = lum;
      }
      this.samples[slideIdx] = rgba;
      return rgba;
    } catch {
      return null;
    }
  }

  getSample(slideIdx) {
    return this.samples[slideIdx] || this.sampleSlide(slideIdx);
  }

  uploadColorBuffer(targetBuf, sampleRgba) {
    const gl = this.gl;
    if (!gl || !sampleRgba) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, targetBuf);
    gl.bufferData(gl.ARRAY_BUFFER, sampleRgba, gl.DYNAMIC_DRAW);
  }

  uploadCurrentAsBase(slideIdx) {
    const sample = this.getSample(slideIdx);
    if (!sample || this.count === 0) return false;

    this.uploadColorBuffer(this.buf.colA, sample);
    this.uploadColorBuffer(this.buf.colB, sample);

    this.hasUploadedInitial = true;
    this.imgAlpha = 0;
    this.onSetImageOpacity(0);
    return true;
  }

  setCurrentSlide(idx) {
    this.currentSlide = idx;
    if (this.enabled && this.count > 0 && this.getSample(idx)) {
      this.uploadCurrentAsBase(idx);
    }
  }

  transitionTo(nextIdx, onSwap) {
    if (!this.enabled) {
      this.currentSlide = nextIdx;
      if (typeof onSwap === 'function') onSwap();
      return false;
    }

    const toSample = this.getSample(nextIdx);
    if (!toSample || !this.hasUploadedInitial) {
      this.currentSlide = nextIdx;
      if (typeof onSwap === 'function') onSwap();
      if (toSample) this.uploadCurrentAsBase(nextIdx);
      return false;
    }

    if (this.morph.active) {
      this.commitMorphEnd();
    }

    this.uploadColorBuffer(this.buf.colB, toSample);

    this.morph = {
      active: true,
      startTime: performance.now(),
      duration: 1350,
      fromIndex: this.currentSlide,
      toIndex: nextIdx,
      progress: 0,
      swapped: false,
      onSwap: typeof onSwap === 'function' ? onSwap : null
    };
    this.currentSlide = nextIdx;
    this.startLoop();
    return true;
  }

  commitMorphEnd() {
    const sample = this.getSample(this.morph.toIndex);
    if (sample) {
      this.uploadColorBuffer(this.buf.colA, sample);
    }
    this.morph.active = false;
    this.morph.progress = 0;
  }

  syncScrollTarget() {
    if (!this.heroSectionEl) {
      this.scrollTarget = 0;
      return;
    }
    const rect = this.heroSectionEl.getBoundingClientRect();
    this.heroVisible = rect.bottom > 0 && rect.top < window.innerHeight;
    const heroH = Math.max(360, this.heroSectionEl.offsetHeight || window.innerHeight);
    this.scrollTarget = clamp(window.scrollY / (heroH * 0.54), 0, 1);
  }

  canRunLoop() {
    return (
      this.enabled &&
      !this.paused &&
      this.heroVisible &&
      !document.hidden &&
      !document.body.classList.contains('is-case-open') &&
      !document.body.classList.contains('is-lightbox-open')
    );
  }

  setPaused(isPaused) {
    this.paused = Boolean(isPaused);
    if (this.paused) {
      this.stopLoop();
    } else if (this.enabled) {
      requestAnimationFrame(() => {
        if (!document.body.classList.contains('is-case-open')) {
          this.resizeAndBuildGrid();
          this.syncScrollTarget();
          this.startLoop();
        }
      });
    }
  }

  bind() {
    const scheduleResize = () => {
      clearTimeout(this.resizeTimer);
      this.resizeTimer = setTimeout(() => {
        this.updateMode();
      }, 150);
    };

    window.addEventListener('resize', scheduleResize, { passive: true });

    if ('ResizeObserver' in window) {
      this.resizeObs = new ResizeObserver(scheduleResize);
      this.resizeObs.observe(this.viewportEl);
    }

    if ('IntersectionObserver' in window && this.heroSectionEl) {
      this.visObs = new IntersectionObserver(
        (entries) => {
          this.heroVisible = Boolean(entries[0] && entries[0].isIntersecting);
          if (!this.heroVisible) {
            this.stopLoop();
          } else if (this.canRunLoop()) {
            this.syncScrollTarget();
            this.startLoop();
          }
        },
        { threshold: 0.01 }
      );
      this.visObs.observe(this.heroSectionEl);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.stopLoop();
      } else if (this.canRunLoop()) {
        this.lastFrameNow = performance.now();
        this.startLoop();
      }
    });

    window.addEventListener(
      'scroll',
      () => {
        if (!this.enabled || document.body.classList.contains('is-case-open')) return;
        this.syncScrollTarget();
        if (this.heroVisible && this.canRunLoop()) {
          this.startLoop();
        }
      },
      { passive: true }
    );

    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'touch' || !this.canRunLoop()) return;
        const rect = this.canvas.getBoundingClientRect();
        if (rect.width < 10 || rect.height < 10) return;

        const currentDpr = Math.min(window.devicePixelRatio || 1, 2);
        if (
          Math.abs(rect.width - this.width) > 1 ||
          Math.abs(rect.height - this.height) > 1 ||
          currentDpr !== this.dpr
        ) {
          this.resizeAndBuildGrid();
        }

        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        const inside = mx >= 0 && mx <= rect.width && my >= 0 && my <= rect.height;
        const timeSec = (performance.now() - this.startClock) * 0.001;

        if (inside) {
          if (!this.pointer.active) {
            this.pointer.x = mx;
            this.pointer.y = my;
            this.pointer.vx = 0;
            this.pointer.vy = 0;
            this.pointer.targetX = mx;
            this.pointer.targetY = my;
            this.pointer.lastEmitX = mx;
            this.pointer.lastEmitY = my;
            this.pointer.lastEmitTime = timeSec;
            this.pointer.active = true;
          } else {
            const dx = mx - this.pointer.lastEmitX;
            const dy = my - this.pointer.lastEmitY;
            const stepDist = Math.hypot(dx, dy);
            const dtEmit = Math.max(0.008, timeSec - this.pointer.lastEmitTime);

            this.pointer.targetX = mx;
            this.pointer.targetY = my;

            // Emit smooth inertial delay wake nodes along cursor path (zero ripples/pulses)
            if (stepDist >= 18 || (stepDist >= 6 && dtEmit >= 0.036)) {
              const speedPxPerFrame = (stepDist / dtEmit) * 0.01667;
              const speedNorm = clamp(speedPxPerFrame / 26, 0.16, 1);
              const svx = (dx / Math.max(1, stepDist)) * clamp(speedPxPerFrame, 0, 32);
              const svy = (dy / Math.max(1, stepDist)) * clamp(speedPxPerFrame, 0, 32);
              const wakeAmp = clamp(0.46 + speedNorm * 0.54, 0.46, 1.0);

              // Bridge large jumps with a midpoint node so the delay wake stays silky continuous
              if (stepDist > 72 && stepDist < 480) {
                const midX = this.pointer.lastEmitX + dx * 0.5;
                const midY = this.pointer.lastEmitY + dy * 0.5;
                this.emitTrailNode(midX, midY, svx, svy, wakeAmp * 0.85, Math.max(0, timeSec - 0.014));
              }
              this.emitTrailNode(mx, my, svx, svy, wakeAmp, timeSec);
            }
          }
        } else if (this.pointer.active) {
          this.pointer.active = false;
        }
      },
      { passive: true }
    );

    const onLeave = () => {
      this.pointer.active = false;
    };
    window.addEventListener('pointerleave', onLeave, { passive: true });
    window.addEventListener('blur', onLeave, { passive: true });
  }

  startLoop() {
    if (this.rafId !== null || !this.canRunLoop()) return;
    this.lastFrameNow = performance.now();
    const tick = (now) => {
      if (!this.canRunLoop()) {
        this.rafId = null;
        return;
      }
      this.renderFrame(now);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stopLoop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  renderFrame(now) {
    const gl = this.gl;
    if (!gl || !this.hasUploadedInitial || this.count === 0) return;

    const dtMs = clamp(now - this.lastFrameNow, 4, 48);
    this.lastFrameNow = now;
    const dtScale = dtMs / 16.6667;
    const timeSec = (now - this.startClock) * 0.001;

    // 1. Smooth scroll dissolve
    const scrollLerp = 1 - Math.pow(1 - 0.22, dtScale);
    this.scrollProg += (this.scrollTarget - this.scrollProg) * scrollLerp;
    if (Math.abs(this.scrollTarget - this.scrollProg) < 0.001) {
      this.scrollProg = this.scrollTarget;
    }

    // 2. Crisp 1:1 core tracking with micro-inertia + viscous strength ease-out when leaving
    const prevPx = this.pointer.x;
    const prevPy = this.pointer.y;
    if (this.pointer.active) {
      const posLerp = 1 - Math.pow(1 - 0.72, dtScale);
      this.pointer.x += (this.pointer.targetX - this.pointer.x) * posLerp;
      this.pointer.y += (this.pointer.targetY - this.pointer.y) * posLerp;
      if (Math.abs(this.pointer.targetX - this.pointer.x) < 0.15) this.pointer.x = this.pointer.targetX;
      if (Math.abs(this.pointer.targetY - this.pointer.y) < 0.15) this.pointer.y = this.pointer.targetY;

      const rawVx = clamp((this.pointer.x - prevPx) / Math.max(0.4, dtScale), -34, 34);
      const rawVy = clamp((this.pointer.y - prevPy) / Math.max(0.4, dtScale), -34, 34);
      const velLerp = 1 - Math.pow(1 - 0.34, dtScale);
      this.pointer.vx += (rawVx - this.pointer.vx) * velLerp;
      this.pointer.vy += (rawVy - this.pointer.vy) * velLerp;
    } else {
      const velDecay = Math.pow(0.84, dtScale);
      this.pointer.vx *= velDecay;
      this.pointer.vy *= velDecay;
    }

    const tgtStrength = this.pointer.active ? 1 : 0;
    const baseRate = tgtStrength > this.pointer.strength ? 0.22 : 0.095;
    const strLerp = 1 - Math.pow(1 - baseRate, dtScale);
    this.pointer.strength += (tgtStrength - this.pointer.strength) * strLerp;
    if (tgtStrength === 0 && this.pointer.strength < 0.003) this.pointer.strength = 0;

    // Count active monotonic wake nodes (never expire fresh nodes if rAF timestamp lags performance.now() by a few ms)
    let liveNodes = 0;
    for (let i = 0; i < TRAIL_COUNT; i++) {
      const o4 = i * 4;
      const amp = this.trailPosData[o4 + 3];
      if (amp <= 0.001) continue;
      const age = timeSec - this.trailPosData[o4 + 2];
      if (age <= TRAIL_LIFE_SEC) {
        liveNodes++;
      } else {
        this.trailPosData[o4 + 3] = 0;
      }
    }
    this.activeTrailNodes = liveNodes;

    // 3. Slide morph progression
    let morphVal = 0;
    if (this.morph.active) {
      const p = clamp((now - this.morph.startTime) / this.morph.duration, 0, 1);
      this.morph.progress = p;
      morphVal = p;

      if (p >= 0.5 && !this.morph.swapped) {
        this.morph.swapped = true;
        if (this.morph.onSwap) this.morph.onSwap();
      }

      if (p >= 1) {
        this.commitMorphEnd();
        morphVal = 0;
      }
    }

    // 4. Single GPU draw call for all fine micro-particles over transparent canvas
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(this.program);

    const loc = this.loc;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf.pos);
    gl.enableVertexAttribArray(loc.aPos);
    gl.vertexAttribPointer(loc.aPos, 2, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf.colA);
    gl.enableVertexAttribArray(loc.aColorA);
    gl.vertexAttribPointer(loc.aColorA, 4, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf.colB);
    gl.enableVertexAttribArray(loc.aColorB);
    gl.vertexAttribPointer(loc.aColorB, 4, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf.seed);
    gl.enableVertexAttribArray(loc.aSeed);
    gl.vertexAttribPointer(loc.aSeed, 3, gl.FLOAT, false, 0, 0);

    gl.uniform2f(loc.uSize, this.width, this.height);
    gl.uniform1f(loc.uDpr, this.dpr);
    gl.uniform1f(loc.uStep, this.step);
    gl.uniform1f(loc.uTime, timeSec);
    gl.uniform1f(loc.uMorph, morphVal);
    gl.uniform1f(loc.uScroll, this.scrollProg);
    gl.uniform2f(loc.uMouse, this.pointer.x, this.pointer.y);
    gl.uniform2f(loc.uMouseVel, this.pointer.vx, this.pointer.vy);
    gl.uniform1f(loc.uMouseStrength, this.pointer.strength);
    gl.uniform1f(loc.uTrailActive, liveNodes > 0 ? 1.0 : 0.0);
    if (loc.uTrailPos) gl.uniform4fv(loc.uTrailPos, this.trailPosData);
    if (loc.uTrailVel) gl.uniform2fv(loc.uTrailVel, this.trailVelData);

    gl.drawArrays(gl.POINTS, 0, this.count);
  }

  getDebugState() {
    const dotMin = Number((this.step * 0.96).toFixed(2));
    const dotMax = Number((this.step * 1.08).toFixed(2));
    const coreRadiusCssPx = Number(clamp(14.2 + this.width * 0.0011, 15.0, 16.5).toFixed(1));
    const outerRadiusCssPx = Number(clamp(96.0 + this.width * 0.0135, 112.0, 124.0).toFixed(1));
    return {
      mode: this.enabled ? 'webgl-points' : 'lite-img',
      enabled: this.enabled,
      webglSupported: this.webglSupported,
      count: this.count,
      cols: this.cols,
      rows: this.rows,
      stepCssPx: Number(this.step.toFixed(2)),
      dotCssPxRange: `${dotMin}-${dotMax}px`,
      fillFactorRange: '0.96-1.08',
      width: Math.round(this.width),
      height: Math.round(this.height),
      imgAlpha: Number(this.imgAlpha.toFixed(3)),
      morphActive: this.morph.active,
      morphProgress: Number(this.morph.progress.toFixed(3)),
      scrollProg: Number(this.scrollProg.toFixed(3)),
      pointerActive: this.pointer.active,
      pointerX: Math.round(this.pointer.x),
      pointerY: Math.round(this.pointer.y),
      targetX: Math.round(this.pointer.targetX),
      targetY: Math.round(this.pointer.targetY),
      coreRadiusCssPx,
      outerRadiusCssPx,
      idleDriftEnabled: true,
      idleDriftCssPxRange: '1.6-2.4px',
      pulsationEnabled: false,
      rippleEnabled: false,
      trailCapacity: TRAIL_COUNT,
      activeTrailNodes: this.activeTrailNodes,
      trailDelaySec: TRAIL_LIFE_SEC,
      hoverStrength: Number(this.pointer.strength.toFixed(3)),
      rafRunning: this.rafId !== null
    };
  }
}
