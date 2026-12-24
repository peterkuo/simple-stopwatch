'use strict';

// Only an explicit language URL gets its own canonical link.
const canonical = document.querySelector('link[rel="canonical"]');
const initialParams = new URLSearchParams(location.search);
const fromDirectory = initialParams.get('from') === 'webApps';
const requested = matchLanguage(initialParams.get('lang'));
if (fromDirectory && location.protocol !== 'file:' && typeof history !== 'undefined' && history.replaceState) {
  const cleanUrl = new URL(location.href);
  cleanUrl.searchParams.delete('from');
  cleanUrl.searchParams.delete('__launch');
  history.replaceState(history.state, '', cleanUrl.href);
}
if (requested) {
  const home = canonical.href;
  canonical.href = home + '?lang=' + requested;
  document.getElementById('language').addEventListener('change', () => {
    canonical.href = home;
  });
}

function canApplyUpdate() {
  return watch.since === null && watch.elapsed === 0;
}

const installedMode = !fromDirectory && (navigator.standalone === true ||
  (typeof matchMedia === 'function' && matchMedia('(display-mode: standalone), (display-mode: minimal-ui)').matches));
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const button = document.getElementById('update');
  const status = document.getElementById('updateStatus');
  const workers = navigator.serviceWorker;
  workers.register('./sw.js', {updateViaCache:'none'})
    .catch(error => console.warn('Offline cache unavailable', error));

  function report(key) {
    status.dataset.text = key;
    status.textContent = messages[document.documentElement.lang][key];
  }

  // On a first, uncontrolled visit the network has already supplied this page.
  if (!workers.controller) {
    workers.ready.then(reg => reg.active.postMessage(installedMode ? 'prime-installed' : 'prime-browser'))
      .catch(()=>{});
  }
  const hint = document.querySelector('[data-text="browserUpdates"]');
  if (installedMode && hint) {
    hint.dataset.text = 'updates';
    const text = messages[document.documentElement.lang].updates;
    if (typeof setRichText === 'function') setRichText(hint, text);
    else hint.textContent = text;
  }
  button.hidden = !installedMode;
  button.onclick = async () => {
    if (button.disabled) return;
    button.disabled = true;
    report('checking');
    const channel = new MessageChannel();
    let timer;
    try {
      const version = await new Promise((resolve, reject) => {
        timer = setTimeout(reject, 30000);
        channel.port1.onmessage = event => resolve(event.data);
        workers.ready.then(reg => {
          reg.active.postMessage('check-and-update', [channel.port2]);
        }).catch(reject);
      });
      if (!Number.isInteger(version)) throw Error('Update unavailable');
      if (version <= Number(RELEASE.slice(1))) report('latest');
      else {
        report('updated');
        // Only reload while the person who requested the update is still here.
        if (document.visibilityState === 'visible' && document.querySelector('dialog').open &&
            canApplyUpdate()) location.reload();
      }
    } catch {
      report('updateFailed');
    } finally {
      clearTimeout(timer);
      channel.port1.close();
      button.disabled = false;
    }
  };
}

// count.js reads location.search independently of the page path.
// Allow only the public entry points and never bind interaction events.
function loadPageCounter() {
  const path = '/simple-stopwatch/';
  if (location.origin !== 'https://peterkuo.github.io' ||
      (location.pathname !== path && location.pathname !== path + 'index.html') ||
      navigator.onLine !== true || location.hash) return;
  if (location.search && (!requested || location.search !== '?lang=' + requested)) return;

  const script = document.createElement('script');
  script.async = true;
  script.referrerPolicy = 'origin';
  script.dataset.goatcounter = 'https://taione.goatcounter.com/count';
  script.dataset.goatcounterSettings = JSON.stringify({
    path, title: 'simple-stopwatch', referrer: '', no_events: true
  });
  script.src = 'https://gc.zgo.at/count.js';
  document.head.appendChild(script);
}

loadPageCounter();
