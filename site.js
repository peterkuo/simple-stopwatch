'use strict';

// Only an explicit language URL gets its own canonical link.
const canonical = document.querySelector('link[rel="canonical"]');
const requested = matchLanguage(new URLSearchParams(location.search).get('lang'));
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

  button.hidden = false;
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
  const path = '/webSimpleStopwatch/';
  if (location.origin !== 'https://peterkuo.github.io' ||
      (location.pathname !== path && location.pathname !== path + 'index.html') ||
      navigator.onLine !== true || location.hash) return;
  if (location.search && (!requested || location.search !== '?lang=' + requested)) return;

  const script = document.createElement('script');
  script.async = true;
  script.referrerPolicy = 'origin';
  script.dataset.goatcounter = 'https://taione.goatcounter.com/count';
  script.dataset.goatcounterSettings = JSON.stringify({
    path, title: 'webSimpleStopwatch', referrer: '', no_events: true
  });
  script.src = 'https://gc.zgo.at/count.js';
  document.head.appendChild(script);
}

loadPageCounter();
