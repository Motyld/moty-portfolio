// Art-directed 16:9 cinema still generator + real asset resolver for MOTY Portfolio
// Renders bespoke 1600x900 frames for projects without static files in assets/

const W = 1600;
const H = 900;

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function addFinePaperGrain(ctx, seed, darkAlpha = 0.055, lightAlpha = 0.04) {
  const rng = seededRand(seed);
  ctx.save();
  for (let i = 0; i < 6500; i++) {
    const x = rng() * W;
    const y = rng() * H;
    const size = 1 + rng() * 1.8;
    if (rng() > 0.45) {
      ctx.fillStyle = `rgba(24, 21, 18, ${rng() * darkAlpha})`;
    } else {
      ctx.fillStyle = `rgba(255, 248, 236, ${rng() * lightAlpha})`;
    }
    ctx.fillRect(x, y, size, size);
  }
  ctx.restore();
}

function addCinemaVignette(ctx, strength = 0.34) {
  const vig = ctx.createRadialGradient(W * 0.5, H * 0.48, H * 0.32, W * 0.5, H * 0.5, W * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(0.72, `rgba(10,8,6,${strength * 0.3})`);
  vig.addColorStop(1, `rgba(8,6,5,${strength})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}

function drawAnamorphicFlare(ctx, cx, cy, width, height, coreColor, edgeColor) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const g = ctx.createLinearGradient(cx - width * 0.5, cy, cx + width * 0.5, cy);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.28, edgeColor);
  g.addColorStop(0.5, coreColor);
  g.addColorStop(0.72, edgeColor);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(cx - width * 0.5, cy - height * 0.5, width, height);
  ctx.restore();
}

function drawCharcoalStroke(ctx, x1, y1, x2, y2, width, alpha, seed) {
  const rng = seededRand(seed);
  ctx.save();
  for (let i = 0; i < 16; i++) {
    const ox = (rng() - 0.5) * width * 0.45;
    const oy = (rng() - 0.5) * width * 0.45;
    ctx.strokeStyle = `rgba(20, 19, 17, ${alpha * (0.28 + rng() * 0.65)})`;
    ctx.lineWidth = Math.max(1.2, width * (0.12 + rng() * 0.38));
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1 + ox, y1 + oy);
    const mx = (x1 + x2) * 0.5 + (rng() - 0.5) * 42;
    const my = (y1 + y2) * 0.5 + (rng() - 0.5) * 32;
    ctx.quadraticCurveTo(mx, my, x2 + ox * 0.8, y2 + oy * 0.8);
    ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// PROJECT 02: ASH & YELLOW (Charcoal on warm paper + vivid yellow sakuga)
// ============================================================================
function renderAshYellow(ctx, variant) {
  // Warm textured rag paper base
  const paper = ctx.createLinearGradient(0, 0, W, H);
  paper.addColorStop(0, '#eee7da');
  paper.addColorStop(0.55, '#e2d9c8');
  paper.addColorStop(1, '#cfc4b0');
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, W, H);

  if (variant === 0) {
    // Dramatic diagonal charcoal brush sweep across mid-lower composition
    const rng = seededRand(101);
    for (let i = 0; i < 24; i++) {
      const y = H * (0.34 + rng() * 0.42);
      const len = 340 + rng() * 760;
      const x = -60 + rng() * (W * 0.58);
      drawCharcoalStroke(ctx, x, y, x + len, y - 40 + (rng() - 0.5) * 90, 22 + rng() * 48, 0.28, 1000 + i);
    }

    // Heavy ink silhouette cliff / horizon on lower half
    ctx.fillStyle = '#161513';
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H * 0.68);
    ctx.bezierCurveTo(W * 0.24, H * 0.58, W * 0.44, H * 0.74, W * 0.68, H * 0.62);
    ctx.bezierCurveTo(W * 0.84, H * 0.54, W * 0.94, H * 0.64, W, H * 0.58);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Sweeping cadmium yellow sakuga ribbon & light slash
    ctx.save();
    ctx.fillStyle = '#f3be22';
    ctx.beginPath();
    ctx.moveTo(W * 0.08, H * 0.84);
    ctx.bezierCurveTo(W * 0.34, H * 0.50, W * 0.56, H * 0.38, W * 0.94, H * 0.20);
    ctx.lineTo(W * 0.96, H * 0.29);
    ctx.bezierCurveTo(W * 0.58, H * 0.48, W * 0.38, H * 0.58, W * 0.14, H * 0.89);
    ctx.closePath();
    ctx.fill();

    // Warm yellow atmospheric glow around the ribbon
    const yGlow = ctx.createRadialGradient(W * 0.58, H * 0.44, 20, W * 0.58, H * 0.44, 420);
    yGlow.addColorStop(0, 'rgba(248, 206, 62, 0.44)');
    yGlow.addColorStop(1, 'rgba(248, 206, 62, 0)');
    ctx.fillStyle = yGlow;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // Drifting charcoal ash embers
    for (let i = 0; i < 95; i++) {
      const x = rng() * W;
      const y = rng() * H;
      const r = 1.5 + rng() * 6.5;
      ctx.fillStyle = rng() > 0.22 ? `rgba(22,20,18,${0.35 + rng() * 0.55})` : `rgba(243,190,34,${0.6 + rng() * 0.4})`;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rng() * Math.PI);
      ctx.fillRect(-r, -r * 0.45, r * 2, r * 0.9);
      ctx.restore();
    }

    // Minimalist editorial title mark on clean upper-left rag paper
    ctx.save();
    ctx.fillStyle = '#141311';
    ctx.font = '600 84px "DM Sans", sans-serif';
    ctx.letterSpacing = '-2px';
    ctx.fillText('ASH &', 96, 168);
    ctx.fillStyle = '#d49a0c';
    ctx.fillText('YELLOW', 96, 250);
    ctx.restore();

    ctx.save();
    ctx.fillStyle = 'rgba(242, 236, 224, 0.78)';
    ctx.font = '500 18px "DM Sans", sans-serif';
    ctx.letterSpacing = '2px';
    ctx.fillText('HIGGSFIELD RUN:TIME SAKUGA', 96, H - 64);
    ctx.restore();

    addFinePaperGrain(ctx, 1011, 0.08, 0.05);
    addCinemaVignette(ctx, 0.26);
  } else if (variant === 1) {
    // Frame 1: Sakuga motion impact frame (radial charcoal speed lines + blazing yellow core)
    const cx = W * 0.62;
    const cy = H * 0.46;
    const rng = seededRand(102);

    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2 + (rng() - 0.5) * 0.06;
      const r0 = 130 + rng() * 140;
      const r1 = 880 + rng() * 340;
      drawCharcoalStroke(
        ctx,
        cx + Math.cos(a) * r0,
        cy + Math.sin(a) * r0,
        cx + Math.cos(a) * r1,
        cy + Math.sin(a) * r1,
        8 + rng() * 24,
        0.38,
        1200 + i
      );
    }

    // Bold yellow impact circle & diagonal flash
    ctx.fillStyle = '#f5c224';
    ctx.beginPath();
    ctx.arc(cx, cy, 168, 0, Math.PI * 2);
    ctx.fill();

    // Dramatic charcoal smear crossing the impact disc
    drawCharcoalStroke(ctx, cx - 340, cy + 160, cx + 310, cy - 180, 64, 0.85, 1301);
    drawCharcoalStroke(ctx, cx - 220, cy + 40, cx + 280, cy - 20, 32, 0.72, 1302);

    addFinePaperGrain(ctx, 1022, 0.09, 0.04);
    addCinemaVignette(ctx, 0.3);
  } else if (variant === 2) {
    // Frame 2: Quiet sunlit yellow window shaft across heavy charcoal room
    ctx.fillStyle = '#1b1917';
    ctx.fillRect(0, 0, W, H);

    // Tall bright cadmium yellow light shaft falling diagonally
    const shaft = ctx.createLinearGradient(W * 0.35, 0, W * 0.68, H);
    shaft.addColorStop(0, '#fae06b');
    shaft.addColorStop(0.55, '#f0b81e');
    shaft.addColorStop(1, 'rgba(240, 184, 30, 0.14)');
    ctx.fillStyle = shaft;
    ctx.beginPath();
    ctx.moveTo(W * 0.28, 0);
    ctx.lineTo(W * 0.52, 0);
    ctx.lineTo(W * 0.84, H);
    ctx.lineTo(W * 0.44, H);
    ctx.closePath();
    ctx.fill();

    // Window muntin shadow lines
    ctx.fillStyle = 'rgba(22, 20, 18, 0.78)';
    ctx.fillRect(W * 0.48, 0, 26, H);
    ctx.fillRect(0, H * 0.44, W, 22);

    // Textured paper dust & floating soot inside the beam
    const rng = seededRand(103);
    for (let i = 0; i < 140; i++) {
      const x = W * (0.26 + rng() * 0.56);
      const y = rng() * H;
      const r = 1 + rng() * 4.2;
      ctx.fillStyle = rng() > 0.5 ? `rgba(20,18,16,${0.4 + rng() * 0.5})` : `rgba(255,244,196,${0.45 + rng() * 0.45})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    addFinePaperGrain(ctx, 1033, 0.07, 0.06);
    addCinemaVignette(ctx, 0.42);
  } else {
    // Frame 3: Wide cinema dusk horizon in raw charcoal ink with solitary yellow moon glow
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.72);
    sky.addColorStop(0, '#cfc5b4');
    sky.addColorStop(0.68, '#e8dfd0');
    sky.addColorStop(1, '#f4d059');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H * 0.72);

    // Heavy ink cloud wash at top
    for (let i = 0; i < 18; i++) {
      drawCharcoalStroke(ctx, -60 + i * 110, 40 + (i % 3) * 55, 220 + i * 110, 110 + (i % 4) * 45, 76, 0.34, 1400 + i);
    }

    // Vivid yellow sun/beacon near horizon
    const sun = ctx.createRadialGradient(W * 0.72, H * 0.62, 18, W * 0.72, H * 0.62, 290);
    sun.addColorStop(0, '#ffdf5e');
    sun.addColorStop(0.4, 'rgba(244, 190, 34, 0.65)');
    sun.addColorStop(1, 'rgba(244, 190, 34, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, W, H);

    // Charcoal ridge silhouette
    ctx.fillStyle = '#171614';
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H * 0.68);
    ctx.lineTo(W * 0.22, H * 0.56);
    ctx.lineTo(W * 0.46, H * 0.66);
    ctx.lineTo(W * 0.64, H * 0.60);
    ctx.lineTo(W * 0.85, H * 0.68);
    ctx.lineTo(W, H * 0.62);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Glowing yellow reflection path in lower foreground
    ctx.fillStyle = '#f3be22';
    ctx.beginPath();
    ctx.moveTo(W * 0.70, H * 0.68);
    ctx.lineTo(W * 0.74, H * 0.68);
    ctx.lineTo(W * 0.82, H);
    ctx.lineTo(W * 0.62, H);
    ctx.closePath();
    ctx.fill();

    addFinePaperGrain(ctx, 1044, 0.08, 0.05);
    addCinemaVignette(ctx, 0.32);
  }
}

// ============================================================================
// PROJECT 03: MUSE VIDEO 2 ACTING STUDY (Parts 1-4, 35mm cinema light)
// ============================================================================
function drawCinemaSlateOverlay(ctx, partText, sceneText) {
  ctx.save();
  // Subtle viewfinder corner ticks (delicate optical camera reticle)
  ctx.strokeStyle = 'rgba(255, 246, 232, 0.34)';
  ctx.lineWidth = 1.5;
  const m = 54;
  const t = 22;
  const corners = [
    [m, m, 1, 1],
    [W - m, m, -1, 1],
    [m, H - m, 1, -1],
    [W - m, H - m, -1, -1]
  ];
  for (const [x, y, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(x, y + dy * t);
    ctx.lineTo(x, y);
    ctx.lineTo(x + dx * t, y);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(255, 246, 232, 0.76)';
  ctx.font = '500 17px "DM Sans", sans-serif';
  ctx.fillText(partText, 76, 86);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255, 246, 232, 0.56)';
  ctx.fillText(sceneText, W - 76, 86);
  ctx.restore();
}

function renderMuseActing(ctx, variant) {
  if (variant === 0) {
    // Part 01: Casting Room (warm tungsten spotlight on bare studio wall)
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#141312');
    bg.addColorStop(0.5, '#26221e');
    bg.addColorStop(1, '#100f0e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Tungsten key light cone hitting textured casting wall
    const spot = ctx.createRadialGradient(W * 0.52, H * 0.42, 24, W * 0.52, H * 0.44, 520);
    spot.addColorStop(0, 'rgba(255, 224, 174, 0.72)');
    spot.addColorStop(0.45, 'rgba(196, 146, 94, 0.28)');
    spot.addColorStop(1, 'rgba(20, 18, 16, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, W, H);

    // Subtle concrete wall vertical seams
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    ctx.fillRect(W * 0.34, 0, 2, H * 0.76);
    ctx.fillRect(W * 0.68, 0, 2, H * 0.76);

    // Studio floor line
    const floor = ctx.createLinearGradient(0, H * 0.76, 0, H);
    floor.addColorStop(0, '#1c1916');
    floor.addColorStop(1, '#0b0a09');
    ctx.fillStyle = floor;
    ctx.fillRect(0, H * 0.76, W, H * 0.24);

    // Minimalist audition chair & dramatic shadow cast on wall
    ctx.fillStyle = 'rgba(12, 10, 9, 0.74)';
    ctx.beginPath();
    ctx.roundRect(W * 0.45, H * 0.48, 132, 168, 6);
    ctx.fill();
    ctx.fillRect(W * 0.46, H * 0.64, 12, 148);
    ctx.fillRect(W * 0.525, H * 0.64, 12, 148);

    // Cast wall shadow
    ctx.fillStyle = 'rgba(8, 7, 6, 0.34)';
    ctx.beginPath();
    ctx.moveTo(W * 0.54, H * 0.48);
    ctx.lineTo(W * 0.69, H * 0.54);
    ctx.lineTo(W * 0.72, H * 0.76);
    ctx.lineTo(W * 0.54, H * 0.76);
    ctx.closePath();
    ctx.fill();

    // Clean editorial title at lower left
    ctx.fillStyle = '#f4efe6';
    ctx.font = '500 58px "DM Sans", sans-serif';
    ctx.fillText('MUSE VIDEO 2', 76, H - 118);
    ctx.fillStyle = 'rgba(244, 239, 230, 0.68)';
    ctx.font = '400 22px "DM Sans", sans-serif';
    ctx.fillText('Acting Study, Parts 1-4', 76, H - 78);

    drawCinemaSlateOverlay(ctx, 'PART 01 / CASTING', '35MM TUNGSTEN 50MM');
    addFinePaperGrain(ctx, 2011, 0.06, 0.05);
    addCinemaVignette(ctx, 0.44);
  } else if (variant === 1) {
    // Part 02: Rainy Night Car Interior (sodium streetlamps + wet windshield streaks)
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0c1017');
    bg.addColorStop(0.56, '#1f232c');
    bg.addColorStop(1, '#090a0d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Out-of-focus bokeh streetlights outside windshield
    const rng = seededRand(202);
    const colors = [
      'rgba(255, 188, 92, 0.68)',
      'rgba(242, 108, 56, 0.54)',
      'rgba(128, 186, 224, 0.36)',
      'rgba(255, 232, 186, 0.58)'
    ];
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 42; i++) {
      const x = rng() * W;
      const y = H * (0.12 + rng() * 0.56);
      const r = 18 + rng() * 78;
      const col = colors[Math.floor(rng() * colors.length)];
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Car interior A-pillar & dashboard silhouette
    ctx.fillStyle = '#090a0c';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W * 0.22, 0);
    ctx.lineTo(W * 0.12, H * 0.72);
    ctx.lineTo(W, H * 0.74);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Warm dashboard instrument reflection
    drawAnamorphicFlare(ctx, W * 0.56, H * 0.62, W * 0.85, 22, 'rgba(255, 186, 98, 0.7)', 'rgba(220, 104, 48, 0.18)');

    // Rain droplets on glass
    ctx.strokeStyle = 'rgba(255, 240, 218, 0.22)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 120; i++) {
      const x = rng() * W;
      const y = rng() * H * 0.74;
      const len = 16 + rng() * 68;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - len * 0.12, y + len);
      ctx.stroke();
    }

    drawCinemaSlateOverlay(ctx, 'PART 02 / CAR INTERIOR', 'NIGHT RAIN ANAMORPHIC');
    addFinePaperGrain(ctx, 2022, 0.06, 0.05);
    addCinemaVignette(ctx, 0.48);
  } else if (variant === 2) {
    // Part 03: Fire Set + Fourth-Wall Break "CUT!"
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#0d0e11');
    bg.addColorStop(0.42, '#2a160e');
    bg.addColorStop(0.84, '#b84218');
    bg.addColorStop(1, '#f49b38');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Cold overhead studio rigging truss breaking the illusion of the fire set
    ctx.fillStyle = '#090a0c';
    ctx.fillRect(0, 0, W, 138);
    ctx.strokeStyle = 'rgba(130, 148, 174, 0.26)';
    ctx.lineWidth = 3;
    for (let x = 0; x < W; x += 120) {
      ctx.beginPath();
      ctx.moveTo(x, 18);
      ctx.lineTo(x + 60, 128);
      ctx.lineTo(x + 120, 18);
      ctx.stroke();
    }

    // Blazing fire glow blooming from lower center
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const fire = ctx.createRadialGradient(W * 0.5, H * 0.88, 30, W * 0.5, H * 0.72, 680);
    fire.addColorStop(0, 'rgba(255, 240, 186, 0.96)');
    fire.addColorStop(0.38, 'rgba(245, 114, 34, 0.68)');
    fire.addColorStop(0.72, 'rgba(156, 36, 14, 0.26)');
    fire.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = fire;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // Rising embers
    const rng = seededRand(203);
    for (let i = 0; i < 85; i++) {
      const x = rng() * W;
      const y = H * (0.22 + rng() * 0.78);
      const r = 1.5 + rng() * 4.5;
      ctx.fillStyle = `rgba(255, ${180 + Math.floor(rng() * 70)}, 90, ${0.45 + rng() * 0.55})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Sharp director callout "CUT!" centered cleanly
    ctx.save();
    ctx.fillStyle = '#fff8ee';
    ctx.font = '600 118px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CUT!', W * 0.5, H * 0.54);
    ctx.font = '400 20px "DM Sans", sans-serif';
    ctx.fillStyle = 'rgba(255, 242, 224, 0.78)';
    ctx.fillText('FOURTH-WALL BREAK ON SET', W * 0.5, H * 0.60);
    ctx.restore();

    drawAnamorphicFlare(ctx, W * 0.5, H * 0.76, W, 28, 'rgba(255, 224, 158, 0.72)', 'rgba(242, 108, 38, 0.22)');
    drawCinemaSlateOverlay(ctx, 'PART 03 / FIRE SET', 'FOURTH-WALL BREAK');
    addFinePaperGrain(ctx, 2033, 0.06, 0.05);
    addCinemaVignette(ctx, 0.4);
  } else {
    // Part 04: Late-Night Restaurant (Obsession mood: candlelit crimson/amber shadows)
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.54, 40, W * 0.5, H * 0.5, W * 0.75);
    bg.addColorStop(0, '#5a231c');
    bg.addColorStop(0.42, '#241112');
    bg.addColorStop(1, '#0b0809');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Warm tabletop plane
    const table = ctx.createLinearGradient(0, H * 0.64, 0, H);
    table.addColorStop(0, '#2c1714');
    table.addColorStop(0.4, '#180d0c');
    table.addColorStop(1, '#090606');
    ctx.fillStyle = table;
    ctx.fillRect(0, H * 0.64, W, H * 0.36);

    // Central candle flame & halation halo
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const candle = ctx.createRadialGradient(W * 0.5, H * 0.52, 6, W * 0.5, H * 0.52, 340);
    candle.addColorStop(0, 'rgba(255, 246, 212, 0.96)');
    candle.addColorStop(0.22, 'rgba(255, 176, 84, 0.54)');
    candle.addColorStop(0.6, 'rgba(182, 54, 34, 0.18)');
    candle.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = candle;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // Candle stem & wine glass silhouettes
    ctx.fillStyle = '#0e0909';
    ctx.fillRect(W * 0.5 - 6, H * 0.54, 12, H * 0.16);
    ctx.beginPath();
    ctx.ellipse(W * 0.5, H * 0.70, 32, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft glass highlight on left and right
    ctx.strokeStyle = 'rgba(255, 214, 156, 0.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(W * 0.36, H * 0.58, 28, 44, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(W * 0.64, H * 0.58, 28, 44, 0, 0, Math.PI * 2);
    ctx.stroke();

    drawAnamorphicFlare(ctx, W * 0.5, H * 0.52, W * 0.76, 18, 'rgba(255, 224, 168, 0.68)', 'rgba(202, 76, 42, 0.18)');
    drawCinemaSlateOverlay(ctx, 'PART 04 / RESTAURANT', 'CANDLELIGHT STUDY');
    addFinePaperGrain(ctx, 2044, 0.06, 0.05);
    addCinemaVignette(ctx, 0.46);
  }
}

// ============================================================================
// PROJECT 04: BLENDER MOTORCYCLE (Dark studio 3D lookdev & rim lighting)
// ============================================================================
function renderBlenderMoto(ctx, variant) {
  // Deep obsidian cyclorama studio
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#09090b');
  bg.addColorStop(0.62, '#141518');
  bg.addColorStop(0.68, '#1a1b1f');
  bg.addColorStop(1, '#070709');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  if (variant === 0) {
    // Cover: Dramatic overhead softbox strip + sculpted motorcycle studio silhouette
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const softbox = ctx.createLinearGradient(W * 0.22, 0, W * 0.78, 0);
    softbox.addColorStop(0, 'rgba(255,255,255,0)');
    softbox.addColorStop(0.2, 'rgba(226, 232, 240, 0.22)');
    softbox.addColorStop(0.5, 'rgba(255, 250, 242, 0.52)');
    softbox.addColorStop(0.8, 'rgba(226, 232, 240, 0.22)');
    softbox.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = softbox;
    ctx.fillRect(W * 0.2, H * 0.12, W * 0.6, 14);

    // Overhead volumetric cone
    const cone = ctx.createRadialGradient(W * 0.5, H * 0.18, 20, W * 0.5, H * 0.52, 620);
    cone.addColorStop(0, 'rgba(232, 238, 248, 0.24)');
    cone.addColorStop(0.5, 'rgba(180, 190, 208, 0.08)');
    cone.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cone;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // Glossy studio floor reflection
    const floorRefl = ctx.createRadialGradient(W * 0.5, H * 0.76, 30, W * 0.5, H * 0.76, 560);
    floorRefl.addColorStop(0, 'rgba(238, 230, 218, 0.18)');
    floorRefl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = floorRefl;
    ctx.fillRect(0, H * 0.66, W, H * 0.34);

    // Sculpted futuristic sport-cafe motorcycle silhouette (clean geometric 3D mass)
    const wheelY = H * 0.66;
    const rearX = W * 0.33;
    const frontX = W * 0.67;
    const wheelR = 128;

    // Wheels with subtle metallic rim specular
    for (const wx of [rearX, frontX]) {
      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(wx, wheelY, wheelR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(220, 226, 238, 0.32)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(wx, wheelY, wheelR - 30, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();

      ctx.fillStyle = '#181a1f';
      ctx.beginPath();
      ctx.arc(wx, wheelY, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    // Chassis & sculpted fuel tank body
    const tankGrad = ctx.createLinearGradient(W * 0.34, H * 0.34, W * 0.62, H * 0.64);
    tankGrad.addColorStop(0, '#eef2f7');
    tankGrad.addColorStop(0.18, '#5a606c');
    tankGrad.addColorStop(0.48, '#17191e');
    tankGrad.addColorStop(1, '#090a0d');
    ctx.fillStyle = tankGrad;
    ctx.beginPath();
    ctx.moveTo(W * 0.27, H * 0.49);
    ctx.quadraticCurveTo(W * 0.38, H * 0.45, W * 0.47, H * 0.39);
    ctx.quadraticCurveTo(W * 0.56, H * 0.34, W * 0.63, H * 0.44);
    ctx.lineTo(W * 0.58, H * 0.62);
    ctx.lineTo(W * 0.37, H * 0.63);
    ctx.closePath();
    ctx.fill();

    // Front inverted fork with brushed titanium highlight
    const forkGrad = ctx.createLinearGradient(W * 0.60, H * 0.39, W * 0.68, wheelY);
    forkGrad.addColorStop(0, '#d8c196');
    forkGrad.addColorStop(0.5, '#7a684a');
    forkGrad.addColorStop(1, '#c8b48e');
    ctx.strokeStyle = forkGrad;
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(W * 0.60, H * 0.40);
    ctx.lineTo(frontX, wheelY);
    ctx.stroke();

    // Crisp LED headlight DRL blade & studio flare
    drawAnamorphicFlare(ctx, W * 0.65, H * 0.45, 520, 26, 'rgba(255, 248, 232, 0.94)', 'rgba(226, 184, 108, 0.28)');

    // Crisp top-edge rim highlight on tank
    ctx.strokeStyle = 'rgba(255, 250, 240, 0.78)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(W * 0.46, H * 0.395);
    ctx.quadraticCurveTo(W * 0.55, H * 0.348, W * 0.62, H * 0.435);
    ctx.stroke();

    ctx.fillStyle = 'rgba(244, 239, 230, 0.56)';
    ctx.font = '500 17px "DM Sans", sans-serif';
    ctx.fillText('BLENDER CYCLES  LOOKDEV 01', 76, 84);

    addFinePaperGrain(ctx, 3011, 0.04, 0.03);
    addCinemaVignette(ctx, 0.44);
  } else if (variant === 1) {
    // Frame 1: Macro metallic & carbon shader lookdev study
    const bg2 = ctx.createLinearGradient(0, 0, W, H);
    bg2.addColorStop(0, '#0a0b0d');
    bg2.addColorStop(0.5, '#191b20');
    bg2.addColorStop(1, '#08080a');
    ctx.fillStyle = bg2;
    ctx.fillRect(0, 0, W, H);

    // Sculptural curved metallic fender bands
    for (let i = 0; i < 6; i++) {
      const y = H * (0.12 + i * 0.14);
      const g = ctx.createLinearGradient(0, y, W, y + 120);
      g.addColorStop(0, '#0e1014');
      g.addColorStop(0.38, i === 2 ? '#e6d4b2' : '#585e6a');
      g.addColorStop(0.52, '#ffffff');
      g.addColorStop(0.66, '#23262d');
      g.addColorStop(1, '#090a0c');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, y + 60);
      ctx.bezierCurveTo(W * 0.32, y - 80, W * 0.68, y + 120, W, y - 20);
      ctx.lineTo(W, y + 84);
      ctx.bezierCurveTo(W * 0.68, y + 210, W * 0.32, y + 10, 0, y + 145);
      ctx.closePath();
      ctx.fill();
    }

    drawAnamorphicFlare(ctx, W * 0.52, H * 0.44, W * 0.9, 24, 'rgba(255, 246, 224, 0.72)', 'rgba(226, 184, 87, 0.18)');
    addFinePaperGrain(ctx, 3022, 0.04, 0.03);
    addCinemaVignette(ctx, 0.42);
  } else if (variant === 2) {
    // Frame 2: Low-angle volumetric headlight beam across dark wet studio floor
    const glow = ctx.createRadialGradient(W * 0.5, H * 0.44, 16, W * 0.5, H * 0.44, 640);
    glow.addColorStop(0, 'rgba(255, 248, 232, 0.96)');
    glow.addColorStop(0.18, 'rgba(240, 208, 146, 0.52)');
    glow.addColorStop(0.55, 'rgba(110, 124, 148, 0.14)');
    glow.addColorStop(1, 'rgba(8, 9, 11, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Circular halo headlamp geometry
    ctx.strokeStyle = '#fff9ee';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.44, 78, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#0c0d10';
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.44, 62, 0, Math.PI * 2);
    ctx.fill();

    // Horizontal blade DRL
    drawAnamorphicFlare(ctx, W * 0.5, H * 0.44, W * 0.96, 30, 'rgba(255, 250, 236, 0.92)', 'rgba(226, 184, 87, 0.24)');

    // Glossy reflection column on floor
    const refl = ctx.createLinearGradient(0, H * 0.68, 0, H);
    refl.addColorStop(0, 'rgba(255, 236, 194, 0.34)');
    refl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = refl;
    ctx.fillRect(W * 0.36, H * 0.68, W * 0.28, H * 0.32);

    addFinePaperGrain(ctx, 3033, 0.04, 0.03);
    addCinemaVignette(ctx, 0.46);
  } else {
    // Frame 3: Topology wireframe-to-beauty studio lookdev split
    // Left half: crisp Blender viewport wireframe topology
    ctx.strokeStyle = 'rgba(226, 184, 87, 0.26)';
    ctx.lineWidth = 1;
    const step = 44;
    for (let x = 0; x <= W * 0.5; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W * 0.5, y);
      ctx.stroke();
    }

    // Wireframe wheel & frame arcs on left half
    ctx.strokeStyle = 'rgba(244, 239, 230, 0.56)';
    ctx.lineWidth = 1.6;
    for (let r = 60; r <= 240; r += 36) {
      ctx.beginPath();
      ctx.arc(W * 0.5, H * 0.52, r, Math.PI * 0.5, Math.PI * 1.5);
      ctx.stroke();
    }

    // Right half: final beauty Cycles render sheen
    const beauty = ctx.createRadialGradient(W * 0.5, H * 0.52, 24, W * 0.5, H * 0.52, 280);
    beauty.addColorStop(0, '#f4efe6');
    beauty.addColorStop(0.32, '#8b92a0');
    beauty.addColorStop(0.68, '#1d2026');
    beauty.addColorStop(1, '#090a0c');
    ctx.save();
    ctx.beginPath();
    ctx.rect(W * 0.5, 0, W * 0.5, H);
    ctx.clip();
    ctx.fillStyle = beauty;
    ctx.beginPath();
    ctx.arc(W * 0.5, H * 0.52, 240, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Subtle vertical split highlight
    ctx.fillStyle = 'rgba(226, 184, 87, 0.72)';
    ctx.fillRect(W * 0.5 - 1, 0, 2, H);

    ctx.fillStyle = 'rgba(244, 239, 230, 0.62)';
    ctx.font = '500 16px "DM Sans", sans-serif';
    ctx.fillText('TOPOLOGY PASS', 76, 84);
    ctx.textAlign = 'right';
    ctx.fillText('CYCLES BEAUTY PASS', W - 76, 84);

    addFinePaperGrain(ctx, 3044, 0.04, 0.03);
    addCinemaVignette(ctx, 0.42);
  }
}

// ============================================================================
// SOCIAL EDITORIAL: AI FILMMAKING BREAKDOWN (Timeline & Director Pipeline Plate)
// ============================================================================
function renderEditorialBreakdown(ctx) {
  // Deep cinema edit-bay matte backdrop
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#141312');
  bg.addColorStop(0.55, '#191715');
  bg.addColorStop(1, '#0e0d0c');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural grid lines
  ctx.strokeStyle = 'rgba(243, 240, 234, 0.045)';
  ctx.lineWidth = 1;
  for (let x = 96; x < W; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 90; y < H; y += 90) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Warm terracotta ambient light behind central sequence strip
  const glow = ctx.createRadialGradient(W * 0.54, H * 0.44, 40, W * 0.54, H * 0.44, 560);
  glow.addColorStop(0, 'rgba(201, 74, 42, 0.22)');
  glow.addColorStop(0.55, 'rgba(201, 74, 42, 0.06)');
  glow.addColorStop(1, 'rgba(201, 74, 42, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Top editorial slate labels
  ctx.save();
  ctx.fillStyle = 'rgba(243, 240, 234, 0.52)';
  ctx.font = '500 17px "DM Sans", sans-serif';
  ctx.fillText('01 PIPELINE BREAKDOWN', 96, 94);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#C94A2A';
  ctx.fillText('24 FPS   SEQ 04', W - 96, 94);
  ctx.restore();

  // Editorial storyboard sequence strip (4 clean 16:9 frame cells)
  const stripY = 176;
  const cellW = 332;
  const cellH = 188;
  const cellGap = 24;
  const startX = 96;
  const palettes = [
    ['#2b2622', '#c94a2a', '01 BLOCKING'],
    ['#1f2429', '#7d9ab8', '02 KEYFRAMES'],
    ['#29231d', '#d9a441', '03 MOTION'],
    ['#1d1c1b', '#f3f0ea', '04 FINAL GRADE']
  ];

  palettes.forEach(([base, accent, label], idx) => {
    const cx = startX + idx * (cellW + cellGap);
    ctx.fillStyle = base;
    ctx.fillRect(cx, stripY, cellW, cellH);

    // Subtle graphic composition inside each frame cell
    const fg = ctx.createLinearGradient(cx, stripY, cx + cellW, stripY + cellH);
    fg.addColorStop(0, 'rgba(255,255,255,0.03)');
    fg.addColorStop(1, 'rgba(0,0,0,0.34)');
    ctx.fillStyle = fg;
    ctx.fillRect(cx, stripY, cellW, cellH);

    ctx.fillStyle = accent;
    ctx.globalAlpha = idx === 2 ? 0.85 : 0.65;
    if (idx === 0) {
      ctx.fillRect(cx + 32, stripY + 120, cellW - 64, 14);
      ctx.fillRect(cx + 32, stripY + 92, 118, 12);
    } else if (idx === 1) {
      ctx.beginPath();
      ctx.arc(cx + cellW * 0.5, stripY + cellH * 0.48, 42, 0, Math.PI * 2);
      ctx.fill();
    } else if (idx === 2) {
      ctx.beginPath();
      ctx.moveTo(cx + 28, stripY + cellH - 36);
      ctx.lineTo(cx + cellW - 28, stripY + 42);
      ctx.lineTo(cx + cellW - 28, stripY + 62);
      ctx.lineTo(cx + 28, stripY + cellH - 16);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillRect(cx + 36, stripY + 56, cellW - 72, 6);
      ctx.fillStyle = '#C94A2A';
      ctx.fillRect(cx + 36, stripY + 78, 132, 6);
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = 'rgba(243, 240, 234, 0.72)';
    ctx.font = '500 13px "DM Sans", sans-serif';
    ctx.fillText(label, cx + 16, stripY + cellH - 16);
  });

  // Main title block
  ctx.save();
  ctx.fillStyle = '#F3F0EA';
  ctx.font = '500 66px "DM Sans", sans-serif';
  ctx.fillText('AI Filmmaking Breakdown', 96, 488);
  ctx.fillStyle = 'rgba(243, 240, 234, 0.56)';
  ctx.font = '400 22px "DM Sans", sans-serif';
  ctx.fillText('Spatial continuity, camera blocking and editorial pacing', 96, 534);
  ctx.restore();

  // Clean multi-track NLE timeline at bottom
  const tlX = 96;
  const tlW = W - 192;
  const rulerY = 612;

  ctx.fillStyle = 'rgba(243, 240, 234, 0.22)';
  for (let x = tlX; x <= tlX + tlW; x += 28) {
    const tall = ((x - tlX) / 28) % 5 === 0;
    ctx.fillRect(x, rulerY - (tall ? 14 : 7), 1.5, tall ? 14 : 7);
  }

  const tracks = [
    { label: 'V2', y: 638, clips: [[0, 0.24, '#2d2a27'], [0.26, 0.44, '#3a342f'], [0.72, 0.28, '#2d2a27']] },
    { label: 'V1', y: 694, clips: [[0, 0.34, '#262422'], [0.36, 0.29, '#C94A2A'], [0.67, 0.33, '#262422']] },
    { label: 'A1', y: 750, clips: [[0, 0.62, '#1f2326'], [0.64, 0.36, '#1f2326']] }
  ];

  tracks.forEach((tr) => {
    ctx.fillStyle = 'rgba(243, 240, 234, 0.42)';
    ctx.font = '500 14px "DM Sans", sans-serif';
    ctx.fillText(tr.label, tlX - 38, tr.y + 27);

    tr.clips.forEach(([startFrac, widthFrac, color]) => {
      const cx = tlX + startFrac * tlW;
      const cw = widthFrac * tlW;
      ctx.fillStyle = color;
      ctx.fillRect(cx, tr.y, cw, 40);
    });
  });

  // Terracotta playhead needle
  const playheadX = tlX + tlW * 0.47;
  ctx.fillStyle = '#C94A2A';
  ctx.fillRect(playheadX - 1.5, rulerY - 18, 3, 204);
  ctx.beginPath();
  ctx.moveTo(playheadX - 10, rulerY - 22);
  ctx.lineTo(playheadX + 10, rulerY - 22);
  ctx.lineTo(playheadX, rulerY - 8);
  ctx.closePath();
  ctx.fill();

  addFinePaperGrain(ctx, 4011, 0.045, 0.03);
  addCinemaVignette(ctx, 0.38);
}

export function generatePlateUrl(theme, variant) {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  if (theme === 'ash-yellow') {
    renderAshYellow(ctx, variant);
  } else if (theme === 'muse-acting') {
    renderMuseActing(ctx, variant);
  } else if (theme === 'editorial-breakdown') {
    renderEditorialBreakdown(ctx);
  } else {
    renderBlenderMoto(ctx, variant);
  }

  return canvas.toDataURL('image/jpeg', 0.9);
}

export function buildProjectMedia(projects) {
  const mediaMap = new Map();
  for (const project of projects) {
    if (project.realFrames && project.realFrames.length > 0) {
      mediaMap.set(project.id, [...project.realFrames]);
    } else {
      const urls = [0, 1, 2, 3].map((v) => generatePlateUrl(project.plateTheme, v));
      mediaMap.set(project.id, urls);
    }
  }
  return mediaMap;
}
