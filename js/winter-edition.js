// MOTY Winter Cinema Edition (Warm Tungsten Filament String + Depth-of-Field Bokeh Snow)
// Standalone seasonal module. Remove its <script> tag in index.html to disable cleanly.

(() => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.__motyWinter) return;

  document.documentElement.classList.add('winter-edition');
  if (document.body) {
    document.body.classList.add('winter-edition');
  }

  const BULB_PALETTE = {
    tungsten: { r: 246, g: 215, b: 158, core: 'rgba(255, 250, 236, 0.94)', glow: 0.28 },
    amber: { r: 231, g: 163, b: 87, core: 'rgba(255, 241, 214, 0.9)', glow: 0.27 },
    cream: { r: 255, g: 243, b: 214, core: 'rgba(255, 253, 246, 0.96)', glow: 0.25 },
    terracotta: { r: 201, g: 74, b: 42, core: 'rgba(255, 214, 188, 0.9)', glow: 0.33 }
  };

  // Curated cadence (~1 in 6 bulbs is MOTY terracotta #C94A2A, never adjacent)
  const PALETTE_CYCLE = [
    'tungsten',
    'amber',
    'cream',
    'tungsten',
    'terracotta',
    'tungsten',
    'cream',
    'amber',
    'tungsten',
    'cream',
    'terracotta',
    'amber'
  ];

  // Subtle hand-strung sag depth variation (normalized around 1.0)
  const SAG_VARIATION = [0.92, 1.04, 0.86, 1.08, 0.9, 1.02, 0.94];

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = reducedMotionQuery.matches;

  let snowCanvas = null;
  let snowCtx = null;
  let garlandCanvas = null;
  let garlandCtx = null;

  let viewportW = window.innerWidth;
  let viewportH = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let headerHeight = 64;
  let garlandHeight = 44;

  let spans = [];
  let bulbs = [];
  let flakes = [];

  // Offscreen soft bokeh sprites for fast, silky smooth 60fps snow
  const sprites = {
    coolMid: null,
    warmMid: null,
    coolBokeh: null,
    warmBokeh: null
  };

  // Pointer & micro-physics state
  const pointer = {
    x: -9999,
    y: -9999,
    vx: 0,
    active: false,
    lastTime: 0
  };
  let windGust = 0;

  // Animation lifecycle
  let rafId = null;
  let running = false;
  let lastFrameTime = 0;
  let elapsed = 0;
  let lightboxHidden = false;
  let caseOpen = false;
  let pendingSnowRefreshAfterCase = false;

  function clamp(val, min, max) {
    return val < min ? min : val > max ? max : val;
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function catenaryY(t) {
    // t in [-1, 1]; returns 0 at endpoints and 1 at midpoint with natural hanging curve
    const k = 1.18;
    const chK = Math.cosh(k);
    return (Math.cosh(k * t) - chK) / (1 - chK);
  }

  function createSoftSprite(size, r, g, b, innerStop, midStop) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    const half = size / 2;
    const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 1)`);
    grad.addColorStop(innerStop, `rgba(${r}, ${g}, ${b}, 0.72)`);
    grad.addColorStop(midStop, `rgba(${r}, ${g}, ${b}, 0.22)`);
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return c;
  }

  function initSprites() {
    sprites.coolMid = createSoftSprite(32, 243, 242, 238, 0.36, 0.72);
    sprites.warmMid = createSoftSprite(32, 246, 223, 184, 0.36, 0.72);
    sprites.coolBokeh = createSoftSprite(64, 243, 242, 238, 0.45, 0.78);
    sprites.warmBokeh = createSoftSprite(64, 246, 223, 184, 0.45, 0.78);
  }

  function isLightboxActive() {
    if (document.body.classList.contains('is-lightbox-open')) return true;
    const lightboxEl = document.getElementById('lightbox');
    return Boolean(lightboxEl && lightboxEl.classList.contains('is-open'));
  }

  function isCaseActive() {
    if (document.body.classList.contains('is-case-open')) return true;
    const caseEl = document.getElementById('case-overlay');
    return Boolean(caseEl && caseEl.classList.contains('is-open'));
  }

  function measureHeader() {
    const header = document.getElementById('site-header');
    if (header) {
      const rect = header.getBoundingClientRect();
      if (rect.height > 0) {
        headerHeight = Math.round(rect.bottom);
      }
    }
    if (garlandCanvas) {
      garlandCanvas.style.top = `${headerHeight}px`;
    }
  }

  function buildGarlandLayout() {
    const isMobile = viewportW < 720;
    garlandHeight = isMobile ? 38 : 44;

    let spanCount = 6;
    if (viewportW >= 1700) spanCount = 7;
    else if (viewportW >= 1200) spanCount = 6;
    else if (viewportW >= 860) spanCount = 5;
    else if (viewportW >= 560) spanCount = 4;
    else spanCount = 3;

    const bulbsPerSpan = isMobile ? 4 : 5;
    const baseSag = isMobile ? 11.5 : viewportW >= 1600 ? 17.5 : 16;
    const spanW = viewportW / spanCount;

    spans = [];
    bulbs = [];

    let bulbIdx = 0;
    for (let s = 0; s < spanCount; s++) {
      const x0 = s * spanW;
      const x1 = (s + 1) * spanW;
      const sag = baseSag * SAG_VARIATION[s % SAG_VARIATION.length];
      spans.push({ x0, x1, sag });

      for (let b = 0; b < bulbsPerSpan; b++) {
        // Place evenly along the interior of the span
        const u = (b + 0.65) / (bulbsPerSpan + 0.3);
        const t = u * 2 - 1;
        const anchorX = x0 + u * spanW;
        const anchorY = 0.8 + catenaryY(t) * sag;

        const key = PALETTE_CYCLE[bulbIdx % PALETTE_CYCLE.length];
        const tone = BULB_PALETTE[key];

        bulbs.push({
          spanIndex: s,
          u,
          anchorX,
          anchorY,
          toneKey: key,
          tone,
          radius: isMobile ? 1.45 + (bulbIdx % 2) * 0.15 : 1.55 + (bulbIdx % 3) * 0.15,
          dropLen: isMobile ? 3.2 : 3.6,
          // Independent slow breathing phases (period ~7-13s, zero strobe)
          phase1: bulbIdx * 1.37 + 0.4,
          freq1: 0.48 + (bulbIdx % 5) * 0.08,
          phase2: bulbIdx * 2.13 + 1.1,
          freq2: 1.15 + (bulbIdx % 4) * 0.19,
          // Damped spring pendulum state
          angle: 0,
          angVel: 0,
          omega: 7.4 + (bulbIdx % 4) * 0.55,
          damping: 0.17,
          hoverBoost: 0
        });
        bulbIdx++;
      }
    }
  }

  function getTargetFlakeCount() {
    if (viewportW >= 1700) return 72;
    if (viewportW >= 1200) return 56;
    if (viewportW >= 720) return 40;
    return 28;
  }

  function createFlake(layer, randomY = true) {
    let radius;
    let alpha;
    let vy;
    let driftAmp;
    let driftFreq;
    let warm;
    let windFactor;

    if (layer === 0) {
      // Far layer (~45%): delicate distant micro-grains
      radius = rand(0.55, 0.85);
      alpha = rand(0.16, 0.28);
      vy = rand(12, 22);
      driftAmp = rand(5, 11);
      driftFreq = rand(0.28, 0.58);
      warm = false;
      windFactor = 0.24;
    } else if (layer === 1) {
      // Mid layer (~42%): crisp soft snow with subtle warm tungsten tint on ~10%
      radius = rand(1.0, 1.65);
      alpha = rand(0.3, 0.52);
      vy = rand(24, 41);
      driftAmp = rand(10, 20);
      driftFreq = rand(0.36, 0.72);
      warm = Math.random() < 0.11;
      windFactor = 0.65;
    } else {
      // Near out-of-focus bokeh layer (~13%): soft 50mm lens foreground circles
      radius = rand(2.6, 4.5);
      alpha = rand(0.08, 0.16);
      vy = rand(44, 66);
      driftAmp = rand(14, 26);
      driftFreq = rand(0.25, 0.5);
      warm = Math.random() < 0.2;
      windFactor = 1.15;
    }

    return {
      layer,
      x: rand(-20, viewportW + 20),
      y: randomY ? rand(-20, viewportH + 20) : rand(-40, -6),
      radius,
      baseAlpha: alpha,
      vy,
      driftAmp,
      driftFreq,
      phase: rand(0, Math.PI * 2),
      twinkleFreq: rand(0.35, 0.9),
      twinklePhase: rand(0, Math.PI * 2),
      warm,
      windFactor
    };
  }

  function buildSnowField() {
    const total = getTargetFlakeCount();
    const farCount = Math.round(total * 0.45);
    const midCount = Math.round(total * 0.42);
    const nearCount = Math.max(3, total - farCount - midCount);

    flakes = [];
    for (let i = 0; i < farCount; i++) flakes.push(createFlake(0, true));
    for (let i = 0; i < midCount; i++) flakes.push(createFlake(1, true));
    for (let i = 0; i < nearCount; i++) flakes.push(createFlake(2, true));
  }

  function resizeCanvases() {
    viewportW = document.documentElement.clientWidth || window.innerWidth;
    viewportH = document.documentElement.clientHeight || window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    measureHeader();
    buildGarlandLayout();

    if (garlandCanvas) {
      garlandCanvas.style.height = `${garlandHeight}px`;
      garlandCanvas.width = Math.max(1, Math.round(viewportW * dpr));
      garlandCanvas.height = Math.max(1, Math.round(garlandHeight * dpr));
    }

    if (snowCanvas) {
      snowCanvas.width = Math.max(1, Math.round(viewportW * dpr));
      snowCanvas.height = Math.max(1, Math.round(viewportH * dpr));
    }

    const desiredCount = getTargetFlakeCount();
    if (flakes.length === 0 || Math.abs(flakes.length - desiredCount) > 4) {
      buildSnowField();
    } else {
      for (let i = 0; i < flakes.length; i++) {
        flakes[i].x = ((flakes[i].x % viewportW) + viewportW) % viewportW;
        flakes[i].y = ((flakes[i].y % viewportH) + viewportH) % viewportH;
      }
    }

    if (reducedMotion && !lightboxHidden) {
      drawGarlandStatic();
    }

    scheduleGlyphSnowRender(40);
  }

  function updateGarlandPhysics(dt) {
    const garlandTopInViewport = headerHeight - window.scrollY;
    const nearTopBand =
      pointer.active &&
      garlandTopInViewport + garlandHeight > 0 &&
      pointer.y >= garlandTopInViewport - 40 &&
      pointer.y <= garlandTopInViewport + garlandHeight + 80;
    const localPointerY = pointer.y - garlandTopInViewport;

    for (let i = 0; i < bulbs.length; i++) {
      const b = bulbs[i];

      let targetHover = 0;
      if (nearTopBand) {
        const dx = pointer.x - b.anchorX;
        const dy = localPointerY - b.anchorY;
        const dist = Math.hypot(dx, dy);
        const reach = 132;
        if (dist < reach) {
          const proximity = 1 - dist / reach;
          const smoothProx = proximity * proximity;
          targetHover = smoothProx;

          // Gentle velocity-coupled pendulum impulse (clamped for refined sway)
          if (Math.abs(pointer.vx) > 2) {
            const push = clamp(pointer.vx * 0.0042, -1.7, 1.7) * smoothProx;
            b.angVel += push * dt * 24;
          } else if (dist < 46) {
            // Subtle static nudge when hovering close directly over a bulb
            const dir = dx >= 0 ? -1 : 1;
            b.angVel += dir * 0.55 * smoothProx * dt * 12;
          }
        }
      }

      // Smooth glow boost interpolation
      b.hoverBoost += (targetHover - b.hoverBoost) * Math.min(1, dt * 6.5);

      // Damped harmonic oscillator for natural pendulum swing
      const springAccel = -b.omega * b.omega * b.angle - 2 * b.damping * b.omega * b.angVel;
      b.angVel += springAccel * dt;
      b.angle += b.angVel * dt;

      // Keep sway refined (3-6px lateral displacement)
      b.angle = clamp(b.angle, -0.52, 0.52);
      b.angVel = clamp(b.angVel, -6.5, 6.5);
    }
  }

  function drawGarland(timeSec) {
    if (!garlandCtx) return;
    const ctx = garlandCtx;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewportW, garlandHeight);

    // 1. Fine graphite filament cable (catenary arcs)
    ctx.beginPath();
    for (let s = 0; s < spans.length; s++) {
      const span = spans[s];
      const steps = 28;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const t = u * 2 - 1;
        const x = span.x0 + u * (span.x1 - span.x0);
        const y = 0.8 + catenaryY(t) * span.sag;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
    ctx.strokeStyle = 'rgba(243, 242, 238, 0.14)';
    ctx.lineWidth = 1;
    ctx.lineCap = 'round';
    ctx.stroke();

    // 2. Warm tungsten bulbs with soft radial glow and pendulum sway
    const maxSafeBottom = garlandHeight - 1.5;

    for (let i = 0; i < bulbs.length; i++) {
      const b = bulbs[i];
      const { r, g, b: bl, core, glow } = b.tone;

      // Slow organic breathing (0.78 -> 1.0)
      const breath =
        0.89 +
        0.075 * Math.sin(timeSec * b.freq1 + b.phase1) +
        0.035 * Math.sin(timeSec * b.freq2 + b.phase2);

      const boost = b.hoverBoost;
      const intensity = breath * (1 + boost * 0.42);

      // Visual swing displacement (lever arm ~10px gives crisp 3-5.5px gentle sway)
      const swayX = Math.sin(b.angle) * 10.5;
      const swayY = (1 - Math.cos(b.angle)) * 2.2;
      const cx = b.anchorX + swayX;
      const cy = b.anchorY + b.dropLen - swayY;

      // Clamp outer halo radius so it fades completely to zero inside canvas bounds
      const rawHaloR = (viewportW < 720 ? 14.5 : 18.5) * (0.94 + breath * 0.08 + boost * 0.14);
      const haloR = Math.min(rawHaloR, Math.max(8, maxSafeBottom - cy));

      // Outer atmospheric warm tungsten halo
      const outerGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, haloR);
      const outerAlpha = clamp(glow * intensity, 0, 0.48);
      outerGrad.addColorStop(0, `rgba(${r}, ${g}, ${bl}, ${outerAlpha.toFixed(3)})`);
      outerGrad.addColorStop(0.38, `rgba(${r}, ${g}, ${bl}, ${(outerAlpha * 0.4).toFixed(3)})`);
      outerGrad.addColorStop(0.72, `rgba(${r}, ${g}, ${bl}, ${(outerAlpha * 0.1).toFixed(3)})`);
      outerGrad.addColorStop(1, `rgba(${r}, ${g}, ${bl}, 0)`);
      ctx.fillStyle = outerGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Tight warm bloom directly around glass envelope
      const innerR = Math.min(5.8 + boost * 1.4, haloR);
      const innerGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, innerR);
      const innerAlpha = clamp(0.46 * intensity, 0, 0.72);
      innerGrad.addColorStop(0, `rgba(${r}, ${g}, ${bl}, ${innerAlpha.toFixed(3)})`);
      innerGrad.addColorStop(0.55, `rgba(${r}, ${g}, ${bl}, ${(innerAlpha * 0.28).toFixed(3)})`);
      innerGrad.addColorStop(1, `rgba(${r}, ${g}, ${bl}, 0)`);
      ctx.fillStyle = innerGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
      ctx.fill();

      // Tiny hanging lead & dark bronze socket + warm droplet glass
      ctx.save();
      ctx.translate(b.anchorX, b.anchorY);
      ctx.rotate(-b.angle * 0.85);

      // Tiny filament drop stem from cable to socket
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 1.4);
      ctx.strokeStyle = 'rgba(243, 242, 238, 0.16)';
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Miniature metallic cap/socket
      ctx.fillStyle = '#252320';
      ctx.fillRect(-1.1, 1.1, 2.2, 1.7);

      // Bulb glass droplet (2.8-3.6px tall miniature warm bulb)
      const rx = b.radius;
      const ry = b.radius * 1.38;
      const bulbCy = 2.6 + ry * 0.75;
      ctx.beginPath();
      ctx.ellipse(0, bulbCy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r}, ${g}, ${bl}, ${clamp(0.86 + boost * 0.14, 0, 1).toFixed(3)})`;
      ctx.fill();

      // Tiny glowing tungsten filament center
      ctx.beginPath();
      ctx.arc(0, bulbCy - 0.15, Math.max(0.65, rx * 0.45), 0, Math.PI * 2);
      ctx.fillStyle = core;
      ctx.fill();

      ctx.restore();
    }

    ctx.restore();
  }

  function drawGarlandStatic() {
    if (!garlandCtx) return;
    for (let i = 0; i < bulbs.length; i++) {
      bulbs[i].angle = 0;
      bulbs[i].angVel = 0;
      bulbs[i].hoverBoost = 0;
    }
    drawGarland(0);
  }

  function updateAndDrawSnow(dt, timeSec) {
    if (!snowCtx) return;
    const ctx = snowCtx;

    // Gentle decay of cursor-induced winter breeze
    windGust *= Math.exp(-dt * 1.45);

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewportW, viewportH);

    // Subtle ambient winter drift (very calm)
    const ambientWind = Math.sin(timeSec * 0.18) * 5.5;

    for (let i = 0; i < flakes.length; i++) {
      const f = flakes[i];
      const sway = Math.sin(timeSec * f.driftFreq + f.phase) * f.driftAmp;
      const vx = (ambientWind + windGust) * f.windFactor + sway;

      f.x += vx * dt;
      f.y += f.vy * dt;

      // Wrap seamlessly around viewport edges
      const pad = f.radius * 2 + 12;
      if (f.y > viewportH + pad) {
        f.y = -pad;
        f.x = rand(-10, viewportW + 10);
      }
      if (f.x < -pad) {
        f.x = viewportW + pad;
      } else if (f.x > viewportW + pad) {
        f.x = -pad;
      }

      // Gentle opacity modulation
      const twinkle = 0.88 + 0.12 * Math.sin(timeSec * f.twinkleFreq + f.twinklePhase);
      const alpha = f.baseAlpha * twinkle;

      if (f.layer === 0) {
        ctx.fillStyle = `rgba(243, 242, 238, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const sprite =
          f.layer === 2
            ? f.warm
              ? sprites.warmBokeh
              : sprites.coolBokeh
            : f.warm
              ? sprites.warmMid
              : sprites.coolMid;
        const drawSize = f.radius * (f.layer === 2 ? 2.6 : 2.3);
        ctx.globalAlpha = alpha;
        ctx.drawImage(sprite, f.x - drawSize * 0.5, f.y - drawSize * 0.5, drawSize, drawSize);
      }
    }

    ctx.globalAlpha = 1;
    clearSnowOverMedia(ctx);
    ctx.restore();
  }

  function clearSnowOverMedia(ctx) {
    const selector = caseOpen
      ? '#case-overlay .case-video-wrap, #case-overlay .case-frame-btn'
      : '#works-grid .work-media, #social-grid .social-media';
    const mediaEls = document.querySelectorAll(selector);
    const pad = 2;
    for (let i = 0; i < mediaEls.length; i++) {
      const el = mediaEls[i];
      if (el.closest('[hidden]')) continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      if (r.bottom + pad < 0 || r.top - pad > viewportH || r.right + pad < 0 || r.left - pad > viewportW) {
        continue;
      }
      ctx.clearRect(
        Math.floor(r.left) - pad,
        Math.floor(r.top) - pad,
        Math.ceil(r.width) + pad * 2,
        Math.ceil(r.height) + pad * 2
      );
    }
  }

  function clearSnow() {
    if (!snowCtx || !snowCanvas) return;
    snowCtx.save();
    snowCtx.setTransform(1, 0, 0, 1, 0, 0);
    snowCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
    snowCtx.restore();
  }

  function tick(now) {
    if (!running) return;
    if (!lastFrameTime) lastFrameTime = now;
    const dt = clamp((now - lastFrameTime) / 1000, 0.001, 0.05);
    lastFrameTime = now;
    elapsed += dt;

    if (!caseOpen && window.scrollY <= headerHeight + garlandHeight + 24) {
      updateGarlandPhysics(dt);
      drawGarland(elapsed);
    }
    updateAndDrawSnow(dt, elapsed);

    // Decay pointer velocity when mouse stops moving
    if (now - pointer.lastTime > 60) {
      pointer.vx *= Math.exp(-dt * 12);
    }

    rafId = window.requestAnimationFrame(tick);
  }

  function startLoop() {
    if (running || reducedMotion || document.hidden || lightboxHidden) return;
    running = true;
    lastFrameTime = 0;
    rafId = window.requestAnimationFrame(tick);
  }

  function stopLoop() {
    running = false;
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function syncVisibilityState() {
    const prevCaseOpen = caseOpen;
    lightboxHidden = isLightboxActive();
    caseOpen = isCaseActive();

    if (snowCanvas) {
      const hideSnow = lightboxHidden || reducedMotion;
      snowCanvas.classList.toggle('is-winter-case', caseOpen && !lightboxHidden);
      snowCanvas.classList.toggle('is-winter-hidden', hideSnow);
    }
    if (garlandCanvas) {
      garlandCanvas.classList.toggle('is-winter-hidden', lightboxHidden || caseOpen);
    }

    if (lightboxHidden || document.hidden || reducedMotion) {
      stopLoop();
      if (reducedMotion) {
        clearSnow();
        if (!lightboxHidden) {
          drawGarlandStatic();
        }
      }
    } else {
      startLoop();
    }

    if (prevCaseOpen && !caseOpen && pendingSnowRefreshAfterCase) {
      pendingSnowRefreshAfterCase = false;
      scheduleGlyphSnowRender(140);
    }
  }

  function onPointerMove(e) {
    if (reducedMotion || lightboxHidden) return;
    const now = performance.now();
    const dtMs = Math.max(8, now - (pointer.lastTime || now - 16));
    const dx = pointer.active ? e.clientX - pointer.x : 0;

    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.active = true;
    pointer.lastTime = now;

    // Smoothed horizontal pointer velocity (px/s)
    const rawVx = (dx / dtMs) * 1000;
    pointer.vx = pointer.vx * 0.55 + clamp(rawVx, -1600, 1600) * 0.45;

    // Very delicate horizontal wind nudge for snow
    windGust = clamp(windGust + clamp(dx * 0.14, -4, 4), -22, 22);
  }

  function onPointerLeave() {
    pointer.active = false;
    pointer.vx = 0;
  }

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const PUNCT_RE = /^[.,:;!?'"\-()[\]/\\]$/;
  const SNOW_PAD_X = 8;
  const SNOW_PAD_TOP = 12;
  const SNOW_PAD_BOTTOM = 8;
  const SCAN_SCALE = 2;

  let glyphScratchCanvas = null;
  let glyphScratchCtx = null;
  let glyphMaskCanvas = null;
  let glyphMaskCtx = null;
  let glyphShadowCanvas = null;
  let glyphShadowCtx = null;
  let glyphSnowTimer = null;
  let glyphSnowResizeObserver = null;
  let lastGlyphSnowStats = { targets: 0, segments: 0, brandHat: null };

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function hashFloat(seed, n) {
    let x = (seed ^ Math.imul(n + 1, 374761393)) >>> 0;
    x = Math.imul(x ^ (x >>> 13), 1274126177) >>> 0;
    x = (x ^ (x >>> 16)) >>> 0;
    return x / 4294967295;
  }

  function ensureScratchCanvases() {
    if (!glyphScratchCanvas) {
      glyphScratchCanvas = document.createElement('canvas');
      glyphScratchCtx = glyphScratchCanvas.getContext('2d', { willReadFrequently: true });
    }
    if (!glyphMaskCanvas) {
      glyphMaskCanvas = document.createElement('canvas');
      glyphMaskCtx = glyphMaskCanvas.getContext('2d');
    }
    if (!glyphShadowCanvas) {
      glyphShadowCanvas = document.createElement('canvas');
      glyphShadowCtx = glyphShadowCanvas.getContext('2d');
    }
  }

  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [key, val] of Object.entries(attrs)) {
      el.setAttribute(key, String(val));
    }
    return el;
  }

  function mountWinterSvgDefs() {
    if (document.getElementById('winter-svg-defs')) return;
    const svg = createSvgEl('svg', {
      id: 'winter-svg-defs',
      class: 'winter-svg-defs',
      'aria-hidden': 'true',
      focusable: 'false'
    });
    const defs = createSvgEl('defs');

    // Hat wool body gradient (MOTY terracotta #C94A2A -> deep fold #8F2D15)
    const hatGrad = createSvgEl('linearGradient', {
      id: 'moty-w-hat-fill',
      x1: '18%',
      y1: '8%',
      x2: '82%',
      y2: '94%'
    });
    hatGrad.appendChild(createSvgEl('stop', { offset: '0%', 'stop-color': '#DC5A38' }));
    hatGrad.appendChild(createSvgEl('stop', { offset: '44%', 'stop-color': '#C94A2A' }));
    hatGrad.appendChild(createSvgEl('stop', { offset: '100%', 'stop-color': '#8F2D15' }));
    defs.appendChild(hatGrad);

    // Hat fold shadow gradient
    const hatFold = createSvgEl('linearGradient', {
      id: 'moty-w-hat-fold',
      x1: '0%',
      y1: '0%',
      x2: '100%',
      y2: '100%'
    });
    hatFold.appendChild(createSvgEl('stop', { offset: '0%', 'stop-color': '#6E1E0C', 'stop-opacity': '0.52' }));
    hatFold.appendChild(createSvgEl('stop', { offset: '100%', 'stop-color': '#8F2D15', 'stop-opacity': '0' }));
    defs.appendChild(hatFold);

    // Cream fur trim gradient (#FAF9F5 -> #CFD7E3)
    const furGrad = createSvgEl('linearGradient', {
      id: 'moty-w-fur-fill',
      x1: '0%',
      y1: '0%',
      x2: '0%',
      y2: '100%'
    });
    furGrad.appendChild(createSvgEl('stop', { offset: '0%', 'stop-color': '#FAF9F5' }));
    furGrad.appendChild(createSvgEl('stop', { offset: '58%', 'stop-color': '#F3F2EE' }));
    furGrad.appendChild(createSvgEl('stop', { offset: '100%', 'stop-color': '#CFD7E3' }));
    defs.appendChild(furGrad);

    // Soft round pom-pom radial gradient
    const pomGrad = createSvgEl('radialGradient', {
      id: 'moty-w-pom-fill',
      cx: '36%',
      cy: '30%',
      r: '68%'
    });
    pomGrad.appendChild(createSvgEl('stop', { offset: '0%', 'stop-color': '#FFFFFF' }));
    pomGrad.appendChild(createSvgEl('stop', { offset: '58%', 'stop-color': '#F3F2EE' }));
    pomGrad.appendChild(createSvgEl('stop', { offset: '100%', 'stop-color': '#CCD5E2' }));
    defs.appendChild(pomGrad);

    svg.appendChild(defs);
    document.body.appendChild(svg);
  }

  function mountBrandHat() {
    const brand = document.getElementById('brand-home');
    if (!brand || brand.dataset.winterBrand === '1') return;
    brand.dataset.winterBrand = '1';
    brand.classList.add('has-winter-brand');

    // Minimalist editorial Santa hat positioned pixel-accurately onto 'M'
    const hat = createSvgEl('svg', {
      class: 'winter-brand-hat',
      viewBox: '0 0 32 24',
      'aria-hidden': 'true',
      focusable: 'false'
    });

    // Tailored terracotta wool crown drooping softly to the left
    hat.appendChild(
      createSvgEl('path', {
        d: 'M 10.6,17.2 C 11.4,10.2 14.4,4.2 19.6,3.4 C 24.4,2.7 26.8,9.8 27.0,15.6 L 10.6,17.2 Z',
        fill: 'url(#moty-w-hat-fill)'
      })
    );

    // Drooping soft tail tip curving left toward the pom-pom
    hat.appendChild(
      createSvgEl('path', {
        d: 'M 19.6,3.4 C 15.2,3.4 10.2,6.4 6.2,11.6 C 8.4,12.2 11.4,10.8 14.0,9.8 C 16.0,9.0 18.2,8.4 19.8,7.2 C 20.6,6.4 20.8,3.6 19.6,3.4 Z',
        fill: 'url(#moty-w-hat-fill)'
      })
    );

    // Subtle fabric fold shadow along the underside of the droop
    hat.appendChild(
      createSvgEl('path', {
        d: 'M 13.8,9.6 C 11.4,10.8 9.2,11.8 6.8,11.8 C 9.2,10.2 12.0,8.2 15.4,7.4 C 15.0,8.4 14.4,9.1 13.8,9.6 Z',
        fill: 'url(#moty-w-hat-fold)'
      })
    );

    // Soft warm studio highlight along upper crown ridge
    hat.appendChild(
      createSvgEl('path', {
        d: 'M 15.2,6.2 C 17.6,4.3 20.4,4.3 22.6,6.8 C 20.2,5.6 17.6,5.8 15.2,6.2 Z',
        fill: 'rgba(255, 224, 206, 0.34)'
      })
    );

    // Soft cream fur trim cuff hugging the upper corner of 'M'
    hat.appendChild(
      createSvgEl('path', {
        d: 'M 9.6,17.2 C 9.5,15.7 11.2,14.9 14.2,14.7 C 17.6,14.5 21.8,14.0 25.4,14.1 C 27.6,14.2 28.8,15.1 28.6,16.5 C 28.4,17.9 26.8,18.7 24.0,18.9 C 20.2,19.2 15.8,19.7 12.2,19.5 C 10.2,19.4 9.7,18.4 9.6,17.2 Z',
        fill: 'url(#moty-w-fur-fill)'
      })
    );

    // Subtle cuff top highlight
    hat.appendChild(
      createSvgEl('path', {
        d: 'M 12.0,16.1 C 16.0,15.3 21.4,14.9 25.8,15.2 C 21.4,15.6 16.2,16.0 12.0,16.1 Z',
        fill: 'rgba(255, 255, 255, 0.65)'
      })
    );

    // Soft round pom-pom in its own group for subtle hover sway
    const pomGroup = createSvgEl('g', { class: 'winter-hat-pom' });
    pomGroup.appendChild(
      createSvgEl('circle', {
        cx: '5.4',
        cy: '12.2',
        r: '3.2',
        fill: 'url(#moty-w-pom-fill)'
      })
    );
    hat.appendChild(pomGroup);

    brand.appendChild(hat);
  }

  function positionBrandHat(brandEl, mBounds) {
    const hat = brandEl.querySelector('.winter-brand-hat');
    if (!hat || !mBounds) return;
    const mW = Math.max(8, mBounds.right - mBounds.left);
    // Size hat so fur cuff (19/32 of viewBox width) wraps snugly over upper-left of 'M'
    const hatW = clamp(mW * 1.56, 17.5, 23);
    const hatH = hatW * (24 / 32);
    const s = hatW / 32;
    // Fur cuff spans x: 9.6..28.6, bottom y: ~19.1 in viewBox units.
    // Overlap bottom of fur cuff 2.6px onto the real top of 'M' so there is zero air gap.
    const overlapY = clamp(mBounds.height * 0.24, 2.2, 3.0);
    const leftPx = mBounds.left - 9.6 * s - 1.3;
    const topPx = mBounds.top - 19.1 * s + overlapY;

    hat.style.width = `${hatW.toFixed(2)}px`;
    hat.style.height = `${hatH.toFixed(2)}px`;
    hat.style.left = `${leftPx.toFixed(2)}px`;
    hat.style.top = `${topPx.toFixed(2)}px`;

    lastGlyphSnowStats.brandHat = {
      mTop: Number(mBounds.top.toFixed(2)),
      mLeft: Number(mBounds.left.toFixed(2)),
      mWidth: Number(mW.toFixed(2)),
      hatLeft: Number(leftPx.toFixed(2)),
      hatTop: Number(topPx.toFixed(2)),
      hatW: Number(hatW.toFixed(2)),
      overlapY: Number(overlapY.toFixed(2))
    };
  }

  function applyTextTransform(ch, transform) {
    if (transform === 'uppercase') return ch.toUpperCase();
    if (transform === 'lowercase') return ch.toLowerCase();
    return ch;
  }

  function collectElementCharacters(el, textTransform) {
    const elRect = el.getBoundingClientRect();
    if (elRect.width <= 0 || elRect.height <= 0) return null;

    const chars = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    let node;
    let charIndex = 0;

    while ((node = walker.nextNode())) {
      const text = node.nodeValue || '';
      for (let i = 0; i < text.length; i++) {
        const rawCh = text[i];
        const idx = charIndex++;
        if (/\s/.test(rawCh)) continue;

        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const r = range.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) continue;

        chars.push({
          ch: applyTextTransform(rawCh, textTransform),
          rawCh,
          charIndex: idx,
          relLeft: r.left - elRect.left,
          relTop: r.top - elRect.top,
          relWidth: r.width,
          relHeight: r.height
        });
      }
    }

    return { elRect, chars };
  }

  function scanSingleGlyph(ch, fontStr, fontSize, fAsc) {
    ensureScratchCanvases();
    const ctx = glyphScratchCtx;

    ctx.font = fontStr;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';

    const m = ctx.measureText(ch);
    const pad = Math.ceil(Math.max(8, fontSize * 0.4));
    const cssW = Math.ceil(Math.max(m.width, fontSize) + pad * 2);
    const cssH = Math.ceil(fontSize * 1.5 + pad * 2);
    const sw = cssW * SCAN_SCALE;
    const sh = cssH * SCAN_SCALE;

    if (glyphScratchCanvas.width < sw || glyphScratchCanvas.height < sh) {
      glyphScratchCanvas.width = Math.max(glyphScratchCanvas.width, sw);
      glyphScratchCanvas.height = Math.max(glyphScratchCanvas.height, sh);
    }

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, sw, sh);
    ctx.setTransform(SCAN_SCALE, 0, 0, SCAN_SCALE, 0, 0);
    ctx.font = fontStr;
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(ch, pad, pad + fAsc);
    ctx.restore();

    const img = ctx.getImageData(0, 0, sw, sh).data;
    const colTop = new Int16Array(sw);
    colTop.fill(-1);

    let minPx = sw;
    let maxPx = -1;
    let minPy = sh;
    let maxPy = -1;

    for (let px = 0; px < sw; px++) {
      let foundTop = -1;
      for (let py = 0; py < sh; py++) {
        const a = img[(py * sw + px) * 4 + 3];
        if (a > 110) {
          if (foundTop === -1) foundTop = py;
          if (py > maxPy) maxPy = py;
        }
      }
      if (foundTop !== -1) {
        colTop[px] = foundTop;
        if (px < minPx) minPx = px;
        if (px > maxPx) maxPx = px;
        if (foundTop < minPy) minPy = foundTop;
      }
    }

    if (maxPx < minPx || maxPy < minPy) return null;

    return {
      colTop,
      sw,
      pad,
      minPx,
      maxPx,
      minPy,
      maxPy,
      glyphH: (maxPy - minPy) / SCAN_SCALE
    };
  }

  function extractGlyphTopSegments(scan, fontSize, originX, baselineY, fAsc) {
    const { colTop, pad, minPx, maxPx, minPy, glyphH } = scan;
    const maxBandPx = minPy + Math.max(2.6, glyphH * 0.4) * SCAN_SCALE;
    const valleyGuardPx = minPy + glyphH * 0.28 * SCAN_SCALE;
    const eligible = new Uint8Array(maxPx + 1);

    for (let px = minPx; px <= maxPx; px++) {
      const y = colTop[px];
      if (y === -1 || y > maxBandPx) continue;

      // Angle-of-repose slope check: reject steep diagonals (A/V/W/Y/X) and vertical flanks
      let lY = -1;
      let rY = -1;
      let lDist = 0;
      let rDist = 0;
      for (let d = 1; d <= 2; d++) {
        if (px - d >= minPx && colTop[px - d] !== -1) {
          lY = colTop[px - d];
          lDist = d;
        }
        if (px + d <= maxPx && colTop[px + d] !== -1) {
          rY = colTop[px + d];
          rDist = d;
        }
      }

      let slope = 0;
      if (lY !== -1 && rY !== -1) {
        slope = Math.abs(rY - lY) / (lDist + rDist);
      } else if (lY !== -1) {
        slope = Math.abs(y - lY) / lDist;
      } else if (rY !== -1) {
        slope = Math.abs(rY - y) / rDist;
      }
      if (slope > 1.28) continue;

      // Internal valley check: ignore crossbars tucked between two taller stems (H/U/M/W/N)
      // while keeping open bowls (d/b/h) where one side is open sky.
      if (y > valleyGuardPx) {
        let tallerLeft = false;
        let tallerRight = false;
        const reach = Math.ceil(fontSize * 0.42 * SCAN_SCALE);
        for (let k = px - 1; k >= Math.max(minPx, px - reach); k--) {
          if (colTop[k] !== -1 && colTop[k] < y - 2.6 * SCAN_SCALE) {
            tallerLeft = true;
            break;
          }
        }
        for (let k = px + 1; k <= Math.min(maxPx, px + reach); k++) {
          if (colTop[k] !== -1 && colTop[k] < y - 2.6 * SCAN_SCALE) {
            tallerRight = true;
            break;
          }
        }
        if (tallerLeft && tallerRight) continue;
      }

      eligible[px] = 1;
    }

    // Group contiguous eligible columns without crossing vertical cliffs
    const maxStepPx = Math.max(2.0, fontSize * 0.08) * SCAN_SCALE;
    const rawSegs = [];
    let seg = null;

    for (let px = minPx; px <= maxPx; px++) {
      if (!eligible[px]) {
        if (seg) {
          rawSegs.push(seg);
          seg = null;
        }
        continue;
      }
      const y = colTop[px];
      if (!seg) {
        seg = { startPx: px, endPx: px, ys: [y] };
      } else {
        const prevY = seg.ys[seg.ys.length - 1];
        if (Math.abs(y - prevY) > maxStepPx) {
          rawSegs.push(seg);
          seg = { startPx: px, endPx: px, ys: [y] };
        } else {
          seg.endPx = px;
          seg.ys.push(y);
        }
      }
    }
    if (seg) rawSegs.push(seg);

    // Bridge only tiny same-height micro-gaps (<= 2.2 CSS px) within this single glyph
    const maxBridgePx = Math.round(2.2 * SCAN_SCALE);
    const maxHeightDiffPx = 1.6 * SCAN_SCALE;
    const merged = [];

    for (let i = 0; i < rawSegs.length; i++) {
      const cur = rawSegs[i];
      if (!merged.length) {
        merged.push(cur);
        continue;
      }
      const prev = merged[merged.length - 1];
      const gap = cur.startPx - prev.endPx - 1;
      const yA = prev.ys[prev.ys.length - 1];
      const yB = cur.ys[0];
      if (gap >= 0 && gap <= maxBridgePx && Math.abs(yA - yB) <= maxHeightDiffPx) {
        for (let g = 1; g <= gap; g++) {
          const t = g / (gap + 1);
          prev.ys.push(yA + (yB - yA) * t);
        }
        for (let k = 0; k < cur.ys.length; k++) {
          prev.ys.push(cur.ys[k]);
        }
        prev.endPx = cur.endPx;
      } else {
        merged.push(cur);
      }
    }

    // Convert to element CSS coordinates and filter 1px anti-alias micro-spurs
    const minSegCssW = Math.max(1.75, fontSize * 0.062);
    const result = [];

    for (let i = 0; i < merged.length; i++) {
      const s = merged[i];
      const cssW = (s.endPx - s.startPx + 1) / SCAN_SCALE;
      if (cssW < minSegCssW) continue;

      const pts = [];
      for (let k = 0; k < s.ys.length; k++) {
        const px = s.startPx + k;
        const xCss = originX + (px / SCAN_SCALE - pad);
        const yCss = baselineY + (s.ys[k] / SCAN_SCALE - (pad + fAsc));
        pts.push({ x: xCss, y: yCss });
      }

      // Gentle 3-tap smoothing keeping endpoints anchored to the real glyph corners
      if (pts.length >= 3) {
        const smoothed = pts.map((p) => ({ x: p.x, y: p.y }));
        for (let k = 1; k < pts.length - 1; k++) {
          smoothed[k].y = pts[k - 1].y * 0.25 + pts[k].y * 0.5 + pts[k + 1].y * 0.25;
        }
        result.push(smoothed);
      } else {
        result.push(pts);
      }
    }

    return result;
  }

  function buildDrapedSnowPolygon(pts, capH, seed, scaleMul) {
    const x0 = pts[0].x;
    const x1 = pts[pts.length - 1].x;
    const segW = Math.max(1.5, x1 - x0);
    const overhang = clamp(capH * 0.042, 0.4, 1.05) * scaleMul;
    const xLeft = x0 - overhang;
    const xRight = x1 + overhang;
    const totalW = xRight - xLeft;

    const richness = 0.8 + 0.36 * hashFloat(seed, 0);
    const wFactor = clamp(segW / (capH * 0.5), 0.58, 1.04);
    const narrowFactor = clamp(segW / (capH * 0.36), 0.44, 1.0);

    // Gentle snow mound rising above topY(x) and overlapping downward onto the glyph stroke
    const baseRise = clamp(capH * 0.155, 1.7, 4.3) * richness * wFactor * scaleMul;
    const baseDrape =
      clamp(capH * 0.17, 2.0, 5.0) *
      (0.84 + 0.32 * hashFloat(seed, 1)) *
      Math.max(0.55, narrowFactor) *
      scaleMul;

    const waveFreq = 1.1 + hashFloat(seed, 4) * 1.5;
    const wavePhase = hashFloat(seed, 5) * Math.PI * 2;

    // 1 to 3 organic rounded scalloped drips hanging down along the lower lip
    const dripCount = segW < capH * 0.34 ? 1 : segW < capH * 0.78 ? 2 : 3;
    const dripScale = segW < capH * 0.3 ? narrowFactor * 0.58 : narrowFactor;
    const drips = [];
    for (let d = 0; d < dripCount; d++) {
      const center = clamp((d + 0.28 + 0.44 * hashFloat(seed, 10 + d)) / dripCount, 0.16, 0.84);
      const half = clamp((0.2 + 0.14 * hashFloat(seed, 20 + d)) / Math.sqrt(dripCount), 0.11, 0.36);
      const amp = clamp(capH * (0.095 + 0.115 * hashFloat(seed, 30 + d)), 1.2, 4.0) * dripScale * scaleMul;
      drips.push({ center, half, amp });
    }

    function sampleBaseY(x) {
      if (x <= x0) return pts[0].y;
      if (x >= x1) return pts[pts.length - 1].y;
      const u = ((x - x0) / segW) * (pts.length - 1);
      const idx = Math.floor(u);
      const frac = u - idx;
      const next = Math.min(pts.length - 1, idx + 1);
      return pts[idx].y + (pts[next].y - pts[idx].y) * frac;
    }

    const steps = clamp(Math.ceil(totalW * 2), 10, 84);
    const topCurve = [];
    const botCurve = [];
    let minY = Infinity;
    let maxY = -Infinity;

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = xLeft + totalW * t;
      const by = sampleBaseY(x);
      const sinT = Math.max(0, Math.sin(Math.PI * t));
      const topEnv = Math.pow(sinT, 0.48);
      const botEnv = Math.pow(sinT, 0.38);

      const mound = 0.85 + 0.15 * Math.sin(t * Math.PI * waveFreq + wavePhase);
      const yTop = by - baseRise * topEnv * mound;

      let drip = 0;
      for (let d = 0; d < drips.length; d++) {
        const lobe = drips[d];
        const dist = Math.abs(t - lobe.center) / lobe.half;
        if (dist < 1) {
          const bell = 0.5 * (1 + Math.cos(dist * Math.PI));
          drip += lobe.amp * bell * bell;
        }
      }
      const maxDrape = Math.min(capH * 0.35, segW * 0.92 + 1.5, 8.8) * scaleMul;
      const yBot = by + Math.min(maxDrape, (baseDrape + drip) * botEnv);

      topCurve.push({ x, y: yTop });
      botCurve.push({ x, y: yBot });
      if (yTop < minY) minY = yTop;
      if (yBot > maxY) maxY = yBot;
    }

    return { topCurve, botCurve, minY, maxY, xLeft, xRight, totalW };
  }

  function traceSnowPolygon(ctx, poly, ox, oy) {
    const { topCurve, botCurve } = poly;
    ctx.beginPath();
    ctx.moveTo(ox + topCurve[0].x, oy + topCurve[0].y);
    for (let i = 1; i < topCurve.length; i++) {
      ctx.lineTo(ox + topCurve[i].x, oy + topCurve[i].y);
    }
    for (let i = botCurve.length - 1; i >= 0; i--) {
      ctx.lineTo(ox + botCurve[i].x, oy + botCurve[i].y);
    }
    ctx.closePath();
  }

  function renderGlyphSnowForElement(el, options = {}) {
    if (!el || !el.isConnected) return 0;

    const cs = window.getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return 0;

    const fontSize = parseFloat(cs.fontSize) || 16;
    if (!options.allowSmall && fontSize < 18) {
      const existing = el.querySelector(':scope > .winter-glyph-snow-canvas');
      if (existing) existing.remove();
      return 0;
    }

    const fontStyle = cs.fontStyle || 'normal';
    const fontWeight = cs.fontWeight || '500';
    const fontFamily = cs.fontFamily || 'sans-serif';
    const textTransform = cs.textTransform || 'none';
    const fontStr = `${fontStyle} ${fontWeight} ${fontSize}px ${fontFamily}`;

    const collected = collectElementCharacters(el, textTransform);
    if (!collected || !collected.chars.length) return 0;

    const { elRect, chars } = collected;
    ensureScratchCanvases();

    // Measure font ascent/descent and cap height from the exact loaded webfont
    glyphScratchCtx.font = fontStr;
    glyphScratchCtx.textBaseline = 'alphabetic';
    glyphScratchCtx.textAlign = 'left';
    const refM = glyphScratchCtx.measureText('Hxp');
    const fAsc = refM.fontBoundingBoxAscent || fontSize * 0.78;
    const fDesc = refM.fontBoundingBoxDescent || fontSize * 0.22;
    const fTotal = fAsc + fDesc;
    const capM = glyphScratchCtx.measureText('H');
    const capH = capM.actualBoundingBoxAscent || fontSize * 0.72;

    // Group characters into visual lines; decorate the top sky-exposed line
    const lines = [];
    for (let i = 0; i < chars.length; i++) {
      const c = chars[i];
      let matched = null;
      for (let l = 0; l < lines.length; l++) {
        if (Math.abs(c.relTop - lines[l].top) < fontSize * 0.45) {
          matched = lines[l];
          break;
        }
      }
      if (!matched) {
        matched = { top: c.relTop, chars: [] };
        lines.push(matched);
      }
      matched.chars.push(c);
    }
    lines.sort((a, b) => a.top - b.top);
    const topLine = lines[0];
    if (!topLine || !topLine.chars.length) return 0;

    const elKey = el.id || (el.textContent || '').trim().slice(0, 32);
    const scaleMul = options.scaleMul || (options.isBrand ? 0.86 : 1);
    const polygons = [];
    const maskChars = [];

    for (let i = 0; i < topLine.chars.length; i++) {
      const c = topLine.chars[i];
      const baselineY = c.relTop + c.relHeight * (fAsc / fTotal);

      if (options.isBrand && c.charIndex === 0) {
        const mScan = scanSingleGlyph(c.ch, fontStr, fontSize, fAsc);
        if (mScan) {
          const mBounds = {
            left: c.relLeft + (mScan.minPx / SCAN_SCALE - mScan.pad),
            right: c.relLeft + (mScan.maxPx / SCAN_SCALE - mScan.pad),
            top: baselineY + (mScan.minPy / SCAN_SCALE - (mScan.pad + fAsc)),
            bottom: baselineY + (mScan.maxPy / SCAN_SCALE - (mScan.pad + fAsc)),
            height: mScan.glyphH
          };
          positionBrandHat(el, mBounds);
        }
        continue;
      }

      // On MOTY logo, keep 'O' clear next to the hat and drape snow on 'T' and 'Y'
      if (options.isBrand && c.charIndex === 1) continue;
      if (PUNCT_RE.test(c.ch)) continue;

      const scan = scanSingleGlyph(c.ch, fontStr, fontSize, fAsc);
      if (!scan) continue;

      maskChars.push({ ch: c.ch, x: c.relLeft, baselineY });

      const segments = extractGlyphTopSegments(scan, fontSize, c.relLeft, baselineY, fAsc);
      for (let s = 0; s < segments.length; s++) {
        const seed = hashString(`${elKey}:${c.charIndex}:${s}`);
        const poly = buildDrapedSnowPolygon(segments[s], capH, seed, scaleMul);
        polygons.push(poly);
      }
    }

    el.classList.add('has-winter-snow');
    let canvas = el.querySelector(':scope > .winter-glyph-snow-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'winter-glyph-snow-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      el.appendChild(canvas);
    }

    const cssW = Math.ceil(elRect.width + SNOW_PAD_X * 2);
    const cssH = Math.ceil(elRect.height + SNOW_PAD_TOP + SNOW_PAD_BOTTOM);
    const renderDpr = options.isBrand ? 4 : Math.min(3, Math.max(2, dpr));
    const pxW = Math.max(1, Math.ceil(cssW * renderDpr));
    const pxH = Math.max(1, Math.ceil(cssH * renderDpr));

    canvas.style.left = `${-SNOW_PAD_X}px`;
    canvas.style.top = `${-SNOW_PAD_TOP}px`;
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
    if (canvas.width !== pxW) canvas.width = pxW;
    if (canvas.height !== pxH) canvas.height = pxH;

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, pxW, pxH);

    if (!polygons.length) {
      ctx.restore();
      return 0;
    }

    // 1. Build exact glyph alpha mask so the contact shadow lands strictly ON the letter strokes
    if (glyphMaskCanvas.width < pxW || glyphMaskCanvas.height < pxH) {
      glyphMaskCanvas.width = Math.max(glyphMaskCanvas.width, pxW);
      glyphMaskCanvas.height = Math.max(glyphMaskCanvas.height, pxH);
    }
    if (glyphShadowCanvas.width < pxW || glyphShadowCanvas.height < pxH) {
      glyphShadowCanvas.width = Math.max(glyphShadowCanvas.width, pxW);
      glyphShadowCanvas.height = Math.max(glyphShadowCanvas.height, pxH);
    }

    const mCtx = glyphMaskCtx;
    mCtx.save();
    mCtx.setTransform(1, 0, 0, 1, 0, 0);
    mCtx.clearRect(0, 0, pxW, pxH);
    mCtx.setTransform(renderDpr, 0, 0, renderDpr, 0, 0);
    mCtx.font = fontStr;
    mCtx.textBaseline = 'alphabetic';
    mCtx.textAlign = 'left';
    mCtx.fillStyle = '#FFFFFF';
    for (let i = 0; i < maskChars.length; i++) {
      const mc = maskChars[i];
      mCtx.fillText(mc.ch, SNOW_PAD_X + mc.x, SNOW_PAD_TOP + mc.baselineY);
    }
    mCtx.restore();

    // 2. Render soft contact shadow (1.2-2.2px below overhanging snow), masked to glyph ink
    const sCtx = glyphShadowCtx;
    const shadowDy = clamp(capH * 0.068, 1.0, 2.1);
    const shadowBlur = clamp(capH * 0.08, 1.1, 2.3) * renderDpr;
    sCtx.save();
    sCtx.setTransform(1, 0, 0, 1, 0, 0);
    sCtx.clearRect(0, 0, pxW, pxH);
    sCtx.setTransform(renderDpr, 0, 0, renderDpr, 0, 0);
    sCtx.fillStyle = 'rgba(10, 10, 11, 0.42)';
    sCtx.shadowColor = 'rgba(10, 10, 11, 0.36)';
    sCtx.shadowBlur = shadowBlur;
    sCtx.shadowOffsetX = 0;
    sCtx.shadowOffsetY = shadowDy * renderDpr;
    for (let i = 0; i < polygons.length; i++) {
      traceSnowPolygon(sCtx, polygons[i], SNOW_PAD_X, SNOW_PAD_TOP);
      sCtx.fill();
    }
    sCtx.shadowColor = 'transparent';
    sCtx.shadowBlur = 0;
    sCtx.setTransform(1, 0, 0, 1, 0, 0);
    sCtx.globalCompositeOperation = 'destination-in';
    sCtx.drawImage(glyphMaskCanvas, 0, 0, pxW, pxH, 0, 0, pxW, pxH);
    sCtx.restore();

    // Composite masked contact shadow onto visible snow canvas
    ctx.drawImage(glyphShadowCanvas, 0, 0, pxW, pxH, 0, 0, pxW, pxH);

    // 3. Draw volumetric fresh snow pillows with top specular sheen
    ctx.setTransform(renderDpr, 0, 0, renderDpr, 0, 0);
    for (let i = 0; i < polygons.length; i++) {
      const poly = polygons[i];
      const yTopG = SNOW_PAD_TOP + poly.minY;
      const yBotG = SNOW_PAD_TOP + Math.max(poly.minY + 1, poly.maxY);

      const grad = ctx.createLinearGradient(0, yTopG, 0, yBotG);
      grad.addColorStop(0, '#F8F7F3');
      grad.addColorStop(0.5, '#EFF1F4');
      grad.addColorStop(0.84, '#DCE2EC');
      grad.addColorStop(1, '#CED6E2');

      traceSnowPolygon(ctx, poly, SNOW_PAD_X, SNOW_PAD_TOP);
      ctx.fillStyle = grad;
      ctx.fill();

      // Delicate sunlit crest sheen along upper curve
      const tc = poly.topCurve;
      if (tc.length >= 6 && poly.totalW >= 4) {
        const iStart = Math.max(1, Math.floor(tc.length * 0.16));
        const iEnd = Math.min(tc.length - 2, Math.ceil(tc.length * 0.84));
        if (iEnd > iStart) {
          ctx.beginPath();
          ctx.moveTo(SNOW_PAD_X + tc[iStart].x, SNOW_PAD_TOP + tc[iStart].y + 0.75);
          for (let k = iStart + 1; k <= iEnd; k++) {
            ctx.lineTo(SNOW_PAD_X + tc[k].x, SNOW_PAD_TOP + tc[k].y + 0.75);
          }
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)';
          ctx.lineWidth = clamp(capH * 0.04, 0.65, 1.15);
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }
    }

    ctx.restore();
    return polygons.length;
  }

  function getGlyphSnowTargets() {
    const targets = [];
    const brand = document.getElementById('brand-home');
    if (brand) targets.push({ el: brand, options: { isBrand: true, allowSmall: true } });

    const worksHeading = document.getElementById('works-heading');
    if (worksHeading) targets.push({ el: worksHeading, options: {} });

    const craftHeading = document.getElementById('craft-heading');
    if (craftHeading) targets.push({ el: craftHeading, options: {} });

    const contactHeading = document.getElementById('contact-heading');
    if (contactHeading) targets.push({ el: contactHeading, options: {} });

    const workTitles = document.querySelectorAll('#works-grid .work-title');
    workTitles.forEach((el) => targets.push({ el, options: {} }));

    const socialGrid = document.getElementById('social-grid');
    if (socialGrid && !socialGrid.hidden) {
      socialGrid.querySelectorAll('.social-title').forEach((el) => {
        targets.push({ el, options: { allowSmall: true, scaleMul: 0.84 } });
      });
    }

    return targets;
  }

  function renderAllGlyphSnow() {
    const targets = getGlyphSnowTargets();
    let renderedTargets = 0;
    let totalSegments = 0;

    for (let i = 0; i < targets.length; i++) {
      const { el, options } = targets[i];
      // While Case Study is open, .home-stage is scaled to 0.955; keep brand updated and defer home targets
      if (caseOpen && !options.isBrand) {
        pendingSnowRefreshAfterCase = true;
        continue;
      }
      const segCount = renderGlyphSnowForElement(el, options);
      if (segCount > 0) {
        renderedTargets++;
        totalSegments += segCount;
      }
    }

    lastGlyphSnowStats.targets = renderedTargets;
    lastGlyphSnowStats.segments = totalSegments;
  }

  function scheduleGlyphSnowRender(delayMs = 0) {
    if (glyphSnowTimer !== null) {
      window.clearTimeout(glyphSnowTimer);
      glyphSnowTimer = null;
    }
    if (delayMs <= 0) {
      glyphSnowTimer = window.setTimeout(() => {
        glyphSnowTimer = null;
        window.requestAnimationFrame(renderAllGlyphSnow);
      }, 0);
    } else {
      glyphSnowTimer = window.setTimeout(() => {
        glyphSnowTimer = null;
        window.requestAnimationFrame(renderAllGlyphSnow);
      }, delayMs);
    }
  }

  function mountSnowTypography() {
    mountWinterSvgDefs();
    mountBrandHat();

    // Wait for webfont metrics so offscreen pixel scan aligns 1:1 with rendered DOM glyphs
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        scheduleGlyphSnowRender(0);
      });
    } else {
      scheduleGlyphSnowRender(60);
    }

    // Re-render whenever layout boxes of headings or grid change
    if (typeof ResizeObserver !== 'undefined') {
      glyphSnowResizeObserver = new ResizeObserver(() => {
        scheduleGlyphSnowRender(60);
      });
      const observeIds = ['brand-home', 'works-heading', 'craft-heading', 'contact-heading', 'works-grid'];
      observeIds.forEach((id) => {
        const node = document.getElementById(id);
        if (node) glyphSnowResizeObserver.observe(node);
      });
    }

    // Re-decorate whenever Projects grid filters re-render or Social tab toggles
    const worksGrid = document.getElementById('works-grid');
    if (worksGrid) {
      const worksObserver = new MutationObserver(() => {
        scheduleGlyphSnowRender(30);
      });
      worksObserver.observe(worksGrid, { childList: true });
    }

    const socialGrid = document.getElementById('social-grid');
    if (socialGrid) {
      const socialObserver = new MutationObserver(() => {
        scheduleGlyphSnowRender(30);
      });
      socialObserver.observe(socialGrid, { childList: true, attributes: true, attributeFilter: ['hidden'] });
    }
  }

  function mount() {
    document.documentElement.classList.add('winter-edition');
    document.body.classList.add('winter-edition');
    initSprites();
    mountSnowTypography();

    snowCanvas = document.createElement('canvas');
    snowCanvas.id = 'winter-snow-canvas';
    snowCanvas.className = 'winter-snow-canvas';
    snowCanvas.setAttribute('aria-hidden', 'true');

    garlandCanvas = document.createElement('canvas');
    garlandCanvas.id = 'winter-garland-canvas';
    garlandCanvas.className = 'winter-garland-canvas';
    garlandCanvas.setAttribute('aria-hidden', 'true');

    document.body.appendChild(snowCanvas);
    document.body.appendChild(garlandCanvas);

    snowCtx = snowCanvas.getContext('2d');
    garlandCtx = garlandCanvas.getContext('2d');

    resizeCanvases();

    // Keep garland pinned directly beneath .site-header on responsive changes
    const header = document.getElementById('site-header');
    if (header && typeof ResizeObserver !== 'undefined') {
      const headerObserver = new ResizeObserver(() => {
        measureHeader();
      });
      headerObserver.observe(header);
    }

    window.addEventListener('resize', resizeCanvases, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('blur', onPointerLeave, { passive: true });
    document.addEventListener('visibilitychange', syncVisibilityState);

    // Observe Case Study and Shot Inspector open/close classes cleanly
    const classObserver = new MutationObserver(syncVisibilityState);
    classObserver.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    const caseEl = document.getElementById('case-overlay');
    const lightboxEl = document.getElementById('lightbox');
    if (caseEl) classObserver.observe(caseEl, { attributes: true, attributeFilter: ['class'] });
    if (lightboxEl) classObserver.observe(lightboxEl, { attributes: true, attributeFilter: ['class'] });

    const onReducedMotionChange = (ev) => {
      reducedMotion = ev.matches;
      syncVisibilityState();
    };
    if (typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', onReducedMotionChange);
    }

    syncVisibilityState();

    window.__motyWinter = {
      isRunning: () => running,
      isHidden: () => lightboxHidden,
      isCaseOpen: () => caseOpen,
      refreshSnow: () => renderAllGlyphSnow(),
      getStats: () => ({
        viewportW,
        viewportH,
        headerHeight,
        garlandHeight,
        spans: spans.length,
        bulbs: bulbs.length,
        flakes: flakes.length,
        reducedMotion,
        running,
        lightboxHidden,
        caseOpen,
        brandHat: Boolean(document.querySelector('.winter-brand-hat')),
        brandHatMetrics: lastGlyphSnowStats.brandHat,
        glyphSnowCanvases: document.querySelectorAll('.winter-glyph-snow-canvas').length,
        glyphSnowTargets: lastGlyphSnowStats.targets,
        glyphSnowSegments: lastGlyphSnowStats.segments
      })
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();
