'use strict';

const LIMIT = 5999000;

function restore(raw) {
  if (!raw) return { elapsed: 0, since: null };
  try {
    const { elapsed, since } = JSON.parse(raw);
    if (Number.isSafeInteger(elapsed) && elapsed >= 0 && elapsed <= LIMIT &&
        (since === null || (Number.isSafeInteger(since) && since >= 0))) {
      return { elapsed, since };
    }
  } catch {}
  return { elapsed: 0, since: null };
}

function elapsedAt(watch, now) {
  const delta = watch.since === null ? 0 : Math.max(0, now - watch.since);
  return Math.min(LIMIT, watch.elapsed + delta);
}

function transition(watch, action, now) {
  const elapsed = elapsedAt(watch, now);
  if (action === 'reset' && watch.since === null) return restore(null);
  if (elapsed === LIMIT) return watch.since === null ? watch : { elapsed, since: null };
  if (action !== 'toggle') return watch;
  return { elapsed, since: watch.since === null ? now : null };
}

function formatTime(ms) {
  const seconds = Math.floor(ms / 1000);
  const pair = n => String(n).padStart(2, '0');
  return pair(Math.floor(seconds / 60)) + ':' + pair(seconds % 60);
}

if (typeof module !== 'undefined') module.exports = { restore, elapsedAt, transition, formatTime, LIMIT };

let watch;
if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);
  const storageKey = 'webSimpleStopwatch.language';
  const language = el('language');
  const dialog = document.querySelector('dialog');
  let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
  el('version').textContent = RELEASE;
  language.add(new Option('', 'auto'));
  for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name,code));

  function translate() {
    const code = choice || detectLanguage(navigator.languages, navigator.language);
    const t = messages[code];
    document.documentElement.lang = code;
    document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
    language.options[0].textContent = t.auto;
    language.value = choice || 'auto';
    for (const id of ['language','help','close']) el(id).setAttribute('aria-label',t[id]);
    for (const node of document.querySelectorAll('[data-text]')) node.textContent = t[node.dataset.text];
    render();
  }
  language.onchange = () => {
    choice = matchLanguage(language.value);
    try {
      if (choice) localStorage.setItem(storageKey, choice);
      else localStorage.removeItem(storageKey);
    } catch {}
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null,'',url);
    }
    translate();
  };
  window.addEventListener('languagechange',()=>{ if (!choice) translate(); });
  el('help').onclick = () => dialog.showModal();

  // Both numeral sets keep the same horizontal positions and stroke weight.
  const glyphs = [
    'M0 29C0 -10 56 -10 56 29V67C56 106 0 106 0 67Z',
    'M6 18L31 0V96M7 96H55',
    'M1 23C5 -10 56 -7 56 24Q56 37 41 51L0 92V96H56',
    'M2 14C14 -9 54 -3 54 23Q54 46 27 46C68 46 64 96 28 96Q8 96 0 79',
    'M44 96V0H40L0 65V68H56',
    'M53 0H6L3 43C18 32 56 32 56 66C56 100 14 105 0 83',
    'M51 10C34 -11 0 0 0 38V68C0 106 56 106 56 68C56 31 0 31 0 68',
    'M0 0H56V3L17 96',
    'M28 45C-5 45 -5 0 28 0C61 0 61 45 28 45C-9 45 -9 96 28 96C65 96 65 45 28 45Z',
    'M5 86C22 107 56 96 56 58V28C56 -10 0 -10 0 28C0 65 56 65 56 28'
  ];
  // Longer stems for portrait layouts, with circular ends and colon dots.
  const tallGlyphs = [
    'M0 29C0 -10 56 -10 56 29V107C56 146 0 146 0 107Z',
    'M6 20L31 0V136M7 136H55',
    'M0 28C0 -10 56 -10 56 28Q56 45 43 68L0 133V136H56',
    'M2 16C15 -11 54 -3 54 28V36Q54 66 27 66Q56 66 56 96V106C56 139 15 148 0 118',
    'M44 136V0H40L0 90V94H56',
    'M53 0H6L3 62C21 46 56 51 56 87V106C56 140 13 148 0 118',
    'M52 12C35 -12 0 0 0 38V107C0 146 56 146 56 107V90C56 52 0 52 0 90',
    'M0 0H56V3L17 136',
    'M28 65Q3 65 3 37V27C3 -9 53 -9 53 27V37Q53 65 28 65Q0 65 0 94V107C0 146 56 146 56 107V94Q56 65 28 65Z',
    'M4 124C21 148 56 136 56 98V29C56 -10 0 -10 0 29V46C0 84 56 84 56 46'
  ];
  const face = document.querySelector('.face');
  const display = el('digits');
  const digits = display.querySelectorAll('path');
  const dots = display.querySelectorAll('circle');
  let numerals;
  const reset = el('reset');
  const toggle = el('toggle');
  const key = 'webSimpleStopwatch.time.v1' + (location.protocol === 'file:' ? location.pathname : '');
  watch = restore(null);
  try { watch = restore(localStorage.getItem(key)); } catch {}
  let timer;
  let wakeLock;
  let requesting = false;

  async function syncWakeLock() {
    if (!navigator.wakeLock || requesting) return;
    if (watch.since === null || document.hidden) {
      const lock = wakeLock;
      wakeLock = null;
      await lock?.release().catch(() => {});
    } else if (!wakeLock || wakeLock.released) {
      requesting = true;
      try {
        wakeLock = await navigator.wakeLock.request('screen');
      } catch {} finally { requesting = false; }
      if (watch.since === null || document.hidden) syncWakeLock();
    }
  }

  function render() {
    const tall = face.clientWidth <= face.clientHeight;
    if (numerals !== (tall ? tallGlyphs : glyphs)) {
      numerals = tall ? tallGlyphs : glyphs;
      display.setAttribute('viewBox', tall ? '0 0 350 154' : '0 0 350 114');
      dots[0].setAttribute('cy', tall ? 45 : 34);
      dots[1].setAttribute('cy', tall ? 109 : 80);
      draw(elapsedAt(watch, Date.now()));
    }
    const t = messages[document.documentElement.lang];
    const running = watch.since !== null;
    toggle.classList.toggle('running', running);
    toggle.disabled = watch.elapsed === LIMIT;
    reset.disabled = running || watch.elapsed === 0;
    el('action').textContent = running ? t.pause : t.start;
    for (const button of [reset, toggle]) {
      const label = button.querySelector('span');
      label.style.fontSize = '';
      if (label.offsetWidth > button.clientWidth * .82) {
        label.style.fontSize = (button.clientWidth * .82 / label.offsetWidth) + 'em';
      }
    }
  }

  function draw(ms) {
    const time = formatTime(ms);
    el('value').textContent = time;
    const numbers = time.replace(':','');
    digits.forEach((path, i) => path.setAttribute('d', numerals[numbers[i]]));
  }

  // The timeout only schedules paint. Time derives from the saved start instant.
  function update(action) {
    clearTimeout(timer);
    const now = Date.now();
    const next = transition(watch, action, now);
    if (next !== watch) {
      watch = next;
      try { localStorage.setItem(key, JSON.stringify(watch)); } catch {}
      render();
    }
    const ms = elapsedAt(watch, now);
    draw(ms);
    if (next.elapsed === LIMIT && wakeLock) syncWakeLock();
    if (watch.since !== null && !document.hidden) {
      timer = setTimeout(() => update(), 1000 - ms % 1000);
    }
  }
  function operate(action) {
    update(action);
    syncWakeLock();
  }
  toggle.onclick = () => operate('toggle');
  reset.onclick = () => operate('reset');
  window.addEventListener('keydown', event => {
    if (event.repeat && (event.key === 'Enter' || event.key === ' ') &&
        (event.target === toggle || event.target === reset)) event.preventDefault();
  });
  window.addEventListener('resize', render);
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    try { watch = restore(localStorage.getItem(key)); } catch {}
    render();
    operate();
  });
  document.addEventListener('visibilitychange', () => operate());
  window.addEventListener('storage', event => {
    if (event.key !== key) return;
    watch = restore(event.newValue);
    render();
    operate();
  });
  translate();
  operate();
}
