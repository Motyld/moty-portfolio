import { FILTERS, HERO_REEL, PROJECTS, RECOGNITION, SOCIAL_WORKS } from './data.js?v=20261229a';
import { ParticleShowreel } from './particle-showreel.js?v=20261229a';

// ============================================================================
// DOM References
// ============================================================================
const body = document.body;
const heroSection = document.getElementById('top');
const heroParticleCanvas = document.getElementById('hero-particle-canvas');
const brandHome = document.getElementById('brand-home');
const navLinks = Array.from(document.querySelectorAll('[data-scroll-to]'));

const heroReelViewport = document.getElementById('hero-reel-viewport');
const reelImgA = document.getElementById('reel-img-a');
const reelImgB = document.getElementById('reel-img-b');
let reelVideo = null;
const reelCaptionTitle = document.getElementById('reel-caption-title');
const reelCaptionMeta = document.getElementById('reel-caption-meta');
const reelCaptionCounter = document.getElementById('reel-caption-counter');
const reelOpenBtn = document.getElementById('reel-open-btn');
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
const lightboxClose = document.getElementById('lightbox-close');
const lightboxStage = document.getElementById('lightbox-stage');
const lightboxMediaFrame = document.getElementById('lightbox-media-frame');
const lightboxCaption = document.getElementById('lightbox-caption');
const lightboxPromptBlock = document.getElementById('lightbox-prompt-block');
const lightboxImg = document.getElementById('lightbox-img');
let lightboxVideo = null;
const inspectorTitle = document.getElementById('inspector-title');
const inspectorSpecsLine = document.getElementById('inspector-specs-line');
const promptClipWrap = document.getElementById('prompt-clip-wrap');
const inspectorPromptText = document.getElementById('inspector-prompt-text');
const promptExpandBtn = document.getElementById('prompt-expand-btn');
const promptExpandLabel = document.getElementById('prompt-expand-label');
const inspectorCopyBtn = document.getElementById('inspector-copy-btn');
const inspectorNoteText = document.getElementById('inspector-note-text');
const inspectorRefsSection = document.getElementById('inspector-refs-section');
const inspectorRefsGrid = document.getElementById('inspector-refs-grid');
const inspectorRefReset = document.getElementById('inspector-ref-reset');
const inspectorOpenProject = document.getElementById('inspector-open-project');
const inspectorExtLinks = document.getElementById('inspector-ext-links');
const inspectorCopyLink = document.getElementById('inspector-copy-link');
const inspectorRequestSimilar = document.getElementById('inspector-request-similar');

const copyButtons = Array.from(document.querySelectorAll('.copy-btn'));
const contactLinks = Array.from(document.querySelectorAll('#contact a[href]'));

// ============================================================================
// Application State
// ============================================================================
const mediaMap = new Map(PROJECTS.map((p) => [p.id, Array.isArray(p.realFrames) ? p.realFrames : []]));

const state = {
  showcaseMode: 'projects',
  activeFilter: 'all',
  activeCaseId: null,
  savedHomeScrollY: 0,
  reelIndex: 0,
  reelUsingA: true,
  reelTimer: null,
  viewerItem: null,
  activeViewerMeta: null,
  viewerOrigin: 'social',
  promptExpanded: false,
  navLockId: null,
  navLockTimer: null
};

let particleReel = null;

// ============================================================================
// Fault-Tolerant Analytics (Microsoft Clarity Custom Events & Tags)
// ============================================================================
const CASE_EVENT_SLUGS = {
  'ash-and-yellow': 'ash_yellow',
  'higgsfield-prompt-battle': 'prompt_battle',
  'muse-video-2-acting-study': 'muse'
};

function getCaseEventSlug(projectId) {
  if (CASE_EVENT_SLUGS[projectId]) return CASE_EVENT_SLUGS[projectId];
  return String(projectId || 'unknown')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function detectPostPlatform(label, url) {
  const src = `${label || ''} ${url || ''}`.toLowerCase();
  if (src.includes('instagram')) return 'instagram';
  if (src.includes('youtube') || src.includes('youtu.be')) return 'youtube';
  if (src.includes('tiktok')) return 'tiktok';
  if (src.includes('x.com') || src.includes('twitter')) return 'x';
  if (src.includes('higgsfield')) return 'higgsfield';
  return String(label || 'external')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '') || 'external';
}

function detectContactChannel(href) {
  const val = String(href || '').toLowerCase();
  if (val.startsWith('mailto:')) return 'email';
  if (val.includes('x.com') || val.includes('twitter.com')) return 'x';
  if (val.includes('instagram.com')) return 'instagram';
  if (val.includes('youtube.com') || val.includes('youtu.be')) return 'youtube';
  if (val.includes('t.me') || val.includes('telegram')) return 'telegram';
  return 'other';
}

function trackEvent(eventName, tags) {
  try {
    if (typeof window.clarity !== 'function') return;
    if (tags && typeof tags === 'object') {
      Object.entries(tags).forEach(([key, val]) => {
        if (val !== undefined && val !== null && val !== '') {
          window.clarity('set', String(key), String(val));
        }
      });
    }
    window.clarity('event', String(eventName));
  } catch (_) {}
}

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
async function copyText(text, btn, defaultLabel = 'Copy', copiedLabel = 'Copied') {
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
    labelEl.textContent = copiedLabel;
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
      trackEvent('hero_slide_click', { hero_slide_title: entry.caption });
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

function applyReelImageOpacity(alpha) {
  if (!particleReel || !particleReel.isEnabled()) {
    reelImgA.style.opacity = '';
    reelImgB.style.opacity = '';
    return;
  }
  const activeImg = state.reelUsingA ? reelImgA : reelImgB;
  const inactiveImg = state.reelUsingA ? reelImgB : reelImgA;
  activeImg.style.opacity = String(alpha);
  inactiveImg.style.opacity = '0';
}

function showReelFrame(nextIdx) {
  const count = HERO_REEL.length;
  const idx = ((nextIdx % count) + count) % count;
  if (idx === state.reelIndex && !HERO_REEL[idx]?.video) return;
  state.reelIndex = idx;

  const entry = HERO_REEL[idx];
  const stillSrc = getProjectFrameUrl(entry.projectId, entry.frameIndex);

  const swapDomImages = () => {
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

    if (particleReel && particleReel.isEnabled()) {
      incoming.style.opacity = String(particleReel.imgAlpha);
      outgoing.style.opacity = '0';
    } else {
      incoming.style.opacity = '';
      outgoing.style.opacity = '';
    }
  };

  if (entry.video) {
    mountReelVideo(entry.video, stillSrc);
    reelImgA.classList.remove('is-current');
    reelImgB.classList.remove('is-current');
  } else if (particleReel && particleReel.isEnabled()) {
    const morphed = particleReel.transitionTo(idx, swapDomImages);
    if (!morphed) swapDomImages();
  } else {
    swapDomImages();
  }

  reelCaptionTitle.textContent = entry.caption;
  reelCaptionMeta.textContent = entry.meta;
  if (reelCaptionCounter) {
    reelCaptionCounter.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
  }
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
    if (!state.activeCaseId && !lightbox.classList.contains('is-open') && !document.hidden) {
      showReelFrame(state.reelIndex + 1);
    }
  }, 6500);
}

function initHeroReel() {
  const first = HERO_REEL[0];
  const firstStill = getProjectFrameUrl(first.projectId, first.frameIndex);
  if (first.video) {
    mountReelVideo(first.video, firstStill);
    reelImgA.classList.remove('is-current');
    reelImgB.classList.remove('is-current');
  } else {
    unmountReelVideo();
    reelImgA.src = firstStill;
    reelImgA.alt = first.caption;
    reelImgA.classList.add('is-current');
    reelImgB.classList.remove('is-current');
  }

  reelCaptionTitle.textContent = first.caption;
  reelCaptionMeta.textContent = first.meta;
  if (reelCaptionCounter) {
    reelCaptionCounter.textContent = `01 / ${String(HERO_REEL.length).padStart(2, '0')}`;
  }
  state.reelUsingA = true;
  if (particleReel) {
    particleReel.setCurrentSlide(0);
    applyReelImageOpacity(particleReel.imgAlpha);
  }
  renderReelIndicators();
  restartReelTimer();

  const openCurrentReelProject = () => {
    const entry = HERO_REEL[state.reelIndex];
    if (entry) {
      trackEvent('hero_slide_click', { hero_slide_title: entry.caption });
      openCase(entry.projectId);
    }
  };

  heroReelViewport.addEventListener('click', openCurrentReelProject);
  if (reelOpenBtn) {
    reelOpenBtn.addEventListener('click', openCurrentReelProject);
  }
  heroReelViewport.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openCurrentReelProject();
    }
  });
}

// ============================================================================
// Card Preview Video Playback Controller (Desktop Hover + Touch Autoplay)
// ============================================================================
const hoverDesktopMql = window.matchMedia('(hover: hover) and (pointer: fine)');
const touchNoHoverMql = window.matchMedia('(hover: none), (pointer: coarse)');
const cardPreviewEntries = new Map();

function isTouchPreviewMode() {
  return touchNoHoverMql.matches || !hoverDesktopMql.matches;
}

function isDesktopHoverMode() {
  return hoverDesktopMql.matches && !touchNoHoverMql.matches;
}

function isCardPreviewBlocked() {
  return Boolean(state.activeCaseId) || lightbox.classList.contains('is-open') || document.hidden;
}

function isCardVisibleInGrid(card) {
  return Boolean(card && card.isConnected && !card.closest('[hidden]'));
}

function resetCardVideoToStart(video) {
  if (!video) return;
  try {
    if (video.currentTime !== 0) {
      video.currentTime = 0;
    }
  } catch (_) {}
}

function pauseCardPreviewEntry(entry, { reset = false } = {}) {
  if (!entry) return;
  entry.playToken += 1;
  entry.video.pause();
  if (reset) {
    resetCardVideoToStart(entry.video);
  }
}

function playCardPreviewEntry(entry) {
  if (!entry || isCardPreviewBlocked() || !isCardVisibleInGrid(entry.card)) return;
  const video = entry.video;
  video.muted = true;
  video.playsInline = true;
  const token = ++entry.playToken;

  let playPromise;
  try {
    playPromise = video.play();
  } catch (_) {
    return;
  }

  if (playPromise && typeof playPromise.then === 'function') {
    playPromise
      .then(() => {
        const stillValid =
          entry.playToken === token &&
          !isCardPreviewBlocked() &&
          isCardVisibleInGrid(entry.card) &&
          (isTouchPreviewMode() ? entry.isIntersecting : entry.isHovered);
        if (!stillValid) {
          video.pause();
          if (isDesktopHoverMode()) {
            resetCardVideoToStart(video);
          }
        }
      })
      .catch(() => {});
  }
}

function pauseAllCardPreviewVideos({ resetOnDesktop = false } = {}) {
  const shouldReset = resetOnDesktop && isDesktopHoverMode();
  cardPreviewEntries.forEach((entry) => {
    if (shouldReset) entry.isHovered = false;
    pauseCardPreviewEntry(entry, { reset: shouldReset });
  });
}

const cardPreviewObserver =
  typeof IntersectionObserver !== 'undefined'
    ? new IntersectionObserver(
        (ioEntries) => {
          ioEntries.forEach((ioEntry) => {
            const entry = cardPreviewEntries.get(ioEntry.target);
            if (!entry) return;
            entry.isIntersecting = Boolean(ioEntry.isIntersecting && ioEntry.intersectionRatio >= 0.35);
            if (!isTouchPreviewMode()) return;
            if (entry.isIntersecting && !isCardPreviewBlocked() && isCardVisibleInGrid(entry.card)) {
              playCardPreviewEntry(entry);
            } else {
              pauseCardPreviewEntry(entry, { reset: false });
            }
          });
        },
        { threshold: [0, 0.35, 0.6] }
      )
    : null;

function unregisterContainerCardPreviews(container) {
  if (!container) return;
  cardPreviewEntries.forEach((entry, card) => {
    if (container.contains(card) || !card.isConnected) {
      pauseCardPreviewEntry(entry, { reset: false });
      if (cardPreviewObserver) cardPreviewObserver.unobserve(card);
      cardPreviewEntries.delete(card);
    }
  });
}

function getProjectPreviewVideo(project) {
  if (!project) return null;
  if (project.video) return project.video;

  if (Array.isArray(project.chapters)) {
    const chapterVideos = [];
    project.chapters.forEach((chapter) => {
      (chapter.items || []).forEach((item) => {
        if (item && item.video) chapterVideos.push(item.video);
      });
      (chapter.pairItems || []).forEach((item) => {
        if (item && item.video) chapterVideos.push(item.video);
      });
    });
    const preferredChapterVideo = chapterVideos.find((src) => !/previz/i.test(src));
    if (preferredChapterVideo) return preferredChapterVideo;
    if (chapterVideos.length) return chapterVideos[0];
  }

  if (Array.isArray(project.frameNotes)) {
    const noteVideos = project.frameNotes.map((n) => n && n.video).filter(Boolean);
    const preferredNoteVideo = noteVideos.find((src) => !/previz/i.test(src));
    if (preferredNoteVideo) return preferredNoteVideo;
    if (noteVideos.length) return noteVideos[0];
  }

  return null;
}

const CARD_PREVIEW_CROP_RULES = [
  { match: 'moto-35mm-battle.mp4', scale: 1.095, origin: '22% 44%', objectPosition: 'center top' },
  { match: 'ash-film.mp4', scale: 1.03, origin: '50% 50%' },
  { match: 'muse-p3-fire.mp4', scale: 1.02, origin: '50% 50%' }
];

function getCardPreviewCrop(videoSrc) {
  const src = String(videoSrc || '');
  const matched = CARD_PREVIEW_CROP_RULES.find((rule) => src.includes(rule.match));
  return matched || { scale: 1.01, origin: '50% 50%' };
}

function createCardPreviewVideo({ videoSrc, posterSrc, className }) {
  const video = document.createElement('video');
  video.className = className;
  video.src = videoSrc;
  if (posterSrc) video.poster = posterSrc;
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.controls = false;
  video.preload = 'metadata';
  video.disablePictureInPicture = true;
  video.tabIndex = -1;
  video.setAttribute('muted', '');
  video.setAttribute('playsinline', '');
  video.setAttribute('loop', '');
  video.setAttribute('preload', 'metadata');
  video.setAttribute('aria-hidden', 'true');

  const crop = getCardPreviewCrop(videoSrc);
  video.dataset.cropScale = String(crop.scale);
  video.style.setProperty('--media-crop-scale', String(crop.scale));
  video.style.setProperty('--media-crop-origin', crop.origin);
  if (crop.objectPosition) {
    video.style.objectPosition = crop.objectPosition;
  }

  if (className === 'work-preview-video') {
    video.addEventListener('loadedmetadata', () => {
      if (video.videoWidth && video.videoHeight && video.videoWidth / video.videoHeight < 1.3) {
        video.style.objectPosition = 'center top';
      }
    });
  }
  return video;
}

function registerCardPreviewVideo(card, video) {
  const entry = {
    card,
    video,
    isHovered: false,
    isIntersecting: false,
    playToken: 0
  };
  cardPreviewEntries.set(card, entry);

  const onHoverStart = (e) => {
    if (e && e.pointerType === 'touch') return;
    if (!isDesktopHoverMode()) return;
    if (entry.isHovered && !video.paused) return;
    entry.isHovered = true;
    playCardPreviewEntry(entry);
  };

  const onHoverEnd = (e) => {
    if (e && e.pointerType === 'touch') return;
    if (!isDesktopHoverMode()) return;
    entry.isHovered = false;
    pauseCardPreviewEntry(entry, { reset: true });
  };

  card.addEventListener('pointerenter', onHoverStart);
  card.addEventListener('mouseenter', onHoverStart);
  card.addEventListener('pointerleave', onHoverEnd);
  card.addEventListener('mouseleave', onHoverEnd);

  if (cardPreviewObserver) {
    cardPreviewObserver.observe(card);
  }
}

function refreshCardPreviewPlayback() {
  if (isCardPreviewBlocked()) {
    pauseAllCardPreviewVideos({ resetOnDesktop: false });
    return;
  }

  if (isTouchPreviewMode()) {
    cardPreviewEntries.forEach((entry) => {
      entry.isHovered = false;
      if (!isCardVisibleInGrid(entry.card)) {
        entry.isIntersecting = false;
        pauseCardPreviewEntry(entry, { reset: false });
        return;
      }
      if (cardPreviewObserver) {
        cardPreviewObserver.unobserve(entry.card);
        cardPreviewObserver.observe(entry.card);
      } else {
        playCardPreviewEntry(entry);
      }
    });
    return;
  }

  cardPreviewEntries.forEach((entry) => {
    if (!isCardVisibleInGrid(entry.card) || !entry.isHovered) {
      entry.isHovered = false;
      pauseCardPreviewEntry(entry, { reset: true });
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
  refreshCardPreviewPlayback();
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
  unregisterContainerCardPreviews(worksGrid);
  worksGrid.innerHTML = '';
  countProjectsEl.textContent = String(PROJECTS.length);

  list.forEach((project, idx) => {
    const coverSrc = getProjectFrameUrl(project.id, 0);
    const previewVideoSrc = getProjectPreviewVideo(project);

    const card = document.createElement('article');
    card.className = 'work-card';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `Open project ${project.title}`);
    card.style.animationDelay = `${idx * 45}ms`;

    const media = document.createElement('div');
    media.className = 'work-media';

    let previewVideo = null;
    if (previewVideoSrc) {
      previewVideo = createCardPreviewVideo({
        videoSrc: previewVideoSrc,
        posterSrc: coverSrc,
        className: 'work-preview-video'
      });
      media.appendChild(previewVideo);
    } else {
      const img = document.createElement('img');
      img.src = coverSrc;
      img.alt = project.title;
      img.loading = idx < 2 ? 'eager' : 'lazy';
      media.appendChild(img);
    }

    const info = document.createElement('div');
    info.className = 'work-info';
    info.innerHTML = `
      <div class="work-info-left">
        <h3 class="work-title">${project.title}</h3>
        <p class="work-subtitle">${project.subtitle}</p>
      </div>
      <div class="work-meta-right">
        ${project.duration ? `<span class="work-duration">${project.duration}</span>` : ''}
        <span class="work-year">${project.year}</span>
      </div>
    `;

    card.appendChild(media);
    card.appendChild(info);

    if (previewVideo) {
      registerCardPreviewVideo(card, previewVideo);
    }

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

function normalizeLinks(item) {
  if (Array.isArray(item.links) && item.links.length) {
    return item.links.filter((l) => l && l.url);
  }
  if (item.postUrl) {
    return [{ label: 'Original post', url: item.postUrl }];
  }
  return [];
}

function parseSizeString(sizeStr) {
  if (!sizeStr || typeof sizeStr !== 'string') return null;
  const match = sizeStr.match(/(\d+)\s*[×xX]\s*(\d+)/);
  if (!match) return null;
  const width = Number(match[1]);
  const height = Number(match[2]);
  if (!width || !height) return null;
  return { width, height };
}

function formatPixelSize(width, height) {
  if (!width || !height) return '';
  return `${width}\u00d7${height}`;
}

function buildSocialViewerItems() {
  return SOCIAL_WORKS.map((item) => ({
    src: item.src || getProjectFrameUrl(item.projectId, item.frameIndex || 0),
    video: item.video || null,
    title: item.title,
    model: item.model,
    size: item.size || '720\u00d71280',
    project: item.projectTitle || '2D Anime Shorts',
    projectId: item.projectId || null,
    links: normalizeLinks(item),
    reach: item.reach || item.views || '',
    note: item.note || '',
    prompt: item.prompt || '',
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
  copy.appendChild(modelEl);

  if (prompt && String(prompt).trim()) {
    const promptEl = document.createElement('p');
    promptEl.className = 'frame-teaser-prompt';
    promptEl.textContent = prompt;
    copy.appendChild(promptEl);
  }

  teaser.appendChild(blurImg);
  teaser.appendChild(scrim);
  teaser.appendChild(copy);
  return teaser;
}

function renderSocialGrid() {
  unregisterContainerCardPreviews(socialGrid);
  socialGrid.innerHTML = '';
  countSocialEl.textContent = String(SOCIAL_WORKS.length);
  const viewerItems = buildSocialViewerItems();

  SOCIAL_WORKS.forEach((work, idx) => {
    const viewerItem = viewerItems[idx];
    const src = viewerItem.src;
    const previewVideoSrc = work.video || viewerItem.video || null;
    const card = document.createElement('article');
    card.className = 'social-card';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `Inspect social work ${work.title}`);
    card.style.animationDelay = `${idx * 40}ms`;

    const media = document.createElement('div');
    media.className = 'social-media';

    let previewVideo = null;
    if (previewVideoSrc) {
      previewVideo = createCardPreviewVideo({
        videoSrc: previewVideoSrc,
        posterSrc: src,
        className: 'social-preview-video'
      });
      media.appendChild(previewVideo);
    } else {
      const mainImg = document.createElement('img');
      mainImg.className = 'frame-main-img';
      mainImg.src = src;
      mainImg.alt = work.title;
      mainImg.loading = 'lazy';
      media.appendChild(mainImg);
      media.appendChild(createHoverTeaserEl(src, work.model, work.prompt));
    }

    const info = document.createElement('div');
    info.className = 'social-info';

    const titleRow = document.createElement('div');
    titleRow.className = 'social-title-row';

    const titleEl = document.createElement('h3');
    titleEl.className = 'social-title';
    titleEl.textContent = work.title;
    titleRow.appendChild(titleEl);

    const primaryLink = viewerItem.links[0];
    if (primaryLink && primaryLink.url) {
      const extLink = document.createElement('a');
      extLink.className = 'social-ext-link';
      extLink.href = primaryLink.url;
      extLink.target = '_blank';
      extLink.rel = 'noopener noreferrer';
      extLink.setAttribute('aria-label', `Watch ${work.title} on ${primaryLink.label}`);
      extLink.title = `Watch on ${primaryLink.label}`;
      extLink.textContent = '\u2197';
      extLink.addEventListener('click', (e) => {
        e.stopPropagation();
        trackEvent('external_post_click', {
          post_platform: detectPostPlatform(primaryLink.label, primaryLink.url),
          post_project: work.title || viewerItem.project || ''
        });
      });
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

    if (previewVideo) {
      registerCardPreviewVideo(card, previewVideo);
    }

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
  const resolvedPrompt =
    spec.prompt !== undefined
      ? spec.prompt
      : baseNote.prompt !== undefined
        ? baseNote.prompt
        : '';
  return {
    src,
    video: spec.video || baseNote.video || null,
    contain: Boolean(spec.contain || baseNote.contain),
    title: spec.title || baseNote.title || `${project.title} Frame ${String(frameIdx + 1).padStart(2, '0')}`,
    model: spec.model || baseNote.model || (project.models ? project.models.join(', ') : project.pipeline),
    size: spec.size || baseNote.size || '1280\u00d7720',
    project: project.title,
    projectId: project.id,
    links: normalizeLinks(spec.links ? spec : baseNote.links ? baseNote : project),
    reach: spec.reach || baseNote.reach || '',
    note: spec.note || baseNote.note || '',
    prompt: resolvedPrompt || '',
    references: spec.references || baseNote.references || []
  };
}

function createCaseMediaNode(item, { eager = false } = {}) {
  const parsedSize = parseSizeString(item.size);

  if (item.video) {
    const card = document.createElement('div');
    card.className = 'case-video-card';
    if (parsedSize) {
      card.style.setProperty('--media-natural-w', `${parsedSize.width}px`);
      card.style.setProperty('--media-natural-h', `${parsedSize.height}px`);
    }

    const wrap = document.createElement('div');
    wrap.className = 'case-video-wrap';

    const vid = document.createElement('video');
    vid.className = `case-video${item.contain ? ' is-contain' : ''}`;
    vid.src = item.video;
    vid.poster = item.src;
    vid.controls = true;
    vid.playsInline = true;
    vid.preload = 'metadata';
    if (parsedSize) {
      vid.style.aspectRatio = `${parsedSize.width} / ${parsedSize.height}`;
    }
    vid.addEventListener('loadedmetadata', () => {
      if (vid.videoWidth && vid.videoHeight) {
        card.style.setProperty('--media-natural-w', `${vid.videoWidth}px`);
        card.style.setProperty('--media-natural-h', `${vid.videoHeight}px`);
        vid.style.aspectRatio = `${vid.videoWidth} / ${vid.videoHeight}`;
      }
    });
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
  if (parsedSize) {
    btn.style.setProperty('--media-natural-w', `${parsedSize.width}px`);
  }

  const img = document.createElement('img');
  img.className = 'frame-main-img';
  img.src = item.src;
  img.alt = item.title;
  img.loading = eager ? 'eager' : 'lazy';
  img.addEventListener('load', () => {
    if (img.naturalWidth) {
      btn.style.setProperty('--media-natural-w', `${img.naturalWidth}px`);
    }
  });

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
  if (project.hideHeroMedia) {
    caseHeroMedia.hidden = true;
  } else {
    caseHeroMedia.hidden = false;
    const heroItem = resolveCaseMediaItem(project, frames, {
      frameIndex: typeof project.heroFrameIndex === 'number' ? project.heroFrameIndex : 0,
      video: project.video || null
    });
    caseHeroMedia.appendChild(createCaseMediaNode(heroItem, { eager: true }));
  }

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

    if (Array.isArray(chapter.pairItems) && chapter.pairItems.length) {
      const pairGrid = document.createElement('div');
      pairGrid.className = 'case-chapter-media is-pair';
      chapter.pairItems.forEach((spec) => {
        const mediaItem = resolveCaseMediaItem(project, frames, spec);
        pairGrid.appendChild(createCaseMediaNode(mediaItem));
      });
      section.appendChild(pairGrid);
    }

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
  pauseAllCardPreviewVideos({ resetOnDesktop: true });
  populateCase(project);
  caseOverlay.scrollTop = 0;

  body.classList.add('is-case-open');
  caseOverlay.classList.add('is-open');
  caseOverlay.setAttribute('aria-hidden', 'false');
  updateActiveNav();
  if (particleReel) particleReel.setPaused(true);

  trackEvent('case_open', { case_id: project.id, case_title: project.title });
  trackEvent(`case_open_${getCaseEventSlug(project.id)}`);

  const targetHash = `#work/${project.id}`;
  if (replaceHistory) {
    history.replaceState({ view: 'case', slug: project.id }, '', targetHash);
  } else if (pushHistory && window.location.hash !== targetHash) {
    history.pushState({ view: 'case', slug: project.id }, '', targetHash);
  }
}

function getLayoutTop(el) {
  let y = 0;
  let cur = el;
  while (cur) {
    y += cur.offsetTop;
    cur = cur.offsetParent;
  }
  return y;
}

function computeSectionScrollTop(target) {
  const headerEl = document.getElementById('site-header');
  const headerHeight = headerEl ? Math.ceil(headerEl.getBoundingClientRect().height) : 76;
  const sectionTop = getLayoutTop(target);
  const kicker = target.querySelector('.section-kicker');
  let scrollTop = Math.max(0, Math.round(sectionTop - headerHeight - 16));
  if (kicker) {
    const maxTopForKicker = Math.max(0, Math.round(getLayoutTop(kicker) - headerHeight - 16));
    scrollTop = Math.min(scrollTop, maxTopForKicker);
  }
  return scrollTop;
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
  if (particleReel) particleReel.setPaused(false);
  refreshCardPreviewPlayback();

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

  const applyReturnScroll = () => {
    if (scrollToId) {
      const target = document.getElementById(scrollToId);
      if (target) {
        const targetTop = computeSectionScrollTop(target);
        clearNavLock();
        window.scrollTo(0, targetTop);
        setActiveNavLink(scrollToId);
        updateActiveNav();
      }
    } else {
      window.scrollTo(0, state.savedHomeScrollY);
      updateActiveNav();
    }
  };

  applyReturnScroll();
  requestAnimationFrame(applyReturnScroll);
}

// ============================================================================
// Pure Black Cinema Shot Viewer (Full Frame + Editorial Caption Below)
// ============================================================================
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
    const overflows = inspectorPromptText.scrollHeight > 72;
    promptClipWrap.classList.toggle('is-overflowing', overflows);
    promptExpandBtn.hidden = !overflows;
  });
}

function unmountLightboxVideo() {
  if (!lightboxVideo) return;
  lightboxVideo.pause();
  lightboxVideo.removeAttribute('src');
  lightboxVideo.remove();
  lightboxVideo = null;
}

function syncLightboxCaptionWidth() {
  if (!lightbox.classList.contains('is-open') && !state.activeViewerMeta) return;
  const activeEl = lightboxVideo || lightboxImg;
  if (!activeEl) return;

  let natW = 0;
  let natH = 0;
  if (lightboxVideo) {
    natW = lightboxVideo.videoWidth || 0;
    natH = lightboxVideo.videoHeight || 0;
  } else {
    natW = lightboxImg.naturalWidth || 0;
    natH = lightboxImg.naturalHeight || 0;
  }

  const parsed = parseSizeString(state.activeViewerMeta && state.activeViewerMeta.size);
  if ((!natW || !natH) && parsed) {
    natW = parsed.width;
    natH = parsed.height;
  }

  if (natW && natH) {
    lightboxMediaFrame.style.setProperty('--lightbox-natural-w', `${natW}px`);
    lightboxMediaFrame.style.setProperty('--lightbox-natural-h', `${natH}px`);
    activeEl.style.aspectRatio = `${natW} / ${natH}`;
  }

  const rect = activeEl.getBoundingClientRect();
  let targetW = rect.width;

  if (!targetW && natW && natH) {
    const mobile = window.innerWidth <= 960;
    const gutter = mobile ? 16 : Math.max(20, Math.min(48, window.innerWidth * 0.03));
    const maxW = Math.min(window.innerWidth - gutter * 2, natW);
    const maxH = Math.min(window.innerHeight - (mobile ? 170 : 280), natH);
    const scale = Math.min(maxW / natW, maxH / natH, 1);
    targetW = natW * scale;
  }

  if (targetW > 0 && lightboxCaption) {
    lightboxCaption.style.setProperty('--lightbox-caption-w', `${targetW}px`);
    lightboxCaption.style.width = `${targetW}px`;
  }

  if (lightboxPromptBlock && !lightboxPromptBlock.hidden) {
    syncPromptOverflow();
  }
}

function showViewerMedia(src, videoUrl, altText, sizeHint = '') {
  const parsed = parseSizeString(sizeHint);
  if (parsed) {
    lightboxMediaFrame.style.setProperty('--lightbox-natural-w', `${parsed.width}px`);
    lightboxMediaFrame.style.setProperty('--lightbox-natural-h', `${parsed.height}px`);
  }

  if (videoUrl) {
    lightboxImg.hidden = true;
    if (!lightboxVideo) {
      lightboxVideo = document.createElement('video');
      lightboxVideo.className = 'lightbox-video';
      lightboxVideo.id = 'lightbox-video';
      lightboxVideo.controls = true;
      lightboxVideo.playsInline = true;
      lightboxVideo.addEventListener('loadedmetadata', () => {
        syncLightboxCaptionWidth();
      });
      lightboxMediaFrame.insertBefore(lightboxVideo, lightboxImg);
    }
    if (parsed) {
      lightboxVideo.style.aspectRatio = `${parsed.width} / ${parsed.height}`;
    } else {
      lightboxVideo.style.aspectRatio = '';
    }
    lightboxVideo.muted = false;
    lightboxVideo.src = videoUrl;
    lightboxVideo.poster = src;
    lightboxVideo.play().catch(() => {});
  } else {
    unmountLightboxVideo();
    lightboxImg.hidden = false;
    if (parsed) {
      lightboxImg.style.aspectRatio = `${parsed.width} / ${parsed.height}`;
    } else {
      lightboxImg.style.aspectRatio = '';
    }
    lightboxImg.src = src;
    lightboxImg.alt = altText || 'Project frame';
  }

  syncLightboxCaptionWidth();
  requestAnimationFrame(syncLightboxCaptionWidth);
}

function applyViewerMetadata(meta) {
  if (!meta) return;
  state.activeViewerMeta = meta;

  showViewerMedia(meta.src, meta.video || null, meta.title, meta.size || '');

  inspectorTitle.textContent = meta.title;
  inspectorSpecsLine.innerHTML = '';
  const specs = [meta.model, meta.size, meta.project].filter(Boolean);
  specs.forEach((val) => {
    const span = document.createElement('span');
    span.textContent = val;
    inspectorSpecsLine.appendChild(span);
  });
  if (meta.reach) {
    const reachSpan = document.createElement('span');
    reachSpan.className = 'lightbox-spec-reach';
    reachSpan.textContent = meta.reach;
    inspectorSpecsLine.appendChild(reachSpan);
  }

  const hasPrompt = Boolean(meta.prompt && String(meta.prompt).trim());
  if (hasPrompt) {
    lightboxPromptBlock.hidden = false;
    inspectorCopyBtn.hidden = false;
    inspectorPromptText.textContent = meta.prompt;
    inspectorCopyBtn.textContent = 'Copy prompt';
    inspectorCopyBtn.classList.remove('is-copied');
    syncPromptOverflow();
  } else {
    lightboxPromptBlock.hidden = true;
    inspectorCopyBtn.hidden = true;
    inspectorPromptText.textContent = '';
    promptExpandBtn.hidden = true;
  }

  if (meta.note) {
    inspectorNoteText.textContent = meta.note;
    inspectorNoteText.hidden = false;
  } else {
    inspectorNoteText.textContent = '';
    inspectorNoteText.hidden = true;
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
    btn.className = `inspector-ref-thumb${ref.vertical ? ' is-vertical' : ''}`;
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
      trackEvent('inspector_reference_click', {
        ref_label: ref.label || ref.title || '',
        inspector_project: item.project || ''
      });
      const refMeta = {
        src: ref.src,
        video: null,
        title: ref.title || ref.label || item.title,
        model: ref.model !== undefined ? ref.model : item.model,
        size: ref.size || '',
        project: ref.project !== undefined ? ref.project : item.project,
        reach: '',
        note: ref.note || '',
        prompt: ref.prompt !== undefined ? ref.prompt : ''
      };
      applyViewerMetadata(refMeta);
    });

    inspectorRefsGrid.appendChild(btn);
  });
}

function renderViewerItem(item) {
  if (!item) return;

  applyViewerMetadata(item);
  renderViewerReferences(item);

  const canOpenProject = state.viewerOrigin === 'social' && Boolean(item.projectId);
  inspectorOpenProject.hidden = !canOpenProject;

  inspectorExtLinks.innerHTML = '';
  const extLinks = normalizeLinks(item);
  if (extLinks.length) {
    extLinks.forEach((link) => {
      const a = document.createElement('a');
      a.className = 'lightbox-text-action';
      a.href = link.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = `${link.label} \u2197`;
      a.addEventListener('click', () => {
        trackEvent('external_post_click', {
          post_platform: detectPostPlatform(link.label, link.url),
          post_project: item.project || item.title || ''
        });
      });
      inspectorExtLinks.appendChild(a);
    });
    inspectorExtLinks.hidden = false;
  } else {
    inspectorExtLinks.hidden = true;
  }
}

function openViewer(item, origin = 'social') {
  if (!item) return;
  state.viewerItem = item;
  state.viewerOrigin = origin;
  lightbox.scrollTop = 0;
  body.classList.add('is-lightbox-open');
  lightbox.classList.add('is-open');
  lightbox.setAttribute('aria-hidden', 'false');
  pauseAllCardPreviewVideos({ resetOnDesktop: true });
  renderViewerItem(item);
  trackEvent('inspector_open', {
    inspector_source: origin,
    inspector_project: item.project || item.projectId || '',
    inspector_media: item.title || (item.video ? 'video' : 'image')
  });
  if (particleReel) particleReel.setPaused(true);
}

function closeViewer() {
  unmountLightboxVideo();
  state.activeViewerMeta = null;
  body.classList.remove('is-lightbox-open');
  lightbox.classList.remove('is-open');
  lightbox.setAttribute('aria-hidden', 'true');
  if (particleReel && !state.activeCaseId) particleReel.setPaused(false);
  refreshCardPreviewPlayback();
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
  const top = computeSectionScrollTop(target);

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
  brandHome.addEventListener('click', () => {
    trackEvent('nav_click', { nav_target: 'home' });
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
      trackEvent('nav_click', { nav_target: targetId });
      if (state.activeCaseId) {
        closeCase({ syncHistory: true, scrollToId: targetId });
      } else {
        scrollToSection(targetId);
      }
    });
  });

  showcaseTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const mode = tab.dataset.mode === 'social' ? 'social' : 'projects';
      setShowcaseMode(mode);
      trackEvent('works_tab_switch', { works_tab: mode });
    });
  });

  caseBackTop.addEventListener('click', () => {
    trackEvent('case_back_to_works', { case_id: state.activeCaseId || '', location: 'top' });
    closeCase({ syncHistory: true, scrollToId: 'works' });
  });
  caseBackBottom.addEventListener('click', () => {
    trackEvent('case_back_to_works', { case_id: state.activeCaseId || '', location: 'bottom' });
    closeCase({ syncHistory: true, scrollToId: 'works' });
  });

  caseNextBtn.addEventListener('click', () => {
    const nextId = caseNextBtn.dataset.nextId;
    if (nextId) {
      trackEvent('case_next_project', { from_case_id: state.activeCaseId || '', next_case_id: nextId });
      openCase(nextId, { pushHistory: false, replaceHistory: true });
    }
  });

  promptExpandBtn.addEventListener('click', () => {
    setPromptExpanded(!state.promptExpanded);
  });

  inspectorCopyBtn.addEventListener('click', () => {
    const activePrompt = state.activeViewerMeta && state.activeViewerMeta.prompt;
    if (activePrompt) {
      trackEvent('copy_prompt', {
        prompt_project: (state.activeViewerMeta && state.activeViewerMeta.project) || (state.viewerItem && state.viewerItem.project) || ''
      });
      copyText(activePrompt, inspectorCopyBtn, 'Copy prompt', 'Prompt copied');
    }
  });

  if (inspectorCopyLink) {
    inspectorCopyLink.addEventListener('click', () => {
      trackEvent('copy_link', {
        link_project: (state.activeViewerMeta && state.activeViewerMeta.project) || (state.viewerItem && state.viewerItem.project) || ''
      });
    });
  }

  if (inspectorRequestSimilar) {
    inspectorRequestSimilar.addEventListener('click', () => {
      trackEvent('request_similar_visual', {
        request_project: (state.activeViewerMeta && state.activeViewerMeta.project) || (state.viewerItem && state.viewerItem.project) || ''
      });
    });
  }

  inspectorRefReset.addEventListener('click', () => {
    const item = state.viewerItem;
    if (!item) return;
    trackEvent('inspector_main_frame_click', {
      inspector_project: item.project || ''
    });
    inspectorRefsGrid.querySelectorAll('.inspector-ref-thumb').forEach((el) => el.classList.remove('is-active'));
    inspectorRefReset.hidden = true;
    applyViewerMetadata(item);
  });

  lightboxImg.addEventListener('load', () => {
    if (lightbox.classList.contains('is-open') && !lightboxVideo) {
      if (lightboxImg.naturalWidth && lightboxImg.naturalHeight && state.activeViewerMeta && !state.activeViewerMeta.size) {
        state.activeViewerMeta.size = formatPixelSize(lightboxImg.naturalWidth, lightboxImg.naturalHeight);
        const spans = inspectorSpecsLine.querySelectorAll('span');
        if (spans.length === 2) {
          const sizeSpan = document.createElement('span');
          sizeSpan.textContent = state.activeViewerMeta.size;
          inspectorSpecsLine.insertBefore(sizeSpan, spans[1]);
        }
      }
      syncLightboxCaptionWidth();
    }
  });

  window.addEventListener('resize', () => {
    if (lightbox.classList.contains('is-open')) {
      syncLightboxCaptionWidth();
    }
  }, { passive: true });

  inspectorOpenProject.addEventListener('click', () => {
    const item = state.viewerItem;
    if (!item || !item.projectId) return;
    closeViewer();
    openCase(item.projectId);
  });

  lightboxClose.addEventListener('click', closeViewer);

  contactLinks.forEach((link) => {
    link.addEventListener('click', () => {
      trackEvent('contact_click', {
        contact_channel: detectContactChannel(link.getAttribute('href'))
      });
    });
  });

  copyButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.dataset.copy;
      if (value) {
        if (value.includes('@')) {
          trackEvent('contact_click', { contact_channel: 'email' });
        }
        copyText(value, btn, 'Copy');
      }
    });
  });

  window.addEventListener('popstate', handleLocationRoute);
  window.addEventListener('hashchange', handleLocationRoute);
  document.addEventListener('visibilitychange', refreshCardPreviewPlayback);
  if (typeof hoverDesktopMql.addEventListener === 'function') {
    hoverDesktopMql.addEventListener('change', refreshCardPreviewPlayback);
    touchNoHoverMql.addEventListener('change', refreshCardPreviewPlayback);
  }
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
        closeCase({ syncHistory: true, scrollToId: 'works' });
      }
    }
  });
}

// ============================================================================
// Bootstrap
// ============================================================================
function boot() {
  particleReel = new ParticleShowreel({
    canvas: heroParticleCanvas,
    viewportEl: heroReelViewport,
    heroSectionEl: heroSection,
    slides: HERO_REEL.map((entry) => ({
      src: getProjectFrameUrl(entry.projectId, entry.frameIndex),
      caption: entry.caption
    })),
    onSetImageOpacity: applyReelImageOpacity
  });
  window.__motyParticleReel = particleReel;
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
