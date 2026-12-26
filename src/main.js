import './style.css';
import { Joy } from './joy.js';
import { STRINGS, STATE_BUBBLE_KEYS, STATE_LABEL_KEYS } from './i18n.js';

const WAITLIST_URL = 'https://buy.polar.sh/polar_cl_G2iauiTw5FvYXRfNBrB4Nmp02tDyLW8xvkdHD0FNy1w';

// ---------------------------------------------------------------------------
// Language (EN default, KO toggle)
// ---------------------------------------------------------------------------
let lang = 'en';
try {
  const saved = localStorage.getItem('knightjoy-lang');
  if (saved === 'en' || saved === 'ko') lang = saved;
} catch {
  /* storage may be blocked — stay on EN */
}

const t = (key) => STRINGS[lang][key] ?? key;

// ---------------------------------------------------------------------------
// Every waitlist button points at the live $0 Polar checkout link
// ---------------------------------------------------------------------------
document.querySelectorAll('[data-waitlist]').forEach((a) => {
  a.setAttribute('href', WAITLIST_URL);
  a.setAttribute('target', '_blank');
  a.setAttribute('rel', 'noopener');
});

// ---------------------------------------------------------------------------
// Speech-bubble controller
// ---------------------------------------------------------------------------
function makeBubble(bubbleEl, { collapse = false } = {}) {
  let baseKey = 'bubble.idle';
  let shownKey = null;
  let swapTimer = null;
  let patTimer = null;

  const render = (key, instant = false) => {
    shownKey = key;
    if (!bubbleEl) return;
    const next = t(key);
    if (bubbleEl.textContent === next) return;
    if (instant || collapse) {
      bubbleEl.textContent = next;
      return;
    }
    clearTimeout(swapTimer);
    bubbleEl.classList.add('is-swap');
    swapTimer = setTimeout(() => {
      bubbleEl.textContent = next;
      bubbleEl.classList.remove('is-swap');
    }, 130);
  };

  return {
    setBase(key, instant = false) {
      baseKey = key;
      clearTimeout(patTimer);
      render(key, instant);
    },
    pat(instant = false) {
      render('bubble.pat', instant);
      clearTimeout(patTimer);
      patTimer = setTimeout(() => render(baseKey, false), 1250);
    },
    refresh() {
      render(shownKey || baseKey, true);
    },
  };
}

// ---------------------------------------------------------------------------
// Hero demo — auto-plays the five moods
// ---------------------------------------------------------------------------
const heroCanvas = document.getElementById('joy-hero');
const heroBubbleEl = document.getElementById('hero-bubble');
const heroBubble = makeBubble(heroBubbleEl, { collapse: true });
let heroState = 'idle';

const heroJoy = new Joy(heroCanvas, {
  autoCycle: true,
  cycleStates: ['idle', 'thinking', 'typing', 'done', 'luck'],
});

heroJoy.onStateChange = (st) => {
  heroState = st;
  heroBubble.setBase(STATE_BUBBLE_KEYS[st]);
};
heroJoy.onPat = () => heroBubble.pat();

// ---------------------------------------------------------------------------
// Live preview — five state buttons
// ---------------------------------------------------------------------------
const liveCanvas = document.getElementById('joy-live');
const liveBubbleEl = document.getElementById('live-bubble');
const liveStatusEl = document.getElementById('live-status');
const liveCard = document.querySelector('.live-card');
const stateButtons = Array.from(document.querySelectorAll('.state-btn'));
const liveBubble = makeBubble(liveBubbleEl);

let liveState = 'idle';

function syncStateUI(st) {
  liveState = st;
  stateButtons.forEach((b) => {
    const on = b.dataset.state === st;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  if (liveCard) liveCard.dataset.state = st;
  if (liveStatusEl) liveStatusEl.textContent = t(STATE_LABEL_KEYS[st]);
}

const liveJoy = new Joy(liveCanvas, { autoCycle: false });

liveJoy.onStateChange = (st) => {
  syncStateUI(st);
  liveBubble.setBase(STATE_BUBBLE_KEYS[st]);
};
liveJoy.onPat = () => liveBubble.pat();

stateButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    liveJoy.setState(btn.dataset.state, { fromUser: true });
  });
});

syncStateUI('idle');

// ---------------------------------------------------------------------------
// Language switch
// ---------------------------------------------------------------------------
const langButtons = Array.from(document.querySelectorAll('.lang-toggle button'));

function applyLang(next) {
  lang = next === 'ko' ? 'ko' : 'en';
  document.documentElement.lang = lang;

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    const v = STRINGS[lang][key];
    if (v != null) el.textContent = v;
  });

  langButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));

  heroBubble.refresh();
  liveBubble.refresh();
  if (liveStatusEl) liveStatusEl.textContent = t(STATE_LABEL_KEYS[liveState]);

  try {
    localStorage.setItem('knightjoy-lang', lang);
  } catch {
    /* ignore */
  }
}

langButtons.forEach((btn) => {
  btn.addEventListener('click', () => applyLang(btn.dataset.lang));
});

applyLang(lang);
