// Custom WebGL 3D Spatial Cinema Engine for MOTY Portfolio
// Handles:
// 1. Warm 35mm sunlit atmospheric backdrop with subtle active-work color bleed & denoise reveal
// 2. Unified concave curved 3D cyclic 16:9 work strip with edge expansion, focus blur & mouse tilt
// 3. Smooth 3D push-in / pull-out spatial camera transitions between Hero, Strip & Case Study
// 4. Case Study vertical 3D film-drum reel with top/bottom curvature & optical chromatic aberration

const BACKDROP_VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const BACKDROP_FRAG = `
precision highp float;
varying vec2 vUv;

uniform sampler2D uTexA;
uniform sampler2D uTexB;
uniform float uBlend;
uniform float uTime;
uniform float uAspect;
uniform vec2 uMouse;
uniform vec3 uAmbient;
uniform float uHeroFactor;
uniform float uCaseFactor;
uniform float uDenoise;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

// Silky dual-ring 17-tap optical defocus sample of active film frame (zero ghost taps)
vec3 sampleSoft(sampler2D tex, vec2 uv, float spread) {
  vec3 sum = texture2D(tex, uv).rgb * 0.14;
  float r1 = spread * 0.48;
  float r2 = spread * 1.05;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.78539816;
    vec2 dir = vec2(cos(a), sin(a) * 1.25);
    sum += texture2D(tex, clamp(uv + dir * r1, 0.01, 0.99)).rgb * 0.068;
    sum += texture2D(tex, clamp(uv + dir * r2, 0.01, 0.99)).rgb * 0.0395;
  }
  return sum;
}

void main() {
  vec2 uv = vUv;
  vec2 centered = uv - 0.5;
  centered.x *= uAspect;

  // Subtle parallax drift in background atmosphere
  vec2 drift = vec2(
    sin(uTime * 0.17) * 0.014 - uMouse.x * 0.022,
    cos(uTime * 0.13) * 0.011 + uMouse.y * 0.016
  );

  // Sample heavily defocused active project film frame so backdrop breathes with the current piece
  vec2 imgUv = clamp(uv * 0.84 + 0.08 + drift, 0.02, 0.98);
  imgUv.y = 1.0 - imgUv.y;
  vec3 colA = sampleSoft(uTexA, imgUv, 0.055);
  vec3 colB = sampleSoft(uTexB, imgUv, 0.055);
  vec3 filmAmbient = mix(colA, colB, uBlend);

  // Warm light 35mm cinema studio wash (sunlit sand / warm linen / golden amber)
  float radial = length(centered * vec2(0.86, 1.05));
  vec3 warmCore = vec3(0.83, 0.74, 0.61);
  vec3 warmEdge = vec3(0.49, 0.39, 0.30);
  vec3 baseWarm = mix(warmCore, warmEdge, smoothstep(0.08, 1.08, radial));

  // Sunlit optical light leak sweeping subtly across upper-left
  float leak = exp(-length((uv - vec2(0.32 + sin(uTime * 0.21) * 0.06, 0.68)) * vec2(1.4, 1.9)) * 2.1);
  baseWarm += vec3(0.14, 0.09, 0.04) * leak;

  // Blend subtle project mood into warm 35mm light backdrop
  vec3 stripBg = mix(baseWarm, filmAmbient * 0.72 + uAmbient * 0.44, 0.46);

  // Hero screen gets slightly brighter warm golden sunlit wash for crisp white optical typography
  vec3 heroBg = mix(stripBg, baseWarm * 0.94 + vec3(0.06, 0.03, 0.01) * leak, 0.52);
  vec3 color = mix(stripBg, heroBg, uHeroFactor);

  // Case study reel side (left ~66%): dark warm 35mm projection bay so large 16:9 stills glow cleanly
  vec3 reelDark = mix(vec3(0.11, 0.085, 0.068), filmAmbient * 0.28 + vec3(0.08, 0.058, 0.042), 0.42);
  color = mix(color, reelDark, uCaseFactor);

  // Subtle initial denoise-from-grain intro shimmer
  if (uDenoise > 0.001) {
    float n = hash(floor(gl_FragCoord.xy * 0.65) + fract(uTime * 7.3));
    color = mix(color, color * (0.72 + n * 0.56), uDenoise * 0.75);
  }

  // Gentle optical edge falloff (keeps center light & warm, edges soft into .film-gate)
  float edgeFall = smoothstep(0.55, 1.32, radial);
  color *= mix(1.0, 0.76, edgeFall * (1.0 - uCaseFactor * 0.5));

  gl_FragColor = vec4(color, 1.0);
}
`;

const CARD_VERT = `
attribute vec2 aGrid; // 0..1 across card width/height

uniform mat4 uProj;
uniform int uMode;          // 0 = concave 3D strip, 1 = vertical case drum reel
uniform vec2 uSize;         // world width, height of 16:9 frame
uniform vec3 uPos;          // world center position (x, y, z)
uniform float uCurve;       // concave horizontal strip curvature (expands toward edges)
uniform vec2 uTilt;         // soft 3D camera tilt from mouse (yaw, pitch)
uniform float uZoomZ;       // 3D transition camera Z push/pull
uniform float uDrumRadius;  // vertical 3D drum bend strength for case study
uniform float uDrumOffsetX; // horizontal center shift of reel viewport
uniform float uReelScale;   // scale factor during case study transition

varying vec2 vUv;
varying float vEdgeDist;
varying float vDrumFade;

mat3 rotY(float a) {
  float c = cos(a), s = sin(a);
  return mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c);
}

mat3 rotX(float a) {
  float c = cos(a), s = sin(a);
  return mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c);
}

void main() {
  vUv = vec2(aGrid.x, 1.0 - aGrid.y);
  vec2 local = (aGrid - 0.5) * uSize;

  vec3 pos = vec3(local.x + uPos.x, local.y + uPos.y, uPos.z);
  vEdgeDist = 0.0;
  vDrumFade = 1.0;

  if (uMode == 0) {
    // UNIFIED CONCAVE 3D CURVED STRIP
    // Cards sit on a concave curved surface that pulls forward toward left & right edges,
    // creating natural perspective widening at the edges (matching pivenilya.com/portfolio).
    float x = pos.x;
    float curveZ = uCurve * x * x;
    pos.z += curveZ;

    // Gentle vertical micro-flare at outer horizontal extremes for tactile 35mm lens curve
    pos.y *= 1.0 + min(0.18, 0.022 * x * x);

    // Soft 3D camera tilt following mouse
    pos = rotY(uTilt.x) * rotX(uTilt.y) * pos;

    // Camera distance + spatial 3D zoom transition
    pos.z -= (3.35 + uZoomZ);
    vEdgeDist = abs(x);
  } else {
    // CASE STUDY VERTICAL 3D FILM DRUM REEL
    // Frames scroll vertically and curve backward around a 3D drum near top & bottom edges
    float yNorm = pos.y / 1.08;
    float absY = abs(yNorm);

    // Smooth drum wrap angle near top & bottom viewport edges
    float bendStart = 0.42;
    float edgeT = clamp((absY - bendStart) / 0.92, 0.0, 1.2);
    float angle = sign(yNorm) * edgeT * edgeT * uDrumRadius;

    // Curve backward along Z and softly foreshorten Y like 35mm film rolling over a drum
    float bentZ = -abs(sin(angle)) * 0.54 - edgeT * edgeT * 0.18;
    float bentY = pos.y - sign(yNorm) * (edgeT * edgeT * 0.10);

    // Slight gentle horizontal curve on the drum for cinema gate depth
    float xMicro = -0.022 * local.x * local.x;

    pos.y = bentY;
    pos.z += bentZ + xMicro;

    // Subtle mouse parallax tilt in case reel too
    pos.x -= uDrumOffsetX;
    pos = rotY(uTilt.x * 0.35) * rotX(uTilt.y * 0.35) * pos;
    pos.x += uDrumOffsetX;

    // Scale + camera distance for smooth 3D push-in/pull-out
    pos.xy *= uReelScale;
    pos.z -= (2.85 + uZoomZ);

    vEdgeDist = edgeT;
    vDrumFade = 1.0 - smoothstep(0.68, 1.22, edgeT);
  }

  gl_Position = uProj * vec4(pos, 1.0);
}
`;

const CARD_FRAG = `
precision highp float;

varying vec2 vUv;
varying float vEdgeDist;
varying float vDrumFade;

uniform sampler2D uTex;
uniform float uAspectCard; // 16/9
uniform float uCornerR;    // rounded corner radius in UV-height units
uniform float uBlur;       // optical focus blur on adjacent side cards
uniform float uChroma;     // subtle chromatic aberration strength
uniform float uOpacity;
uniform float uDim;        // subtle luminance attenuation for side cards

float roundedBoxSDF(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

vec3 sampleChroma(sampler2D tex, vec2 uv, float shift) {
  vec2 dir = (uv - 0.5) * vec2(1.0, 0.7);
  float dist = length(dir);
  vec2 off = dir * shift * (0.45 + dist * 1.15);
  float r = texture2D(tex, clamp(uv + off, 0.002, 0.998)).r;
  float g = texture2D(tex, clamp(uv, 0.002, 0.998)).g;
  float b = texture2D(tex, clamp(uv - off, 0.002, 0.998)).b;
  return vec3(r, g, b);
}

void main() {
  // Crisp anti-aliased rounded 16:9 corners (ZERO borders, ZERO drop shadow, ZERO glow)
  vec2 p = (vUv - 0.5) * vec2(uAspectCard, 1.0);
  vec2 halfSize = vec2(uAspectCard * 0.5, 0.5);
  float sdf = roundedBoxSDF(p, halfSize, uCornerR);
  float mask = 1.0 - smoothstep(-0.0055, 0.0045, sdf);
  if (mask <= 0.002) discard;

  vec3 col;
  if (uBlur > 0.0008) {
    // 9-tap circular optical focus blur for neighboring side cards
    float r = uBlur;
    vec2 s = vec2(r / uAspectCard, r);
    col = sampleChroma(uTex, vUv, uChroma) * 0.22;
    col += sampleChroma(uTex, vUv + vec2(s.x, 0.0), uChroma) * 0.11;
    col += sampleChroma(uTex, vUv - vec2(s.x, 0.0), uChroma) * 0.11;
    col += sampleChroma(uTex, vUv + vec2(0.0, s.y), uChroma) * 0.11;
    col += sampleChroma(uTex, vUv - vec2(0.0, s.y), uChroma) * 0.11;
    col += sampleChroma(uTex, vUv + vec2(s.x * 0.72, s.y * 0.72), uChroma) * 0.085;
    col += sampleChroma(uTex, vUv + vec2(-s.x * 0.72, s.y * 0.72), uChroma) * 0.085;
    col += sampleChroma(uTex, vUv + vec2(s.x * 0.72, -s.y * 0.72), uChroma) * 0.085;
    col += sampleChroma(uTex, vUv + vec2(-s.x * 0.72, -s.y * 0.72), uChroma) * 0.085;
  } else {
    col = sampleChroma(uTex, vUv, uChroma);
  }

  // Subtle luminance attenuation on side cards & drum top/bottom edges
  col *= uDim * (0.72 + 0.28 * vDrumFade);

  float alpha = mask * uOpacity * vDrumFade;
  gl_FragColor = vec4(col, alpha);
}
`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(`Shader compile error: ${info}`);
  }
  return shader;
}

function createProgram(gl, vsSrc, fsSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(`Program link error: ${gl.getProgramInfoLog(prog)}`);
  }
  return prog;
}

function createPerspective(fovRad, aspect, near, far) {
  const f = 1.0 / Math.tan(fovRad * 0.5);
  const nf = 1.0 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, (2 * far * near) * nf, 0
  ]);
}

function buildTessellatedGrid(cols, rows) {
  const verts = [];
  const indices = [];
  for (let r = 0; r <= rows; r++) {
    const v = r / rows;
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      verts.push(u, v);
    }
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i0 = r * (cols + 1) + c;
      const i1 = i0 + 1;
      const i2 = i0 + (cols + 1);
      const i3 = i2 + 1;
      indices.push(i0, i2, i1, i1, i2, i3);
    }
  }
  return {
    vertices: new Float32Array(verts),
    indices: new Uint16Array(indices)
  };
}

export class CinemaWebGL {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: true,
      depth: true,
      powerPreference: 'high-performance'
    });

    if (!this.gl) {
      throw new Error('WebGL not supported');
    }

    const gl = this.gl;
    this.textures = new Map(); // projectId -> WebGLTexture[]

    // Backdrop program & quad
    this.bgProg = createProgram(gl, BACKDROP_VERT, BACKDROP_FRAG);
    this.bgQuad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bgQuad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1,  1, -1,  -1, 1,
      -1,  1,  1, -1,   1, 1
    ]), gl.STATIC_DRAW);

    this.bgLoc = {
      aPos: gl.getAttribLocation(this.bgProg, 'aPos'),
      uTexA: gl.getUniformLocation(this.bgProg, 'uTexA'),
      uTexB: gl.getUniformLocation(this.bgProg, 'uTexB'),
      uBlend: gl.getUniformLocation(this.bgProg, 'uBlend'),
      uTime: gl.getUniformLocation(this.bgProg, 'uTime'),
      uAspect: gl.getUniformLocation(this.bgProg, 'uAspect'),
      uMouse: gl.getUniformLocation(this.bgProg, 'uMouse'),
      uAmbient: gl.getUniformLocation(this.bgProg, 'uAmbient'),
      uHeroFactor: gl.getUniformLocation(this.bgProg, 'uHeroFactor'),
      uCaseFactor: gl.getUniformLocation(this.bgProg, 'uCaseFactor'),
      uDenoise: gl.getUniformLocation(this.bgProg, 'uDenoise')
    };

    // Curved 3D card & drum program
    this.cardProg = createProgram(gl, CARD_VERT, CARD_FRAG);
    const mesh = buildTessellatedGrid(34, 18);
    this.cardIndexCount = mesh.indices.length;

    this.cardVertBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.cardVertBuf);
    gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);

    this.cardIdxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.cardIdxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);

    this.cardLoc = {
      aGrid: gl.getAttribLocation(this.cardProg, 'aGrid'),
      uProj: gl.getUniformLocation(this.cardProg, 'uProj'),
      uMode: gl.getUniformLocation(this.cardProg, 'uMode'),
      uSize: gl.getUniformLocation(this.cardProg, 'uSize'),
      uPos: gl.getUniformLocation(this.cardProg, 'uPos'),
      uCurve: gl.getUniformLocation(this.cardProg, 'uCurve'),
      uTilt: gl.getUniformLocation(this.cardProg, 'uTilt'),
      uZoomZ: gl.getUniformLocation(this.cardProg, 'uZoomZ'),
      uDrumRadius: gl.getUniformLocation(this.cardProg, 'uDrumRadius'),
      uDrumOffsetX: gl.getUniformLocation(this.cardProg, 'uDrumOffsetX'),
      uReelScale: gl.getUniformLocation(this.cardProg, 'uReelScale'),
      uTex: gl.getUniformLocation(this.cardProg, 'uTex'),
      uAspectCard: gl.getUniformLocation(this.cardProg, 'uAspectCard'),
      uCornerR: gl.getUniformLocation(this.cardProg, 'uCornerR'),
      uBlur: gl.getUniformLocation(this.cardProg, 'uBlur'),
      uChroma: gl.getUniformLocation(this.cardProg, 'uChroma'),
      uOpacity: gl.getUniformLocation(this.cardProg, 'uOpacity'),
      uDim: gl.getUniformLocation(this.cardProg, 'uDim')
    };

    this.width = 1;
    this.height = 1;
    this.aspect = 16 / 9;
    this.projMatrix = createPerspective((44 * Math.PI) / 180, this.aspect, 0.1, 30.0);

    // Track last strip card screen bounds for accurate click hit-testing
    this.lastStripLayout = [];
    this.resize();
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.floor(window.innerWidth * dpr));
    const h = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.aspect = this.width / Math.max(1, this.height);
    this.gl.viewport(0, 0, w, h);
    this.projMatrix = createPerspective((44 * Math.PI) / 180, this.aspect, 0.1, 30.0);
  }

  uploadProjectVisuals(mediaMap) {
    const gl = this.gl;
    for (const [projectId, sources] of mediaMap.entries()) {
      const texList = sources.map((source) => {
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
        return tex;
      });
      this.textures.set(projectId, texList);
    }
  }

  render(state) {
    const gl = this.gl;
    gl.clearColor(0.66, 0.58, 0.48, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const activeList = state.filteredProjects;
    if (!activeList || activeList.length === 0) return;

    const count = activeList.length;
    const rawIdx = ((state.stripScroll % count) + count) % count;
    const idxA = Math.floor(rawIdx) % count;
    const idxB = (idxA + 1) % count;
    const frac = rawIdx - Math.floor(rawIdx);

    const projA = activeList[idxA];
    const projB = activeList[idxB];
    const texA = (this.textures.get(projA.id) || [])[0];
    const texB = (this.textures.get(projB.id) || [])[0];
    if (!texA || !texB) return;

    const amb = [
      projA.ambientColor[0] * (1 - frac) + projB.ambientColor[0] * frac,
      projA.ambientColor[1] * (1 - frac) + projB.ambientColor[1] * frac,
      projA.ambientColor[2] * (1 - frac) + projB.ambientColor[2] * frac
    ];

    // 1. BACKDROP PASS
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.useProgram(this.bgProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.bgQuad);
    gl.enableVertexAttribArray(this.bgLoc.aPos);
    gl.vertexAttribPointer(this.bgLoc.aPos, 2, gl.FLOAT, false, 0, 0);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texA);
    gl.uniform1i(this.bgLoc.uTexA, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, texB);
    gl.uniform1i(this.bgLoc.uTexB, 1);

    gl.uniform1f(this.bgLoc.uBlend, frac);
    gl.uniform1f(this.bgLoc.uTime, state.time);
    gl.uniform1f(this.bgLoc.uAspect, this.aspect);
    gl.uniform2f(this.bgLoc.uMouse, state.mouse.x, state.mouse.y);
    gl.uniform3f(this.bgLoc.uAmbient, amb[0], amb[1], amb[2]);
    gl.uniform1f(this.bgLoc.uHeroFactor, state.heroFactor);
    gl.uniform1f(this.bgLoc.uCaseFactor, state.caseFactor);
    gl.uniform1f(this.bgLoc.uDenoise, state.denoise);

    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // Setup shared card program & buffers
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(this.cardProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.cardVertBuf);
    gl.enableVertexAttribArray(this.cardLoc.aGrid);
    gl.vertexAttribPointer(this.cardLoc.aGrid, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.cardIdxBuf);

    gl.uniformMatrix4fv(this.cardLoc.uProj, false, this.projMatrix);
    gl.uniform1f(this.cardLoc.uAspectCard, 16.0 / 9.0);

    const tiltYaw = -state.mouse.x * 0.088;
    const tiltPitch = state.mouse.y * 0.056;
    gl.uniform2f(this.cardLoc.uTilt, tiltYaw, tiltPitch);

    // 2. CURVED 3D WORK STRIP PASS
    const stripVis = state.stripFactor * (1.0 - state.caseFactor * 0.96);
    this.lastStripLayout = [];

    if (stripVis > 0.01) {
      gl.uniform1i(this.cardLoc.uMode, 0);

      // Wide 16:9 cinema scale, tight dense strip, large presence
      const isNarrow = this.width < 900;
      const cardW = isNarrow ? 1.56 : 1.88;
      const cardH = cardW * (9.0 / 16.0);
      const spacing = isNarrow ? 1.72 : 2.04;

      // 3D pull-back from hero & 3D push-in toward case study
      const heroZOffset = (1.0 - state.stripFactor) * 2.25;
      const caseZoomOffset = -state.caseFactor * 1.48;
      const zoomZ = heroZOffset + caseZoomOffset;

      gl.uniform2f(this.cardLoc.uSize, cardW, cardH);
      gl.uniform1f(this.cardLoc.uCurve, isNarrow ? 0.14 : 0.185);
      gl.uniform1f(this.cardLoc.uZoomZ, zoomZ);
      gl.uniform1f(this.cardLoc.uCornerR, 0.048);

      // Draw cyclic strip slots (-2, -1, 0, +1, +2) ordered outer-to-inner so center cleanly leads
      const slots = [-2, 2, -1, 1, 0];
      const baseIndex = Math.round(state.stripScroll);

      for (const slot of slots) {
        const logicalIdx = baseIndex + slot;
        const rel = logicalIdx - state.stripScroll; // fractional distance from center
        const absRel = Math.abs(rel);
        const wrappedIdx = ((logicalIdx % count) + count) % count;
        const proj = activeList[wrappedIdx];
        const texList = this.textures.get(proj.id);
        if (!texList || !texList[0]) continue;

        const worldX = rel * spacing;
        const worldY = 0.03;
        // Center card sits gently proud of deep transition; smooth depth rhythm
        const worldZ = -absRel * 0.06;

        // Soft optical focus blur on neighboring side works (center stays crisp!)
        const sideFactor = Math.max(0.0, Math.min(1.0, (absRel - 0.18) / 1.05));
        const blurAmt = sideFactor * 0.0115 + Math.min(0.008, Math.abs(state.stripVelocity) * 0.055);
        const chromaAmt = 0.0014 + sideFactor * 0.0075 + Math.min(0.012, Math.abs(state.stripVelocity) * 0.09);

        // Soft edge fade for far outer slots
        const edgeAlpha = 1.0 - Math.max(0.0, Math.min(1.0, (absRel - 1.45) / 1.05));
        const opacity = stripVis * edgeAlpha;
        const dim = 1.0 - sideFactor * 0.16;

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, texList[0]);
        gl.uniform1i(this.cardLoc.uTex, 0);
        gl.uniform3f(this.cardLoc.uPos, worldX, worldY, worldZ);
        gl.uniform1f(this.cardLoc.uBlur, blurAmt);
        gl.uniform1f(this.cardLoc.uChroma, chromaAmt);
        gl.uniform1f(this.cardLoc.uOpacity, opacity);
        gl.uniform1f(this.cardLoc.uDim, dim);

        gl.drawElements(gl.TRIANGLES, this.cardIndexCount, gl.UNSIGNED_SHORT, 0);

        // Approximate normalized screen X range for accurate card click hit-testing
        if (absRel < 1.35) {
          const zCam = 3.35 + zoomZ - (0.185 * worldX * worldX + worldZ);
          const halfFovTan = Math.tan((44 * Math.PI) / 360);
          const halfWorldScreenW = zCam * halfFovTan * this.aspect;
          const halfWorldScreenH = zCam * halfFovTan;
          const ndcX = worldX / halfWorldScreenW;
          const ndcHalfW = (cardW * 0.5) / halfWorldScreenW;
          const ndcHalfH = (cardH * 0.5) / halfWorldScreenH;
          this.lastStripLayout.push({
            project: proj,
            logicalIdx,
            rel,
            screenXMin: (ndcX - ndcHalfW) * 0.5 + 0.5,
            screenXMax: (ndcX + ndcHalfW) * 0.5 + 0.5,
            screenYMin: 0.5 - ndcHalfH * 0.5,
            screenYMax: 0.5 + ndcHalfH * 0.5
          });
        }
      }
    }

    // 3. CASE STUDY VERTICAL 3D FILM DRUM REEL PASS
    if (state.caseFactor > 0.01 && state.activeCaseProject) {
      const texList = this.textures.get(state.activeCaseProject.id);
      if (texList && texList.length > 0) {
        gl.uniform1i(this.cardLoc.uMode, 1);

        const isMobile = this.width <= 960;
        // Compute world width of left ~66% cinema bay on desktop
        const halfFovTan = Math.tan((44 * Math.PI) / 360);
        const baseZ = 2.85;
        const visH = 2.0 * baseZ * halfFovTan;
        const visW = visH * this.aspect;

        const bayWidthFrac = isMobile ? 0.90 : 0.62;
        const bayCenterX = isMobile ? 0.0 : -visW * 0.172;
        const bayCenterY = isMobile ? 0.24 : 0.0;

        // Large rounded 16:9 cinema stills filling the left projection bay
        const maxCardW = visW * bayWidthFrac;
        const maxCardH = visH * (isMobile ? 0.44 : 0.68);
        const cardW = Math.min(maxCardW, maxCardH * (16.0 / 9.0));
        const cardH = cardW * (9.0 / 16.0);
        const rowStep = cardH + (isMobile ? 0.14 : 0.17);

        // Smooth 3D zoom-in from strip into drum reel
        const easeCase = state.caseFactor;
        const zoomZ = (1.0 - easeCase) * 1.45;
        const reelScale = 0.86 + 0.14 * easeCase;

        gl.uniform2f(this.cardLoc.uSize, cardW, cardH);
        gl.uniform1f(this.cardLoc.uZoomZ, zoomZ);
        gl.uniform1f(this.cardLoc.uDrumRadius, 0.78);
        gl.uniform1f(this.cardLoc.uDrumOffsetX, bayCenterX);
        gl.uniform1f(this.cardLoc.uReelScale, reelScale);
        gl.uniform1f(this.cardLoc.uCornerR, 0.044);

        // Subtle permanent optical chromatic aberration + inertial velocity boost
        const chroma = 0.0042 + Math.min(0.018, Math.abs(state.caseVelocity) * 0.11);
        gl.uniform1f(this.cardLoc.uBlur, 0.0);
        gl.uniform1f(this.cardLoc.uChroma, chroma);
        gl.uniform1f(this.cardLoc.uOpacity, easeCase);
        gl.uniform1f(this.cardLoc.uDim, 1.0);

        for (let i = 0; i < texList.length; i++) {
          // Frame 0 starts comfortably centered-top, scrolling up moves through frames 1..3
          const yPos = bayCenterY + (state.caseScroll - i) * rowStep;
          if (Math.abs(yPos) > visH * 1.05) continue;

          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, texList[i]);
          gl.uniform1i(this.cardLoc.uTex, 0);
          gl.uniform3f(this.cardLoc.uPos, bayCenterX, yPos, 0.0);

          gl.drawElements(gl.TRIANGLES, this.cardIndexCount, gl.UNSIGNED_SHORT, 0);
        }
      }
    }
  }

  hitTestStrip(clientX, clientY) {
    const nx = clientX / Math.max(1, this.width);
    const ny = clientY / Math.max(1, this.height);

    // Check center card first so overlap always favors center
    const sorted = [...this.lastStripLayout].sort((a, b) => Math.abs(a.rel) - Math.abs(b.rel));
    for (const item of sorted) {
      if (
        nx >= item.screenXMin &&
        nx <= item.screenXMax &&
        ny >= item.screenYMin &&
        ny <= item.screenYMax
      ) {
        return item;
      }
    }
    return null;
  }
}
