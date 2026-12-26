'use strict';

const LIMIT = 5999000;
const SCHEMA_VERSION = 1;

function restore(raw) {
  if (!raw) return { elapsed: 0, since: null };
  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return { elapsed: 0, since: null };
    if (data.schemaVersion !== undefined && data.schemaVersion !== SCHEMA_VERSION) {
      return { elapsed: 0, since: null };
    }
    const { elapsed, since } = data;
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
  if (watch.since === null) return { elapsed, since: now };
  return elapsed < 1000 ? restore(null) : { elapsed, since: null };
}

function formatTime(ms) {
  const seconds = Math.floor(ms / 1000);
  const pair = n => String(n).padStart(2, '0');
  return pair(Math.floor(seconds / 60)) + ':' + pair(seconds % 60);
}

if (typeof module !== 'undefined') module.exports = { restore, elapsedAt, transition, formatTime, LIMIT, SCHEMA_VERSION };

function setRichText(node, text) {
  if (!text || !text.includes('**')) {
    node.textContent = text || '';
    return;
  }
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  const nodes = [];
  for (const part of parts) {
    if (!part) continue;
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      const strong = document.createElement('strong');
      strong.textContent = part.slice(2, -2);
      nodes.push(strong);
    } else {
      nodes.push(document.createTextNode(part));
    }
  }
  node.replaceChildren(...nodes);
}

let watch;
if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);
  const storageKey = 'webSimpleStopwatch.language';
  const language = el('language');
  const dialog = document.querySelector('dialog');
  const shareStatus = el('shareStatus');
  const errorBanner = el('errorBanner');
  let shareTimer;
  let shareClearTimer;
  let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
  function clearShareStatus() {
    clearTimeout(shareTimer);
    clearTimeout(shareClearTimer);
    if (!shareStatus) return;
    shareStatus.removeAttribute('data-show');
    shareStatus.removeAttribute('data-kind');
    shareStatus.textContent = '';
  }
  function showShareToast(text) {
    if (!shareStatus) return;
    clearTimeout(shareTimer);
    clearTimeout(shareClearTimer);
    shareStatus.dataset.kind = 'toast';
    shareStatus.textContent = text;
    void shareStatus.offsetWidth;
    shareStatus.dataset.show = '1';
    shareTimer = setTimeout(() => {
      shareStatus.removeAttribute('data-show');
      shareClearTimer = setTimeout(() => {
        if (!shareStatus.hasAttribute('data-show') && shareStatus.dataset.kind === 'toast') {
          shareStatus.removeAttribute('data-kind');
          shareStatus.textContent = '';
        }
      }, 220);
    }, 1800);
  }
  function showShareManual(text) {
    if (!shareStatus) return;
    clearTimeout(shareTimer);
    clearTimeout(shareClearTimer);
    shareStatus.removeAttribute('data-show');
    shareStatus.dataset.kind = 'manual';
    shareStatus.textContent = text;
  }
  function showErrorEscape(err) {
    const msg = typeof err === 'string' ? err : err?.message || '';
    if (!msg || msg === 'Script error.' || /ResizeObserver loop/i.test(msg)) return;
    if (!errorBanner) return;
    if (dialog.open) dialog.close();
    errorBanner.hidden = false;
  }
  const previousOnError = window.onerror;
  window.onerror = (message, source, lineno, colno, error) => {
    if (typeof previousOnError === 'function') previousOnError(message, source, lineno, colno, error);
    if (source && location.protocol !== 'file:' && !source.startsWith(location.origin)) return false;
    showErrorEscape(error || message);
    return false;
  };
  window.addEventListener('error', event => {
    if (event.filename && location.protocol !== 'file:' && !event.filename.startsWith(location.origin)) return;
    if (event.error || event.message) showErrorEscape(event.error || event.message);
  });
  window.addEventListener('unhandledrejection', event => {
    if (event.reason) showErrorEscape(event.reason);
  });
  const errorReload = el('errorReload');
  if (errorReload) errorReload.onclick = () => location.assign(location.href);
  const errorReset = el('errorReset');
  if (errorReset) errorReset.onclick = () => {
    try { localStorage.removeItem(key); } catch {}
    try { localStorage.removeItem(storageKey); } catch {}
    location.assign(location.href);
  };
  el('version').textContent = RELEASE;
  language.add(new Option('', 'auto'));
  for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name,code));

  function translate() {
    const code = choice || detectLanguage(navigator.languages, navigator.language);
    const t = messages[code];
    document.documentElement.lang = code;
    updateInstallName(code);
    document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
    language.options[0].textContent = t.auto;
    language.value = choice || 'auto';
    for (const id of ['language','help','close']) el(id).setAttribute('aria-label',t[id]);
    el('moreApps').setAttribute('aria-label', t.moreAppsLabel);
    for (const node of document.querySelectorAll('[data-text]')) setRichText(node, t[node.dataset.text]);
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
  function openHelp() {
    clearShareStatus();
    dialog.showModal();
  }
  el('help').onclick = openHelp;
  dialog.addEventListener('close', clearShareStatus);
  const shareButton = el('share');
  if (shareButton) {
    shareButton.onclick = async () => {
      const code = document.documentElement.lang;
      const t = messages[code] || messages.en;
      const url = 'https://peterkuo.github.io/simple-stopwatch/' + (choice ? '?lang=' + encodeURIComponent(choice) : '');
      clearShareStatus();
      if (navigator.share) {
        try {
          await navigator.share({ title: document.title, url });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(url);
          showShareToast(t.shareCopied);
          return;
        } catch {}
      }
      showShareManual(t.shareManual + ' ' + url);
    };
  }

  // Both numeral sets keep the same horizontal positions and stroke weight.
  const glyphs = [
    'M0 29C0 -10 56 -10 56 29V67C56 106 0 106 0 67Z',
    'M3 21L31 0V96M5 96H56',
    'M1 23C5 -10 56 -7 56 24Q56 37 41 51L0 92V96H56',
    'M2 12C14 -8 54 -4 54 23Q54 46 28 46H20M28 46C68 46 64 96 28 96Q9 96 0 81',
    'M44 96V0H40L0 65V68H56',
    'M53 0H6L3 43C18 32 56 32 56 66C56 100 14 105 0 83',
    'M48 4C20 -9 0 12 0 44V69C0 105 56 105 56 69C56 33 0 33 0 69',
    'M0 0H56L14 96',
    'M28 46C-5 46 -5 0 28 0C61 0 61 46 28 46C-9 46 -9 96 28 96C65 96 65 46 28 46Z',
    'M8 92C36 105 56 84 56 52V27C56 -9 0 -9 0 27C0 63 56 63 56 27'
  ];
  // Longer stems for portrait layouts, with circular ends and colon dots.
  const tallGlyphs = [
    'M0 29C0 -10 56 -10 56 29V107C56 146 0 146 0 107Z',
    'M3 22L31 0V136M5 136H56',
    'M0 28C0 -10 56 -10 56 28Q56 45 43 68L0 133V136H56',
    'M2 15C15 -11 54 -3 54 28V36Q54 66 28 66H20M28 66Q56 66 56 96V106C56 139 15 148 0 120',
    'M44 136V0H40L0 90V94H56',
    'M53 0H6L3 62C21 46 56 51 56 87V106C56 140 13 148 0 118',
    'M48 5C19 -11 0 13 0 44V107C0 146 56 146 56 107V94C56 56 0 56 0 94',
    'M0 0H56L14 136',
    'M28 66Q3 66 3 38V27C3 -9 53 -9 53 27V38Q53 66 28 66Q0 66 0 94V107C0 146 56 146 56 107V94Q56 66 28 66Z',
    'M8 131C37 147 56 123 56 92V29C56 -10 0 -10 0 29V42C0 80 56 80 56 42'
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
      display.setAttribute('viewBox', tall ? '0 0 362 158' : '0 0 362 118');
      dots[0].setAttribute('cy', tall ? 47 : 36);
      dots[1].setAttribute('cy', tall ? 111 : 82);
      draw(elapsedAt(watch, Date.now()));
    }
    const t = messages[document.documentElement.lang];
    const running = watch.since !== null;
    display.classList.toggle('running', running);
    display.classList.toggle('paused', !running && watch.elapsed > 0 && watch.elapsed < LIMIT);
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
      try { localStorage.setItem(key, JSON.stringify({ schemaVersion: SCHEMA_VERSION, ...watch })); } catch {}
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
    const tag = event.target?.tagName || '';
    const inFormField = /^(INPUT|TEXTAREA|SELECT)$/.test(tag);
    if (event.repeat && (event.key === 'Enter' || event.key === ' ') &&
        (event.target === toggle || event.target === reset)) {
      event.preventDefault();
      return;
    }
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || inFormField) return;
    if (!event.repeat && event.key === '?') {
      event.preventDefault();
      if (dialog.open) dialog.close();
      else openHelp();
      return;
    }
    if (dialog.open) return;
    if (event.code === 'Space' || event.key === ' ') {
      event.preventDefault();
      if (!event.repeat) operate('toggle');
      return;
    }
    if (!event.repeat && (event.code === 'KeyR' || event.key.toLowerCase() === 'r') &&
        watch.since === null && watch.elapsed > 0) {
      event.preventDefault();
      operate('reset');
    }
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
