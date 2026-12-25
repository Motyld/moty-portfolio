import { FILTERS, HERO_REEL, PROJECTS, RECOGNITION, SOCIAL_WORKS } from './data.js?v=20261226b';
import { buildProjectMedia, generatePlateUrl } from './plates.js?v=20261226b';

// ============================================================================
// DOM References
// ============================================================================
const rootEl = document.documentElement;
const body = document.body;
const heroSection = document.getElementById('top');
const dotCanvas = document.getElementById('dot-matrix-canvas');
const brandHome = document.getElementById('brand-home');
const navLinks = Array.from(document.querySelectorAll('[data-scroll-to]'));
const themeToggle = document.getElementById('theme-toggle');

const heroReelViewport = document.getElementById('hero-reel-viewport');
const reelImgA = document.getElementById('reel-img-a');
const reelImgB = document.getElementById('reel-img-b');
let reelVideo = null;
const reelCaptionTitle = document.getElementById('reel-caption-title');
const reelCaptionMeta = document.getElementById('reel-caption-meta');
const reelIndicators = document.getElementById('hero-reel-indicators');

const showcaseTabs = Array.from(document.querySelectorAll('.showcase-tab'));
const countProjectsEl = document.getElementById('count-projects');
const countSocialEl = document.getElementById('count-social');
const worksToolbar = document.getElementById('works-toolbar');
const filterBar = document.getElementById('filter-bar');
const worksGrid = document.getElementById('works-grid');
const socialGrid = document.getElementById('social-grid');
const recognitionList = document.getElementById('recognition-list');

const caseOverlay = document.getElementById('case-overlay');
const caseBackTop = document.getElementById('case-back-top');
const caseBackBottom = document.getElementById('case-back-bottom');
const caseCounter = document.getElementById('case-counter');
const caseTitle = document.getElementById('case-title');
const caseLeadMuted = document.getElementById('case-lead-muted');
const caseLeadStrong = document.getElementById('case-lead-strong');
const caseDescription = document.getElementById('case-description');
const caseMetaYear = document.getElementById('case-meta-year');
const caseMetaDuration = document.getElementById('case-meta-duration');
const caseMetaClient = document.getElementById('case-meta-client');
const caseMetaFormat = document.getElementById('case-meta-format');
const caseMetaReachRow = document.getElementById('case-meta-reach-row');
const caseMetaReach = document.getElementById('case-meta-reach');
const caseMetaRole = document.getElementById('case-meta-role');
const caseModelStack = document.getElementById('case-model-stack');
const caseHeroMedia = document.getElementById('case-hero-media');
const caseGallery = document.getElementById('case-gallery');
const caseNextBtn = document.getElementById('case-next-btn');
const caseNextTitle = document.getElementById('case-next-title');

const lightbox = document.getElementById('lightbox');
const ambientBgA = document.getElementById('ambient-bg-a');
const lightboxMediaFrame = document.getElementById('lightbox-media-frame');
const lightboxImg = document.getElementById('lightbox-img');
let lightboxVideo = null;
const stageExpandPanel = document.getElementById('stage-expand-panel');
const stageCloseBtn = document.getElementById('stage-close-btn');
const panelSidebarToggle = document.getElementById('panel-sidebar-toggle');
const lightboxClose = document.getElementById('lightbox-close');
const lightboxStage = document.getElementById('lightbox-stage');
const inspectorResizeHandle = document.getElementById('inspector-resize-handle');
const inspectorTitle = document.getElementById('inspector-title');
const promptClipWrap = document.getElementById('prompt-clip-wrap');
const inspectorPromptText = document.getElementById('inspector-prompt-text');
const promptExpandBtn = document.getElementById('prompt-expand-btn');
const promptExpandLabel = document.getElementById('prompt-expand-label');
const inspectorCopyBtn = document.getElementById('inspector-copy-btn');
const inspectorCopyLabel = document.getElementById('inspector-copy-label');
const detailsToggleBtn = document.getElementById('details-toggle-btn');
const detailsCard = document.getElementById('details-card');
const detailModel = document.getElementById('detail-model');
const detailResolution = document.getElementById('detail-resolution');
const detailSize = document.getElementById('detail-size');
const detailProject = document.getElementById('detail-project');
const detailReachRow = document.getElementById('detail-reach-row');
const detailReach = document.getElementById('detail-reach');
const inspectorNoteText = document.getElementById('inspector-note-text');
const inspectorRefsSection = document.getElementById('inspector-refs-section');
const inspectorRefsGrid = document.getElementById('inspector-refs-grid');
const inspectorRefReset = document.getElementById('inspector-ref-reset');
const inspectorSecondaryLeft = document.getElementById('inspector-secondary-left');
const inspectorCopyLink = document.getElementById('inspector-copy-link');

const copyButtons = Array.from(document.querySelectorAll('.copy-btn'));

// ============================================================================
// Application State
// ============================================================================
const mediaMap = buildProjectMedia(PROJECTS);

const state = {
  theme: rootEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light',
  showcaseMode: 'projects',
  activeFilter: 'all',
  activeCaseId: null,
  savedHomeScrollY: 0,
  reelIndex: 0,
  reelUsingA: true,
  reelTimer: null,
  viewerItem: null,
  viewerOrigin: 'shots',
  panelCollapsed: false,
  promptExpanded: false,
  detailsOpen: true,
  inspectorWidth: 368,
  navLockId: null,
  navLockTimer: null
};

// ============================================================================
// Theme Toggle (Light Paper & Signal <-> Dark Cinema Obsidian)
// ============================================================================
function applyTheme(nextTheme, persist = true) {
  state.theme = nextTheme === 'dark' ? 'dark' : 'light';
  if (state.theme === 'dark') {
    rootEl.setAttribute('data-theme', 'dark');
    themeToggle.setAttribute('aria-label', 'Switch to light theme');
    themeToggle.setAttribute('title', 'Switch to light theme');
  } else {
    rootEl.removeAttribute('data-theme');
    themeToggle.setAttribute('aria-label', 'Switch to dark theme');
    themeToggle.setAttribute('title', 'Switch to dark theme');
  }

  if (persist) {
    try {
      localStorage.setItem('moty-theme', state.theme);
    } catch {}
  }

  if (dotMatrix) {
    dotMatrix.renderStatic();
  }
}

// ============================================================================
// 01 / Reactive Dot-Matrix Background (Hero ONLY + Live Showreel Interaction)
// ============================================================================
function boostEdgeColor(r, g, b, boost = 1.28) {
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  const nr = Math.max(0, Math.min(255, Math.round(lum + (r - lum) * boost)));
  const ng = Math.max(0, Math.min(255, Math.round(lum + (g - lum) * boost)));
  const nb = Math.max(0, Math.min(255, Math.round(lum + (b - lum) * boost)));
  return [nr, ng, nb];
}

class DotMatrixEngine {
  constructor(canvas, containerEl, reelEl) {
    this.canvas = canvas;
    this.containerEl = containerEl;
    this.reelEl = reelEl;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.spacing = 24;
    this.baseRadius = 1.15;
    this.maxRadius = 3.0;
    this.radius = 115;
    this.maxPush = 11;

    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.cols = 0;
    this.rows = 0;
    this.offsetX = 0;
    this.offsetY = 0;

    // Showreel bounds in exact canvas-local CSS pixel coordinates
    this.reelRect = null;

    // Mouse / pointer state
    this.pointer = {
      x: -9999,
      y: -9999,
      targetX: -9999,
      targetY: -9999,
      active: false,
      strength: 0,
      insideReel: false
    };

    // Magnetic perimeter glow when hovering over the showreel viewport
    this.reelHover = {
      strength: 0,
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      initialized: false
    };

    // Real-time Ambilight edge colors sampled from the active reel frame/video
    this.sampleCanvas = document.createElement('canvas');
    this.sampleCanvas.width = 16;
    this.sampleCanvas.height = 9;
    this.sampleCtx = this.sampleCanvas.getContext('2d', { willReadFrequently: true });
    const defaultEdge = [201, 74, 42];
    this.ambilight = {
      current: {
        top: [...defaultEdge],
        right: [...defaultEdge],
        bottom: [...defaultEdge],
        left: [...defaultEdge]
      },
      target: {
        top: [...defaultEdge],
        right: [...defaultEdge],
        bottom: [...defaultEdge],
        left: [...defaultEdge]
      },
      ready: false,
      settling: false,
      pulse: 0
    };
    this.activeVideoEl = null;
    this.lastVideoSampleTs = 0;

    // Slide-change radial wave from the showreel perimeter
    this.ripple = {
      active: false,
      startTime: 0,
      duration: 920,
      maxDist: 230
    };

    this.rafId = null;
    this.paused = false;
    this.heroVisible = true;

    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.coarsePointer = window.matchMedia('(hover: none), (pointer: coarse)').matches;
    this.interactive = !this.reducedMotion && !this.coarsePointer;
    this.canAnimateAmbient = !this.reducedMotion;

    if (!this.ctx || !this.containerEl) return;
    this.resize();
    this.bind();
    this.draw(performance.now());
  }

  canRunLoop() {
    return this.canAnimateAmbient && !this.paused && this.heroVisible && !document.hidden;
  }

  hasActiveMotion() {
    if (this.ripple.active) return true;
    if (this.ambilight.settling || this.ambilight.pulse > 0.006) return true;
    if (this.activeVideoEl && !this.activeVideoEl.hidden && !this.activeVideoEl.paused) return true;
    if (this.interactive) {
      if (this.pointer.active || this.pointer.strength > 0.004) return true;
      if (this.reelHover.strength > 0.004) return true;
    }
    return false;
  }

  bind() {
    const onResize = () => {
      this.resize();
      this.draw(performance.now());
    };

    window.addEventListener('resize', onResize, { passive: true });

    if ('ResizeObserver' in window) {
      this.resizeObs = new ResizeObserver(onResize);
      this.resizeObs.observe(this.containerEl);
      this.resizeObs.observe(this.canvas);
      if (this.reelEl) this.resizeObs.observe(this.reelEl);
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(onResize).catch(() => {});
    }

    const homeStageEl = document.getElementById('home-stage');
    if (homeStageEl) {
      homeStageEl.addEventListener('transitionend', (e) => {
        if (e.propertyName === 'transform' && !body.classList.contains('is-case-open')) {
          onResize();
        }
      });
    }

    if ('IntersectionObserver' in window) {
      this.visObs = new IntersectionObserver(
        (entries) => {
          this.heroVisible = Boolean(entries[0] && entries[0].isIntersecting);
          if (!this.heroVisible) {
            this.stopLoop();
          } else if (this.hasActiveMotion() && this.canRunLoop()) {
            this.startLoop();
          }
        },
        { threshold: 0.01 }
      );
      this.visObs.observe(this.containerEl);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.stopLoop();
      } else if (this.hasActiveMotion() && this.canRunLoop()) {
        this.startLoop();
      }
    });

    if (!this.interactive) return;

    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'touch') return;
        if (!this.heroVisible || this.paused || body.classList.contains('is-case-open')) return;

        const rect = this.canvas.getBoundingClientRect();
        if (rect.width < 1 || rect.height < 1) return;

        // Guarantee exact 1:1 coordinate lock between canvas backing buffer and live CSS rect
        const currentDpr = Math.min(window.devicePixelRatio || 1, 2);
        if (
          Math.abs(rect.width - this.width) > 0.5 ||
          Math.abs(rect.height - this.height) > 0.5 ||
          currentDpr !== this.dpr
        ) {
          this.resize();
        }

        const lx = e.clientX - rect.left;
        const ly = e.clientY - rect.top;

        if (ly >= -60 && ly <= rect.height + 60 && lx >= -60 && lx <= rect.width + 60) {
          if (!this.pointer.active) {
            this.pointer.x = lx;
            this.pointer.y = ly;
          }
          this.pointer.targetX = lx;
          this.pointer.targetY = ly;
          this.pointer.active = true;

          // Check whether cursor is inside the showreel viewport for magnetic perimeter glow
          const r = this.reelRect;
          if (r && lx >= r.left && lx <= r.right && ly >= r.top && ly <= r.bottom) {
            this.pointer.insideReel = true;
            const proj = this.projectToReelEdge(lx, ly, r);
            if (!this.reelHover.initialized || this.reelHover.strength < 0.02) {
              this.reelHover.x = proj.x;
              this.reelHover.y = proj.y;
              this.reelHover.initialized = true;
            }
            this.reelHover.targetX = proj.x;
            this.reelHover.targetY = proj.y;
          } else {
            this.pointer.insideReel = false;
          }

          if (this.canRunLoop()) {
            this.startLoop();
          }
        } else if (this.pointer.active) {
          this.pointer.active = false;
          this.pointer.insideReel = false;
          if (this.canRunLoop() && (this.pointer.strength > 0.004 || this.reelHover.strength > 0.004)) {
            this.startLoop();
          }
        }
      },
      { passive: true }
    );

    const deactivate = () => {
      this.pointer.active = false;
      this.pointer.insideReel = false;
      if (this.canRunLoop() && (this.pointer.strength > 0.004 || this.reelHover.strength > 0.004)) {
        this.startLoop();
      }
    };

    window.addEventListener('pointerleave', deactivate, { passive: true });
    window.addEventListener('blur', deactivate, { passive: true });
  }

  projectToReelEdge(px, py, r) {
    const dLeft = Math.abs(px - r.left);
    const dRight = Math.abs(r.right - px);
    const dTop = Math.abs(py - r.top);
    const dBottom = Math.abs(r.bottom - py);
    const m = Math.min(dLeft, dRight, dTop, dBottom);
    if (m === dLeft) return { x: r.left, y: py };
    if (m === dRight) return { x: r.right, y: py };
    if (m === dTop) return { x: px, y: r.top };
    return { x: px, y: r.bottom };
  }

  updateReelBounds(canvasRect) {
    if (!this.reelEl) {
      this.reelRect = null;
      return;
    }
    const cRect = canvasRect || this.canvas.getBoundingClientRect();
    const rRect = this.reelEl.getBoundingClientRect();
    if (rRect.width < 1 || rRect.height < 1) {
      this.reelRect = null;
      return;
    }
    this.reelRect = {
      left: rRect.left - cRect.left,
      top: rRect.top - cRect.top,
      right: rRect.right - cRect.left,
      bottom: rRect.bottom - cRect.top,
      width: rRect.width,
      height: rRect.height
    };
  }

  sampleMedia(mediaEl) {
    if (!this.sampleCtx || !mediaEl) return false;
    const isVideo = mediaEl.tagName === 'VIDEO';
    if (isVideo) {
      if (mediaEl.readyState < 2 || mediaEl.videoWidth < 1) return false;
    } else if (!mediaEl.complete || mediaEl.naturalWidth < 1) {
      return false;
    }

    try {
      const sw = this.sampleCanvas.width;
      const sh = this.sampleCanvas.height;
      this.sampleCtx.drawImage(mediaEl, 0, 0, sw, sh);
      const data = this.sampleCtx.getImageData(0, 0, sw, sh).data;

      const avgRegion = (x0, x1, y0, y1) => {
        let r = 0;
        let g = 0;
        let b = 0;
        let n = 0;
        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            const idx = (y * sw + x) * 4;
            r += data[idx];
            g += data[idx + 1];
            b += data[idx + 2];
            n++;
          }
        }
        if (!n) return [201, 74, 42];
        return boostEdgeColor(r / n, g / n, b / n, 1.32);
      };

      const top = avgRegion(1, sw - 2, 0, 1);
      const bottom = avgRegion(1, sw - 2, sh - 2, sh - 1);
      const left = avgRegion(0, 1, 1, sh - 2);
      const right = avgRegion(sw - 2, sw - 1, 1, sh - 2);

      this.ambilight.target = { top, right, bottom, left };
      if (!this.ambilight.ready || this.reducedMotion) {
        this.ambilight.current = {
          top: [...top],
          right: [...right],
          bottom: [...bottom],
          left: [...left]
        };
        this.ambilight.ready = true;
        this.ambilight.settling = false;
        this.draw(performance.now());
      } else {
        this.ambilight.settling = true;
      }
      return true;
    } catch {
      return false;
    }
  }

  onReelFrameChange(mediaEl, { triggerRipple = true } = {}) {
    if (!mediaEl) return;
    const isVideo = mediaEl.tagName === 'VIDEO';
    this.activeVideoEl = isVideo ? mediaEl : null;

    const sampled = this.sampleMedia(mediaEl);
    if (!sampled && !isVideo) {
      mediaEl.addEventListener(
        'load',
        () => {
          this.sampleMedia(mediaEl);
          if (this.canRunLoop() && this.hasActiveMotion()) {
            this.startLoop();
          }
        },
        { once: true }
      );
    }

    if (triggerRipple && this.canAnimateAmbient) {
      this.ripple.active = true;
      this.ripple.startTime = performance.now();
      this.ambilight.pulse = 1;
    }

    if (this.canRunLoop() && this.hasActiveMotion()) {
      this.startLoop();
    } else {
      this.draw(performance.now());
    }
  }

  setPaused(isPaused) {
    this.paused = Boolean(isPaused);
    if (this.paused) {
      this.stopLoop();
    } else {
      requestAnimationFrame(() => {
        if (!body.classList.contains('is-case-open')) {
          this.resize();
        }
        this.draw(performance.now());
        if (this.canRunLoop() && this.hasActiveMotion()) {
          this.startLoop();
        }
      });
    }
  }

  renderStatic() {
    if (!this.ctx) return;
    this.draw(performance.now());
  }

  resize() {
    if (!this.ctx || !this.canvas) return;
    // Never measure while home-stage is 3D-scaled under an open case overlay
    if (body.classList.contains('is-case-open')) return;

    const rect = this.canvas.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;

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
    // Exact scaleX/scaleY locks CSS pixels 1:1 to buffer across fractional widths and DPRs
    this.ctx.setTransform(cw / w, 0, 0, ch / h, 0, 0);

    this.cols = Math.ceil(this.width / this.spacing) + 1;
    this.rows = Math.ceil(this.height / this.spacing) + 1;
    this.offsetX = (this.width - (this.cols - 1) * this.spacing) * 0.5;
    this.offsetY = 18;

    this.updateReelBounds(rect);
  }

  startLoop() {
    if (this.rafId !== null || !this.canRunLoop()) return;
    const tick = (now) => {
      if (!this.canRunLoop()) {
        this.rafId = null;
        return;
      }

      // Pointer wave (active only outside the reel viewport)
      const targetPointerStrength = this.pointer.active && !this.pointer.insideReel ? 1 : 0;
      this.pointer.strength += (targetPointerStrength - this.pointer.strength) * 0.14;
      this.pointer.x += (this.pointer.targetX - this.pointer.x) * 0.18;
      this.pointer.y += (this.pointer.targetY - this.pointer.y) * 0.18;

      // Magnetic perimeter light when hovering inside the showreel
      const targetReelHover = this.pointer.active && this.pointer.insideReel ? 1 : 0;
      this.reelHover.strength += (targetReelHover - this.reelHover.strength) * 0.16;
      this.reelHover.x += (this.reelHover.targetX - this.reelHover.x) * 0.22;
      this.reelHover.y += (this.reelHover.targetY - this.reelHover.y) * 0.22;

      // Live <video> edge color sampling every ~120ms
      if (
        this.activeVideoEl &&
        !this.activeVideoEl.hidden &&
        !this.activeVideoEl.paused &&
        now - this.lastVideoSampleTs >= 120
      ) {
        this.lastVideoSampleTs = now;
        this.sampleMedia(this.activeVideoEl);
      }

      // Smooth Ambilight color transition across slide changes
      if (this.ambilight.settling) {
        let maxDiff = 0;
        const sides = ['top', 'right', 'bottom', 'left'];
        for (let s = 0; s < sides.length; s++) {
          const cur = this.ambilight.current[sides[s]];
          const tgt = this.ambilight.target[sides[s]];
          for (let c = 0; c < 3; c++) {
            const diff = tgt[c] - cur[c];
            cur[c] += diff * 0.085;
            if (Math.abs(diff) > maxDiff) maxDiff = Math.abs(diff);
          }
        }
        if (maxDiff < 0.6) {
          this.ambilight.settling = false;
        }
      }

      if (this.ambilight.pulse > 0.005) {
        this.ambilight.pulse *= 0.945;
        if (this.ambilight.pulse <= 0.005) this.ambilight.pulse = 0;
      }

      // Slide-change ripple wave completion
      if (this.ripple.active && now - this.ripple.startTime >= this.ripple.duration) {
        this.ripple.active = false;
      }

      this.draw(now);

      const dx = Math.abs(this.pointer.targetX - this.pointer.x);
      const dy = Math.abs(this.pointer.targetY - this.pointer.y);
      const rdx = Math.abs(this.reelHover.targetX - this.reelHover.x);
      const rdy = Math.abs(this.reelHover.targetY - this.reelHover.y);

      const pointerSettled =
        (targetPointerStrength === 0 && this.pointer.strength < 0.004) ||
        (targetPointerStrength === 1 && this.pointer.strength > 0.995 && dx < 0.15 && dy < 0.15);
      const hoverSettled =
        (targetReelHover === 0 && this.reelHover.strength < 0.004) ||
        (targetReelHover === 1 && this.reelHover.strength > 0.995 && rdx < 0.15 && rdy < 0.15);
      const videoRunning = Boolean(
        this.activeVideoEl && !this.activeVideoEl.hidden && !this.activeVideoEl.paused
      );

      if (
        pointerSettled &&
        hoverSettled &&
        !this.ripple.active &&
        !this.ambilight.settling &&
        this.ambilight.pulse === 0 &&
        !videoRunning
      ) {
        if (targetPointerStrength === 0) this.pointer.strength = 0;
        if (targetReelHover === 0) this.reelHover.strength = 0;
        this.draw(now);
        this.rafId = null;
        return;
      }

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

  draw(now = performance.now()) {
    const ctx = this.ctx;
    if (!ctx) return;

    ctx.clearRect(0, 0, this.width, this.height);

    const isDark = state.theme === 'dark';
    const baseR = isDark ? 243 : 19;
    const baseG = isDark ? 242 : 19;
    const baseB = isDark ? 238 : 18;
    const baseAlpha = isDark ? 0.14 : 0.11;

    const accR = 201;
    const accG = 74;
    const accB = 42;

    const px = this.pointer.x;
    const py = this.pointer.y;
    const str = this.pointer.strength;
    const R = this.radius;
    const R2 = R * R;

    const reel = this.reelRect;
    const haloRange = 94;
    const ambReady = this.ambilight.ready && Boolean(reel);
    const ambCur = this.ambilight.current;
    const ambPulseBoost = 1 + this.ambilight.pulse * 0.28;

    // Slide-change ripple kinematics
    let rippleOn = false;
    let rippleFront = 0;
    let rippleEnv = 0;
    const rippleBand = 66;
    if (this.ripple.active && reel) {
      const t = Math.max(0, Math.min(1, (now - this.ripple.startTime) / this.ripple.duration));
      if (t < 1) {
        rippleOn = true;
        const easeOut = 1 - Math.pow(1 - t, 3);
        rippleFront = easeOut * this.ripple.maxDist;
        rippleEnv = Math.sin(t * Math.PI) * (1 - t * 0.3);
      }
    }

    // Magnetic perimeter hover over showreel
    const hStr = this.reelHover.strength;
    const hx = this.reelHover.x;
    const hy = this.reelHover.y;
    const hRad = 135;
    const hRad2 = hRad * hRad;
    const hoverActive = Boolean(reel) && hStr > 0.004;

    // Smooth vertical fade-out over the lower ~32% of Hero into Selected Works
    const fadeStart = this.height * 0.68;
    const fadeEnd = this.height * 0.99;
    const fadeSpan = Math.max(1, fadeEnd - fadeStart);

    for (let row = 0; row < this.rows; row++) {
      const gy = this.offsetY + row * this.spacing;
      if (gy >= fadeEnd) break;

      let vertVis = 1;
      if (gy > fadeStart) {
        const t = Math.max(0, Math.min(1, 1 - (gy - fadeStart) / fadeSpan));
        vertVis = t * t * (3 - 2 * t);
      }
      if (vertVis < 0.01) continue;

      const rowBaseFill = `rgba(${baseR}, ${baseG}, ${baseB}, ${(baseAlpha * vertVis).toFixed(3)})`;

      for (let col = 0; col < this.cols; col++) {
        const gx = this.offsetX + col * this.spacing;

        let x = gx;
        let y = gy;
        let r = this.baseRadius;
        let cr = baseR;
        let cg = baseG;
        let cb = baseB;
        let ca = baseAlpha;
        let modified = false;

        // 1. Showreel perimeter Ambilight + slide ripple + magnetic hover (strictly outside reel frame)
        if (reel) {
          const cx = gx < reel.left ? reel.left : gx > reel.right ? reel.right : gx;
          const cy = gy < reel.top ? reel.top : gy > reel.bottom ? reel.bottom : gy;
          const dxR = gx - cx;
          const dyR = gy - cy;
          const distR = Math.hypot(dxR, dyR);

          if (distR > 0.5) {
            // Compute seamless blended edge RGB only if inside halo or ripple
            const inHalo = ambReady && distR < haloRange;
            const inRipple = rippleOn && Math.abs(distR - rippleFront) < rippleBand;

            if (inHalo || inRipple) {
              const wx = dxR * dxR;
              const wy = dyR * dyR;
              const wSum = wx + wy || 1;
              const hEdge = dxR < 0 ? ambCur.left : ambCur.right;
              const vEdge = dyR < 0 ? ambCur.top : ambCur.bottom;
              const er = (hEdge[0] * wx + vEdge[0] * wy) / wSum;
              const eg = (hEdge[1] * wx + vEdge[1] * wy) / wSum;
              const eb = (hEdge[2] * wx + vEdge[2] * wy) / wSum;

              if (inHalo) {
                const hn = 1 - distR / haloRange;
                const halo = hn * hn * ambPulseBoost;
                const tintAmt = Math.min(0.82, halo * (isDark ? 0.78 : 0.68));
                cr = cr + (er - cr) * tintAmt;
                cg = cg + (eg - cg) * tintAmt;
                cb = cb + (eb - cb) * tintAmt;
                ca = Math.max(ca, baseAlpha + halo * (isDark ? 0.34 : 0.28));
                r += halo * 0.55 * vertVis;
                modified = true;
              }

              if (inRipple) {
                const rn = 1 - Math.abs(distR - rippleFront) / rippleBand;
                const bell = rn * rn * (3 - 2 * rn) * rippleEnv;
                if (bell > 0.005) {
                  const nx = dxR / distR;
                  const ny = dyR / distR;
                  const rPush = bell * 5.6 * vertVis;
                  x += nx * rPush;
                  y += ny * rPush;
                  r += bell * 0.95 * vertVis;
                  const mixR = er * 0.72 + accR * 0.28;
                  const mixG = eg * 0.72 + accG * 0.28;
                  const mixB = eb * 0.72 + accB * 0.28;
                  const rTint = Math.min(0.85, bell * 0.75);
                  cr = cr + (mixR - cr) * rTint;
                  cg = cg + (mixG - cg) * rTint;
                  cb = cb + (mixB - cb) * rTint;
                  ca = Math.max(ca, baseAlpha + bell * (isDark ? 0.44 : 0.36));
                  modified = true;
                }
              }
            }

            // Magnetic terracotta glow near nearest perimeter point when hovering over showreel
            if (hoverActive) {
              const hdx = gx - hx;
              const hdy = gy - hy;
              const hd2 = hdx * hdx + hdy * hdy;
              if (hd2 < hRad2) {
                const hd = Math.sqrt(hd2) || 0.001;
                const hNorm = 1 - hd / hRad;
                const hEase = hNorm * hNorm * (3 - 2 * hNorm) * hStr;
                const pull = Math.min(distR * 0.45, hEase * 7.2 * vertVis);
                x -= (hdx / hd) * pull;
                y -= (hdy / hd) * pull;
                r = Math.max(r, this.baseRadius + hEase * 1.75 * vertVis);
                cr = cr + (accR - cr) * hEase;
                cg = cg + (accG - cg) * hEase;
                cb = cb + (accB - cb) * hEase;
                ca = Math.max(ca, Math.min(0.85, baseAlpha + hEase * (0.82 - baseAlpha)));
                modified = true;
              }
            }
          }
        }

        // 2. Direct cursor repulsion wave across Hero background
        if (str > 0.003) {
          const dx = gx - px;
          const dy = gy - py;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < R2) {
            const dist = Math.sqrt(dist2) || 0.001;
            const norm = 1 - dist / R;
            const ease = norm * norm * (3 - 2 * norm);
            const wave = ease * str;

            const push = wave * this.maxPush * vertVis;
            x += (dx / dist) * push;
            y += (dy / dist) * push;
            r = Math.max(r, this.baseRadius + wave * (this.maxRadius - this.baseRadius) * vertVis);
            cr = cr + (accR - cr) * wave;
            cg = cg + (accG - cg) * wave;
            cb = cb + (accB - cb) * wave;
            ca = Math.max(ca, Math.min(0.85, baseAlpha + wave * (0.85 - baseAlpha)));
            modified = true;
          }
        }

        if (modified) {
          ctx.fillStyle = `rgba(${Math.round(cr)}, ${Math.round(cg)}, ${Math.round(cb)}, ${(ca * vertVis).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = rowBaseFill;
          ctx.beginPath();
          ctx.arc(gx, gy, this.baseRadius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
}

let dotMatrix = null;

// ============================================================================
// Smooth Inertial Desktop Wheel Scroll (Never blocks touch, anchors or overflow)
// ============================================================================
class SmoothWheelController {
  constructor(getScrollEl, isEnabled) {
    this.getScrollEl = getScrollEl;
    this.isEnabled = isEnabled;
    this.target = 0;
    this.current = 0;
    this.running = false;
    this.rafId = null;
    this.onFinish = null;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    window.addEventListener('wheel', (e) => this.onWheel(e), { passive: false });
    window.addEventListener('pointerdown', () => this.stop(), { passive: true });
    window.addEventListener('touchstart', () => this.stop(), { passive: true });
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) {
        this.stop();
      }
    });
  }

  getScrollTop(el) {
    return el === window ? window.scrollY : el.scrollTop;
  }

  getMaxScroll(el) {
    if (el === window) {
      return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    }
    return Math.max(0, el.scrollHeight - el.clientHeight);
  }

  setScrollTop(el, y) {
    if (el === window) {
      window.scrollTo(0, y);
    } else {
      el.scrollTop = y;
    }
  }

  scrollTo(y, onFinish = null) {
    const el = this.getScrollEl();
    const maxY = this.getMaxScroll(el);
    const clamped = Math.max(0, Math.min(maxY, y));
    this.onFinish = typeof onFinish === 'function' ? onFinish : null;
    if (this.reducedMotion) {
      const done = this.onFinish;
      this.stop();
      this.setScrollTop(el, clamped);
      if (done) done();
      return;
    }
    if (!this.running) {
      this.current = this.getScrollTop(el);
    }
    this.target = clamped;
    this.start();
  }

  onWheel(e) {
    if (this.reducedMotion || !this.isEnabled()) return;
    if (e.ctrlKey || e.metaKey) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

    const el = this.getScrollEl();
    const maxY = this.getMaxScroll(el);
    if (maxY <= 0) return;

    e.preventDefault();

    let delta = e.deltaY;
    if (e.deltaMode === 1) delta *= 32;
    else if (e.deltaMode === 2) delta *= window.innerHeight;

    if (!this.running) {
      this.current = this.getScrollTop(el);
      this.target = this.current;
    }

    this.target = Math.max(0, Math.min(maxY, this.target + delta * 0.92));
    this.start();
  }

  start() {
    if (this.running) return;
    this.running = true;
    const tick = () => {
      if (!this.running) return;
      const el = this.getScrollEl();
      const maxY = this.getMaxScroll(el);
      this.target = Math.max(0, Math.min(maxY, this.target));
      const diff = this.target - this.current;
      if (Math.abs(diff) < 0.45) {
        this.current = this.target;
        this.setScrollTop(el, this.current);
        const done = this.onFinish;
        this.onFinish = null;
        this.running = false;
        this.rafId = null;
        if (done) done();
        return;
      }
      this.current += diff * 0.13;
      this.setScrollTop(el, this.current);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop() {
    this.running = false;
    this.onFinish = null;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}

const smoothScroll = new SmoothWheelController(
  () => (state.activeCaseId ? caseOverlay : window),
  () => !lightbox.classList.contains('is-open')
);

// ============================================================================
// Clipboard Helper (Instant terracotta 'Copied' feedback)
// ============================================================================
async function copyText(text, btn, defaultLabel = 'Copy') {
  let ok = false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      ok = true;
    }
  } catch {
    ok = false;
  }

  if (!ok) {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    document.body.removeChild(area);
  }

  if (ok) {
    const labelEl = btn.querySelector('span:last-child') || btn;
    labelEl.textContent = 'Copied';
    btn.classList.add('is-copied');
    clearTimeout(btn._copyTimer);
    btn._copyTimer = setTimeout(() => {
      labelEl.textContent = defaultLabel;
      btn.classList.remove('is-copied');
    }, 1800);
  }
}

// ============================================================================
// Hero Live Cinema Reel (Supports <video> or crossfading stills)
// ============================================================================
function getProjectFrameUrl(projectId, frameIndex = 0) {
  const frames = mediaMap.get(projectId) || [];
  return frames[frameIndex] || frames[0] || '';
}

function renderReelIndicators() {
  reelIndicators.innerHTML = '';
  HERO_REEL.forEach((entry, idx) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = `reel-dot${idx === state.reelIndex ? ' is-active' : ''}`;
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-selected', idx === state.reelIndex ? 'true' : 'false');
    dot.setAttribute('aria-label', `Show frame ${idx + 1}: ${entry.caption}`);
    dot.addEventListener('click', () => {
      showReelFrame(idx);
      restartReelTimer();
    });
    reelIndicators.appendChild(dot);
  });
}

function mountReelVideo(videoSrc, posterSrc) {
  if (!reelVideo) {
    reelVideo = document.createElement('video');
    reelVideo.className = 'reel-video';
    reelVideo.id = 'reel-video';
    reelVideo.muted = true;
    reelVideo.loop = true;
    reelVideo.playsInline = true;
    reelVideo.addEventListener('loadeddata', () => {
      if (dotMatrix && reelVideo && reelVideo.isConnected) {
        dotMatrix.onReelFrameChange(reelVideo, { triggerRipple: false });
      }
    });
    reelVideo.addEventListener('play', () => {
      if (dotMatrix && reelVideo && reelVideo.isConnected && dotMatrix.canRunLoop()) {
        dotMatrix.startLoop();
      }
    });
    heroReelViewport.insertBefore(reelVideo, reelImgA);
  }
  reelVideo.src = videoSrc;
  reelVideo.poster = posterSrc;
  reelVideo.play().catch(() => {});
  return reelVideo;
}

function unmountReelVideo() {
  if (!reelVideo) return;
  reelVideo.pause();
  reelVideo.removeAttribute('src');
  reelVideo.remove();
  reelVideo = null;
}

function showReelFrame(nextIdx) {
  const count = HERO_REEL.length;
  const idx = ((nextIdx % count) + count) % count;
  state.reelIndex = idx;

  const entry = HERO_REEL[idx];
  const stillSrc = getProjectFrameUrl(entry.projectId, entry.frameIndex);

  let activeMediaEl = null;
  if (entry.video) {
    activeMediaEl = mountReelVideo(entry.video, stillSrc);
    reelImgA.classList.remove('is-current');
    reelImgB.classList.remove('is-current');
  } else {
    unmountReelVideo();
    const incoming = state.reelUsingA ? reelImgB : reelImgA;
    const outgoing = state.reelUsingA ? reelImgA : reelImgB;

    incoming.src = stillSrc;
    incoming.alt = entry.caption;
    incoming.setAttribute('aria-hidden', 'false');
    outgoing.setAttribute('aria-hidden', 'true');

    incoming.classList.add('is-current');
    outgoing.classList.remove('is-current');
    state.reelUsingA = !state.reelUsingA;
    activeMediaEl = incoming;
  }

  if (dotMatrix && activeMediaEl) {
    dotMatrix.onReelFrameChange(activeMediaEl, { triggerRipple: true });
  }

  reelCaptionTitle.textContent = entry.caption;
  reelCaptionMeta.textContent = entry.meta;
  heroReelViewport.setAttribute('aria-label', `Open project: ${entry.caption}`);

  const dots = reelIndicators.querySelectorAll('.reel-dot');
  dots.forEach((d, i) => {
    d.classList.toggle('is-active', i === idx);
    d.setAttribute('aria-selected', i === idx ? 'true' : 'false');
  });
}

function restartReelTimer() {
  if (state.reelTimer) clearInterval(state.reelTimer);
  state.reelTimer = setInterval(() => {
    if (!state.activeCaseId && !document.hidden) {
      showReelFrame(state.reelIndex + 1);
    }
  }, 4600);
}

function initHeroReel() {
  const first = HERO_REEL[0];
  const firstStill = getProjectFrameUrl(first.projectId, first.frameIndex);
  let firstMediaEl = null;
  if (first.video) {
    firstMediaEl = mountReelVideo(first.video, firstStill);
    reelImgA.classList.remove('is-current');
    reelImgB.classList.remove('is-current');
  } else {
    unmountReelVideo();
    reelImgA.src = firstStill;
    reelImgA.alt = first.caption;
    reelImgA.classList.add('is-current');
    reelImgB.classList.remove('is-current');
    firstMediaEl = reelImgA;
  }

  if (dotMatrix && firstMediaEl) {
    dotMatrix.onReelFrameChange(firstMediaEl, { triggerRipple: false });
  }

  reelCaptionTitle.textContent = first.caption;
  reelCaptionMeta.textContent = first.meta;
  state.reelUsingA = true;
  renderReelIndicators();
  restartReelTimer();

  const openCurrentReelProject = () => {
    const entry = HERO_REEL[state.reelIndex];
    if (entry) openCase(entry.projectId);
  };

  heroReelViewport.addEventListener('click', openCurrentReelProject);
  heroReelViewport.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openCurrentReelProject();
    }
  });
}

// ============================================================================
// Selected Works: Projects Grid, Social Works & Clients/Recognition
// ============================================================================
function getFilteredProjects(filterId) {
  if (filterId === 'all') return PROJECTS;
  return PROJECTS.filter((p) => p.categories.includes(filterId));
}

function setShowcaseMode(mode) {
  state.showcaseMode = mode === 'social' ? 'social' : 'projects';
  const isProjects = state.showcaseMode === 'projects';

  showcaseTabs.forEach((tab) => {
    const active = tab.dataset.mode === state.showcaseMode;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', active ? 'true' : 'false');
  });

  worksToolbar.hidden = !isProjects;
  worksGrid.hidden = !isProjects;
  socialGrid.hidden = isProjects;
}

function renderFilters() {
  filterBar.innerHTML = '';
  FILTERS.forEach((filter) => {
    const count = getFilteredProjects(filter.id).length;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `filter-btn${filter.id === state.activeFilter ? ' is-active' : ''}`;
    btn.dataset.filter = filter.id;
    btn.innerHTML = `<span>${filter.label}</span><span class="filter-count">${count}</span>`;
    btn.addEventListener('click', () => {
      if (state.activeFilter === filter.id) return;
      state.activeFilter = filter.id;
      renderFilters();
      renderWorksGrid();
    });
    filterBar.appendChild(btn);
  });
}

function renderWorksGrid() {
  const list = getFilteredProjects(state.activeFilter);
  worksGrid.innerHTML = '';
  countProjectsEl.textContent = String(PROJECTS.length);

  list.forEach((project, idx) => {
    const coverSrc = getProjectFrameUrl(project.id, 0);

    const card = document.createElement('article');
    card.className = 'work-card';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `Open project ${project.title}`);
    card.style.animationDelay = `${idx * 45}ms`;

    card.innerHTML = `
      <div class="work-media">
        <img src="${coverSrc}" alt="${project.title}" loading="${idx < 2 ? 'eager' : 'lazy'}">
      </div>
      <div class="work-info">
        <div class="work-info-left">
          <h3 class="work-title">${project.title}</h3>
          <p class="work-subtitle">${project.subtitle}</p>
        </div>
        <div class="work-meta-right">
          ${project.duration ? `<span class="work-duration">${project.duration}</span>` : ''}
          <span class="work-year">${project.year}</span>
        </div>
      </div>
    `;

    card.addEventListener('click', () => openCase(project.id));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openCase(project.id);
      }
    });

    worksGrid.appendChild(card);
  });
}

function buildSocialViewerItems() {
  return SOCIAL_WORKS.map((item) => ({
    src:
      item.src ||
      (item.plateTheme
        ? generatePlateUrl(item.plateTheme, item.frameIndex || 0)
        : getProjectFrameUrl(item.projectId, item.frameIndex || 0)),
    video: item.video || null,
    title: item.title,
    model: item.model,
    resolution: item.resolution || '2K',
    size: item.size || '2048 \u00d7 1152',
    project: item.projectTitle || 'Social Cut',
    projectId: item.projectId || null,
    postUrl: item.postUrl || null,
    reach: item.reach || item.views || '',
    note: item.note || '',
    prompt: item.prompt,
    references: item.references || []
  }));
}

function createHoverTeaserEl(src, model, prompt) {
  const teaser = document.createElement('div');
  teaser.className = 'frame-teaser';
  teaser.setAttribute('aria-hidden', 'true');

  const blurImg = document.createElement('img');
  blurImg.className = 'frame-blur-img';
  blurImg.src = src;
  blurImg.alt = '';
  blurImg.loading = 'lazy';

  const scrim = document.createElement('div');
  scrim.className = 'frame-scrim';

  const copy = document.createElement('div');
  copy.className = 'frame-teaser-copy';

  const modelEl = document.createElement('span');
  modelEl.className = 'frame-teaser-model';
  modelEl.textContent = model;

  const promptEl = document.createElement('p');
  promptEl.className = 'frame-teaser-prompt';
  promptEl.textContent = prompt;

  copy.appendChild(modelEl);
  copy.appendChild(promptEl);
  teaser.appendChild(blurImg);
  teaser.appendChild(scrim);
  teaser.appendChild(copy);
  return teaser;
}

function renderSocialGrid() {
  socialGrid.innerHTML = '';
  countSocialEl.textContent = String(SOCIAL_WORKS.length);
  const viewerItems = buildSocialViewerItems();

  SOCIAL_WORKS.forEach((work, idx) => {
    const viewerItem = viewerItems[idx];
    const src = viewerItem.src;
    const card = document.createElement('article');
    card.className = 'social-card';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `Inspect social work ${work.title}`);
    card.style.animationDelay = `${idx * 40}ms`;

    const media = document.createElement('div');
    media.className = 'social-media';

    if (work.video) {
      const vid = document.createElement('video');
      vid.className = 'social-preview-video';
      vid.src = work.video;
      vid.poster = src;
      vid.muted = true;
      vid.loop = true;
      vid.playsInline = true;
      vid.preload = 'metadata';
      media.appendChild(vid);
    } else {
      const mainImg = document.createElement('img');
      mainImg.className = 'frame-main-img';
      mainImg.src = src;
      mainImg.alt = work.title;
      mainImg.loading = 'lazy';
      media.appendChild(mainImg);
    }
    media.appendChild(createHoverTeaserEl(src, work.model, work.prompt));

    const info = document.createElement('div');
    info.className = 'social-info';

    const titleRow = document.createElement('div');
    titleRow.className = 'social-title-row';

    const titleEl = document.createElement('h3');
    titleEl.className = 'social-title';
    titleEl.textContent = work.title;
    titleRow.appendChild(titleEl);

    if (work.postUrl) {
      const extLink = document.createElement('a');
      extLink.className = 'social-ext-link';
      extLink.href = work.postUrl;
      extLink.target = '_blank';
      extLink.rel = 'noopener noreferrer';
      extLink.setAttribute('aria-label', `Open ${work.title} post`);
      extLink.title = 'Open original post';
      extLink.textContent = '\u2197';
      extLink.addEventListener('click', (e) => e.stopPropagation());
      titleRow.appendChild(extLink);
    }

    const metrics = document.createElement('div');
    metrics.className = 'social-metrics';
    metrics.innerHTML = `
      <span class="social-platform">${work.platforms}</span>
      <span class="social-views">${work.views}</span>
      ${work.likes ? `<span class="social-likes">${work.likes}</span>` : ''}
      ${work.duration ? `<span class="social-duration">${work.duration}</span>` : ''}
    `;

    info.appendChild(titleRow);
    info.appendChild(metrics);
    card.appendChild(media);
    card.appendChild(info);

    const openThisWork = () => openViewer(viewerItem, 'social');
    card.addEventListener('click', openThisWork);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openThisWork();
      }
    });

    socialGrid.appendChild(card);
  });
}

function renderRecognition() {
  recognitionList.innerHTML = '';
  RECOGNITION.forEach((entry) => {
    const row = document.createElement('div');
    row.className = 'recognition-row';
    row.innerHTML = `
      <span class="recognition-name">${entry.name}</span>
      <span class="recognition-context">${entry.context}</span>
      <span class="recognition-year">${entry.year}</span>
    `;
    recognitionList.appendChild(row);
  });
}

// ============================================================================
// Case Study View + Modular Workflow Chapters + Shot Inspector + pushState
// ============================================================================
function resolveCaseMediaItem(project, frames, spec = {}) {
  const frameIdx = typeof spec.frameIndex === 'number' ? spec.frameIndex : 0;
  const baseNote = (project.frameNotes && project.frameNotes[frameIdx]) || {};
  const src = spec.src || frames[frameIdx] || frames[0] || '';
  return {
    src,
    video: spec.video || null,
    title: spec.title || baseNote.title || `${project.title} Frame ${String(frameIdx + 1).padStart(2, '0')}`,
    model: spec.model || baseNote.model || (project.models ? project.models.join(', ') : project.pipeline),
    resolution: spec.resolution || baseNote.resolution || '2K',
    size: spec.size || baseNote.size || '2048 \u00d7 1152',
    project: project.title,
    projectId: project.id,
    reach: '',
    note: spec.note || baseNote.note || '',
    prompt: spec.prompt || baseNote.prompt || project.description,
    references: spec.references || baseNote.references || []
  };
}

function createCaseMediaNode(item, { eager = false } = {}) {
  if (item.video) {
    const card = document.createElement('div');
    card.className = 'case-video-card';

    const wrap = document.createElement('div');
    wrap.className = 'case-video-wrap';

    const vid = document.createElement('video');
    vid.className = 'case-video';
    vid.src = item.video;
    vid.poster = item.src;
    vid.controls = true;
    vid.playsInline = true;
    vid.preload = 'metadata';
    wrap.appendChild(vid);

    const bar = document.createElement('div');
    bar.className = 'case-video-bar';
    const inspectBtn = document.createElement('button');
    inspectBtn.type = 'button';
    inspectBtn.className = 'case-video-inspect-btn';
    inspectBtn.textContent = 'Inspect prompt \u2197';
    inspectBtn.addEventListener('click', () => {
      vid.pause();
      openViewer(item, 'case');
    });
    bar.appendChild(inspectBtn);

    card.appendChild(wrap);
    card.appendChild(bar);
    return card;
  }

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'case-frame-btn';
  btn.setAttribute('aria-label', `Inspect frame: ${item.title}`);

  const img = document.createElement('img');
  img.className = 'frame-main-img';
  img.src = item.src;
  img.alt = item.title;
  img.loading = eager ? 'eager' : 'lazy';

  btn.appendChild(img);
  btn.appendChild(createHoverTeaserEl(item.src, item.model, item.prompt));
  btn.addEventListener('click', () => openViewer(item, 'case'));
  return btn;
}

function populateCase(project) {
  const idx = PROJECTS.findIndex((p) => p.id === project.id);
  const nextProject = PROJECTS[(idx + 1) % PROJECTS.length];
  const totalStr = String(PROJECTS.length).padStart(2, '0');

  caseCounter.textContent = `${project.index} / ${totalStr}`;
  caseTitle.textContent = project.title;
  caseLeadMuted.textContent = project.leadMuted;
  caseLeadStrong.textContent = project.leadStrong;
  caseDescription.textContent = project.description;

  caseMetaYear.textContent = project.year;
  caseMetaDuration.textContent = project.duration || 'Still Series';
  caseMetaClient.textContent = project.client;
  caseMetaFormat.textContent = project.format;
  caseMetaRole.textContent = project.role;

  if (project.reach) {
    caseMetaReach.textContent = project.reach;
    caseMetaReachRow.hidden = false;
  } else {
    caseMetaReach.textContent = '';
    caseMetaReachRow.hidden = true;
  }

  // Pipeline / Model Stack
  caseModelStack.innerHTML = '';
  const stack = project.models && project.models.length ? project.models : project.pipeline.split(',').map((s) => s.trim());
  stack.forEach((name) => {
    const tag = document.createElement('span');
    tag.className = 'model-tag';
    tag.textContent = name;
    caseModelStack.appendChild(tag);
  });

  caseNextTitle.textContent = nextProject.title;
  caseNextBtn.dataset.nextId = nextProject.id;

  const frames = mediaMap.get(project.id) || [];

  // 1. Full-Width Hero Film / Frame
  caseHeroMedia.innerHTML = '';
  const heroItem = resolveCaseMediaItem(project, frames, {
    frameIndex: typeof project.heroFrameIndex === 'number' ? project.heroFrameIndex : 0,
    video: project.video || null
  });
  caseHeroMedia.appendChild(createCaseMediaNode(heroItem, { eager: true }));

  // 2. Modular Workflow Chapters (01 / 02 / 03, Full-Width & 50/50 Pairs)
  caseGallery.innerHTML = '';
  const chapters =
    project.chapters && project.chapters.length
      ? project.chapters
      : [
          {
            num: '01',
            title: 'Selected Frames',
            note: '',
            layout: 'full',
            items: frames.map((_, i) => ({ frameIndex: i }))
          }
        ];

  chapters.forEach((chapter) => {
    const section = document.createElement('section');
    section.className = 'case-chapter';

    const head = document.createElement('div');
    head.className = 'case-chapter-head';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'case-chapter-title-wrap';
    titleWrap.innerHTML = `<span class="case-chapter-num">${chapter.num}</span><h2 class="case-chapter-title">${chapter.title}</h2>`;
    head.appendChild(titleWrap);

    if (chapter.note) {
      const noteEl = document.createElement('p');
      noteEl.className = 'case-chapter-note';
      noteEl.textContent = chapter.note;
      head.appendChild(noteEl);
    }

    const mediaGrid = document.createElement('div');
    const layoutClass = chapter.layout === 'pair' ? 'is-pair' : 'is-full';
    mediaGrid.className = `case-chapter-media ${layoutClass}`;

    (chapter.items || []).forEach((spec) => {
      const mediaItem = resolveCaseMediaItem(project, frames, spec);
      mediaGrid.appendChild(createCaseMediaNode(mediaItem));
    });

    section.appendChild(head);
    section.appendChild(mediaGrid);
    caseGallery.appendChild(section);
  });
}

function openCase(projectId, opts = {}) {
  const { pushHistory = true, replaceHistory = false } = opts;
  const project = PROJECTS.find((p) => p.id === projectId);
  if (!project) return;

  const wasOpen = Boolean(state.activeCaseId);
  if (!wasOpen) {
    state.savedHomeScrollY = window.scrollY;
  }

  smoothScroll.stop();
  state.activeCaseId = project.id;
  populateCase(project);
  caseOverlay.scrollTop = 0;

  body.classList.add('is-case-open');
  caseOverlay.classList.add('is-open');
  caseOverlay.setAttribute('aria-hidden', 'false');
  updateActiveNav();
  if (dotMatrix) dotMatrix.setPaused(true);

  const targetHash = `#work/${project.id}`;
  if (replaceHistory) {
    history.replaceState({ view: 'case', slug: project.id }, '', targetHash);
  } else if (pushHistory && window.location.hash !== targetHash) {
    history.pushState({ view: 'case', slug: project.id }, '', targetHash);
  }
}

function closeCase(opts = {}) {
  const { syncHistory = true, scrollToId = null } = opts;
  if (!state.activeCaseId) return;

  if (lightbox.classList.contains('is-open')) {
    closeViewer();
  }

  // Pause any videos playing inside case overlay
  caseOverlay.querySelectorAll('video').forEach((v) => v.pause());

  smoothScroll.stop();
  state.activeCaseId = null;
  body.classList.remove('is-case-open');
  caseOverlay.classList.remove('is-open');
  caseOverlay.setAttribute('aria-hidden', 'true');
  updateActiveNav();
  if (dotMatrix) dotMatrix.setPaused(false);

  if (syncHistory) {
    if (scrollToId) {
      history.replaceState({ view: 'home', section: scrollToId }, '', `#${scrollToId}`);
    } else if (window.location.hash.startsWith('#work/')) {
      if (history.state && history.state.view === 'case') {
        history.back();
      } else {
        history.replaceState({ view: 'home' }, '', window.location.pathname);
      }
    }
  }

  requestAnimationFrame(() => {
    if (scrollToId) {
      const target = document.getElementById(scrollToId);
      if (target) {
        const headerEl = document.getElementById('site-header');
        const headerOffset = headerEl ? Math.ceil(headerEl.getBoundingClientRect().height) : 76;
        const targetTop = Math.max(0, Math.round(target.getBoundingClientRect().top + window.scrollY - headerOffset));
        clearNavLock();
        window.scrollTo(0, targetTop);
        setActiveNavLink(scrollToId);
        updateActiveNav();
      }
    } else {
      window.scrollTo(0, state.savedHomeScrollY);
      updateActiveNav();
    }
  });
}

// ============================================================================
// Higgsfield + ChatGPT Floating Shot Inspector (Single-Shot Focus)
// ============================================================================
function setPanelCollapsed(collapsed) {
  state.panelCollapsed = Boolean(collapsed);
  lightbox.classList.toggle('is-panel-collapsed', state.panelCollapsed);
}

function setPromptExpanded(expanded) {
  state.promptExpanded = Boolean(expanded);
  promptClipWrap.classList.toggle('is-expanded', state.promptExpanded);
  promptExpandBtn.setAttribute('aria-expanded', state.promptExpanded ? 'true' : 'false');
  promptExpandLabel.textContent = state.promptExpanded ? 'Show less' : 'See all';
}

function syncPromptOverflow() {
  setPromptExpanded(false);
  promptClipWrap.scrollTop = 0;
  requestAnimationFrame(() => {
    const overflows = inspectorPromptText.scrollHeight > 102;
    promptClipWrap.classList.toggle('is-overflowing', overflows);
    promptExpandBtn.hidden = !overflows;
  });
}

function setDetailsOpen(isOpen) {
  state.detailsOpen = Boolean(isOpen);
  detailsCard.hidden = !state.detailsOpen;
  detailsToggleBtn.setAttribute('aria-expanded', state.detailsOpen ? 'true' : 'false');
}

function unmountLightboxVideo() {
  if (!lightboxVideo) return;
  lightboxVideo.pause();
  lightboxVideo.removeAttribute('src');
  lightboxVideo.remove();
  lightboxVideo = null;
}

function showViewerMedia(src, videoUrl, altText) {
  ambientBgA.src = src;
  if (videoUrl) {
    lightboxImg.hidden = true;
    if (!lightboxVideo) {
      lightboxVideo = document.createElement('video');
      lightboxVideo.className = 'lightbox-video';
      lightboxVideo.id = 'lightbox-video';
      lightboxVideo.controls = true;
      lightboxVideo.playsInline = true;
      lightboxMediaFrame.insertBefore(lightboxVideo, lightboxImg);
    }
    lightboxVideo.muted = false;
    lightboxVideo.src = videoUrl;
    lightboxVideo.poster = src;
    lightboxVideo.play().catch(() => {});
  } else {
    unmountLightboxVideo();
    lightboxImg.hidden = false;
    lightboxImg.src = src;
    lightboxImg.alt = altText || 'Project frame';
  }
}

function renderViewerReferences(item) {
  const refs = Array.isArray(item.references) ? item.references.filter((r) => r && r.src) : [];
  inspectorRefsGrid.innerHTML = '';
  inspectorRefReset.hidden = true;

  if (!refs.length) {
    inspectorRefsSection.hidden = true;
    return;
  }

  inspectorRefsSection.hidden = false;
  refs.forEach((ref, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'inspector-ref-thumb';
    btn.setAttribute('aria-label', `Preview reference ${ref.label || idx + 1}`);

    const img = document.createElement('img');
    img.src = ref.src;
    img.alt = ref.label || `Reference ${idx + 1}`;
    img.loading = 'lazy';
    btn.appendChild(img);

    if (ref.label) {
      const lbl = document.createElement('span');
      lbl.className = 'inspector-ref-label';
      lbl.textContent = ref.label;
      btn.appendChild(lbl);
    }

    btn.addEventListener('click', () => {
      inspectorRefsGrid.querySelectorAll('.inspector-ref-thumb').forEach((el) => el.classList.remove('is-active'));
      btn.classList.add('is-active');
      inspectorRefReset.hidden = false;
      showViewerMedia(ref.src, null, ref.label || item.title);
    });

    inspectorRefsGrid.appendChild(btn);
  });
}

function renderViewerItem(item) {
  if (!item) return;

  showViewerMedia(item.src, item.video, item.title);

  inspectorTitle.textContent = item.title;
  inspectorPromptText.textContent = item.prompt;
  inspectorCopyLabel.textContent = 'Copy';
  inspectorCopyBtn.classList.remove('is-copied');
  syncPromptOverflow();

  detailModel.textContent = item.model;
  detailResolution.textContent = item.resolution || '2K';
  detailSize.textContent = item.size || '2048 \u00d7 1152';
  detailProject.textContent = item.project || 'Social Cut';

  if (item.reach) {
    detailReach.textContent = item.reach;
    detailReachRow.hidden = false;
  } else {
    detailReach.textContent = '';
    detailReachRow.hidden = true;
  }

  if (item.note) {
    inspectorNoteText.textContent = item.note;
    inspectorNoteText.hidden = false;
  } else {
    inspectorNoteText.textContent = '';
    inspectorNoteText.hidden = true;
  }

  renderViewerReferences(item);

  // Context-aware left bottom dock button: Open post / Open project (from Social) vs Copy prompt (inside Case)
  if (state.viewerOrigin === 'social' && item.postUrl) {
    inspectorSecondaryLeft.dataset.action = 'open-post';
    inspectorSecondaryLeft.textContent = 'Open post \u2197';
  } else if (state.viewerOrigin === 'social' && item.projectId) {
    inspectorSecondaryLeft.dataset.action = 'open-project';
    inspectorSecondaryLeft.textContent = 'Open project';
  } else {
    inspectorSecondaryLeft.dataset.action = 'copy-prompt';
    inspectorSecondaryLeft.textContent = 'Copy prompt';
  }
  inspectorSecondaryLeft.classList.remove('is-copied');

  inspectorCopyLink.textContent = 'Copy link';
  inspectorCopyLink.classList.remove('is-copied');
}

function openViewer(item, origin = 'social') {
  if (!item) return;
  state.viewerItem = item;
  state.viewerOrigin = origin;
  setPanelCollapsed(false);
  setDetailsOpen(true);
  renderViewerItem(item);
  body.classList.add('is-lightbox-open');
  lightbox.classList.add('is-open');
  lightbox.setAttribute('aria-hidden', 'false');
  if (dotMatrix) dotMatrix.setPaused(true);
}

function closeViewer() {
  unmountLightboxVideo();
  body.classList.remove('is-lightbox-open');
  lightbox.classList.remove('is-open');
  lightbox.setAttribute('aria-hidden', 'true');
  if (dotMatrix && !state.activeCaseId) dotMatrix.setPaused(false);
}

function initPanelResize() {
  let dragging = false;

  const onPointerMove = (e) => {
    if (!dragging) return;
    const minW = 280;
    const maxW = Math.min(560, Math.floor(window.innerWidth * 0.55));
    const nextWidth = Math.max(minW, Math.min(maxW, window.innerWidth - e.clientX - 14));
    state.inspectorWidth = nextWidth;
    lightbox.style.setProperty('--inspector-width', `${nextWidth}px`);
  };

  const stopDrag = () => {
    if (!dragging) return;
    dragging = false;
    lightbox.classList.remove('is-resizing');
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', stopDrag);
    window.removeEventListener('pointercancel', stopDrag);
  };

  inspectorResizeHandle.addEventListener('pointerdown', (e) => {
    if (window.innerWidth <= 960) return;
    e.preventDefault();
    dragging = true;
    lightbox.classList.add('is-resizing');
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);
  });
}

// ============================================================================
// Section Navigation & Active Scrollspy
// ============================================================================
function setActiveNavLink(activeId) {
  navLinks.forEach((link) => {
    link.classList.toggle('is-active', Boolean(activeId) && link.dataset.scrollTo === activeId);
  });
}

function clearNavLock() {
  state.navLockId = null;
  if (state.navLockTimer) {
    clearTimeout(state.navLockTimer);
    state.navLockTimer = null;
  }
}

function scrollToSection(sectionId) {
  const target = document.getElementById(sectionId);
  if (!target) return;
  const headerEl = document.getElementById('site-header');
  const headerOffset = headerEl ? Math.ceil(headerEl.getBoundingClientRect().height) : 76;
  const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;

  clearNavLock();
  state.navLockId = sectionId;
  setActiveNavLink(sectionId);
  state.navLockTimer = setTimeout(() => {
    clearNavLock();
    updateActiveNav();
  }, 1400);

  smoothScroll.scrollTo(top, () => {
    clearNavLock();
    updateActiveNav();
  });
}

function updateActiveNav() {
  if (state.activeCaseId) {
    setActiveNavLink('works');
    return;
  }

  if (state.navLockId) {
    setActiveNavLink(state.navLockId);
    return;
  }

  const docHeight = document.documentElement.scrollHeight;
  if (docHeight > window.innerHeight + 20 && window.scrollY + window.innerHeight >= docHeight - 48) {
    setActiveNavLink('contact');
    return;
  }

  const scrollPos = window.scrollY + window.innerHeight * 0.35;
  const sections = ['works', 'what-i-do', 'contact'];
  let activeId = null;

  for (const id of sections) {
    const el = document.getElementById(id);
    if (!el) continue;
    const sectionTop = el.getBoundingClientRect().top + window.scrollY;
    if (scrollPos >= sectionTop) {
      activeId = id;
    }
  }

  setActiveNavLink(activeId);
}

// ============================================================================
// Routing & Global Events
// ============================================================================
function handleLocationRoute() {
  const hash = window.location.hash || '';
  if (hash.startsWith('#work/')) {
    const slug = hash.slice(6);
    const exists = PROJECTS.some((p) => p.id === slug);
    if (exists) {
      openCase(slug, { pushHistory: false });
      return;
    }
  }

  if (state.activeCaseId) {
    closeCase({ syncHistory: false });
  }
}

function bindEvents() {
  themeToggle.addEventListener('click', () => {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark', true);
  });

  brandHome.addEventListener('click', () => {
    clearNavLock();
    setActiveNavLink(null);
    if (state.activeCaseId) {
      closeCase({ syncHistory: true });
      requestAnimationFrame(() => smoothScroll.scrollTo(0, updateActiveNav));
    } else {
      smoothScroll.scrollTo(0, updateActiveNav);
    }
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.dataset.scrollTo;
      if (!targetId) return;
      e.preventDefault();
      if (state.activeCaseId) {
        closeCase({ syncHistory: true, scrollToId: targetId });
      } else {
        scrollToSection(targetId);
      }
    });
  });

  showcaseTabs.forEach((tab) => {
    tab.addEventListener('click', () => setShowcaseMode(tab.dataset.mode));
  });

  caseBackTop.addEventListener('click', () => closeCase({ syncHistory: true, scrollToId: 'works' }));
  caseBackBottom.addEventListener('click', () => closeCase({ syncHistory: true, scrollToId: 'works' }));

  caseNextBtn.addEventListener('click', () => {
    const nextId = caseNextBtn.dataset.nextId;
    if (nextId) {
      openCase(nextId, { pushHistory: false, replaceHistory: true });
    }
  });

  panelSidebarToggle.addEventListener('click', () => setPanelCollapsed(true));
  stageExpandPanel.addEventListener('click', () => setPanelCollapsed(false));

  promptExpandBtn.addEventListener('click', () => {
    setPromptExpanded(!state.promptExpanded);
  });

  detailsToggleBtn.addEventListener('click', () => {
    setDetailsOpen(!state.detailsOpen);
  });

  inspectorCopyBtn.addEventListener('click', () => {
    if (state.viewerItem && state.viewerItem.prompt) {
      copyText(state.viewerItem.prompt, inspectorCopyBtn, 'Copy');
    }
  });

  inspectorRefReset.addEventListener('click', () => {
    const item = state.viewerItem;
    if (!item) return;
    inspectorRefsGrid.querySelectorAll('.inspector-ref-thumb').forEach((el) => el.classList.remove('is-active'));
    inspectorRefReset.hidden = true;
    showViewerMedia(item.src, item.video, item.title);
  });

  inspectorSecondaryLeft.addEventListener('click', () => {
    const item = state.viewerItem;
    if (!item) return;
    if (inspectorSecondaryLeft.dataset.action === 'open-post' && item.postUrl) {
      window.open(item.postUrl, '_blank', 'noopener,noreferrer');
    } else if (inspectorSecondaryLeft.dataset.action === 'open-project' && item.projectId) {
      closeViewer();
      openCase(item.projectId);
    } else if (item.prompt) {
      copyText(item.prompt, inspectorSecondaryLeft, 'Copy prompt');
    }
  });

  inspectorCopyLink.addEventListener('click', () => {
    const item = state.viewerItem;
    const shareUrl =
      item && item.projectId
        ? `${window.location.origin}${window.location.pathname}#work/${item.projectId}`
        : window.location.href;
    copyText(shareUrl, inspectorCopyLink, 'Copy link');
  });

  stageCloseBtn.addEventListener('click', closeViewer);
  lightboxClose.addEventListener('click', closeViewer);
  lightboxStage.addEventListener('click', (e) => {
    if (e.target === lightboxStage) closeViewer();
  });

  initPanelResize();

  copyButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.dataset.copy;
      if (value) copyText(value, btn, 'Copy');
    });
  });

  window.addEventListener('popstate', handleLocationRoute);
  window.addEventListener('hashchange', handleLocationRoute);
  window.addEventListener('scroll', updateActiveNav, { passive: true });
  window.addEventListener('wheel', clearNavLock, { passive: true });
  window.addEventListener('touchstart', clearNavLock, { passive: true });
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key)) {
      clearNavLock();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox.classList.contains('is-open')) {
        closeViewer();
      } else if (state.activeCaseId) {
        closeCase({ syncHistory: true });
      }
      return;
    }

    if (lightbox.classList.contains('is-open')) {
      if ((e.key === 'i' || e.key === 'I') && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setPanelCollapsed(!state.panelCollapsed);
      }
    }
  });
}

// ============================================================================
// Bootstrap
// ============================================================================
function boot() {
  applyTheme(state.theme, false);
  dotMatrix = new DotMatrixEngine(dotCanvas, heroSection, heroReelViewport);
  initHeroReel();
  renderFilters();
  renderWorksGrid();
  renderSocialGrid();
  renderRecognition();
  setShowcaseMode('projects');
  bindEvents();
  handleLocationRoute();
  updateActiveNav();
}

boot();
