import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname } from 'node:path';
import { isAllowedPreviewFile } from './preview.mjs';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png'
};

async function checkRemoteUrl(baseUrl) {
  const expected = readFileSync(new URL('../version.js', import.meta.url), 'utf8').match(/RELEASE\s*=\s*'([^']+)'/)?.[1] || '';
  const target = baseUrl.endsWith('/') ? baseUrl : baseUrl + '/';
  const [home, ver, offline] = await Promise.all([
    fetch(target),
    fetch(target + 'version.js'),
    fetch(target + 'offline.html')
  ]);
  const issues = [];
  if (!home.ok) issues.push(`index HTTP ${home.status}`);
  if (!ver.ok) issues.push(`version.js HTTP ${ver.status}`);
  if (!offline.ok) issues.push(`offline.html HTTP ${offline.status}`);
  const verText = ver.ok ? await ver.text() : '';
  if (expected && !verText.includes(expected)) issues.push(`version mismatch: expected ${expected}`);
  if (issues.length) {
    console.error('FAIL pages-smoke:', issues.join('; '));
    process.exit(1);
  }
  console.log(`PASS pages-smoke: ${target} (${expected || 'ok'}, index/version/offline 200)`);
}

async function runBrowserSmoke() {
  let playwright;
  try {
    playwright = await import('playwright');
  } catch {
    console.error('FAIL smoke: playwright not installed. Run inside GitHub Actions or install playwright.');
    process.exit(1);
  }

  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    const file = path === '/' ? 'index.html' : path.slice(1);
    if (isAllowedPreviewFile(file)) {
      try {
        const data = await readFile(new URL('../' + file, import.meta.url));
        res.writeHead(200, { 'Content-Type': types[extname(file)] || 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache' });
        res.end(data);
        return;
      } catch { /* fallthrough 404 */ }
    }
    res.writeHead(404).end();
  });

  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const url = `http://127.0.0.1:${port}/`;
  const browser = await playwright.chromium.launch();
  const failures = [];
  const viewports = [
    { name: 'desktop', width: 1280, height: 800 },
    { name: 'mobile', width: 390, height: 844 }
  ];

  try {
    for (const vp of viewports) {
      const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
      page.on('console', msg => { if (msg.type() === 'error') failures.push(`[${vp.name}] console.error: ${msg.text()}`); });
      page.on('pageerror', err => failures.push(`[${vp.name}] pageerror: ${err.message}`));
      page.on('response', res => { if (res.status() >= 400) failures.push(`[${vp.name}] HTTP ${res.status()}: ${res.url()}`); });
      await page.goto(url, { waitUntil: 'load' });
      await page.waitForSelector('#digits');

      const layout = await page.evaluate(() => {
        const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
        const r = id => document.getElementById(id).getBoundingClientRect();
        const reset = r('reset');
        const toggle = r('toggle');
        const help = r('help');
        const visible = rect => rect.width >= 44 && rect.height >= 44 && rect.bottom <= window.innerHeight + 1 && rect.right <= window.innerWidth + 1;
        return { overflow, buttonsOk: visible(reset) && visible(toggle) && visible(help), errHidden: document.getElementById('errorBanner').hidden };
      });
      if (layout.overflow) failures.push(`[${vp.name}] horizontal overflow detected`);
      if (!layout.buttonsOk) failures.push(`[${vp.name}] primary button clipped or below 44px`);
      if (!layout.errHidden) failures.push(`[${vp.name}] errorBanner visible on clean load`);

      if (vp.name === 'desktop') {
        await page.click('#toggle');
        await page.waitForTimeout(1250);
        const resetDisabled = await page.isDisabled('#reset');
        if (!resetDisabled) failures.push('[desktop] reset should be disabled while running');
        await page.click('#toggle');
        const pausedText = await page.textContent('#value');
        if (pausedText === '00:00') failures.push('[desktop] timer did not advance');
        await page.reload({ waitUntil: 'load' });
        await page.waitForSelector('#digits');
        const restored = await page.textContent('#value');
        if (restored !== pausedText) failures.push(`[desktop] reload did not restore time (${restored} vs ${pausedText})`);
        await page.click('#reset');
        const cleared = await page.textContent('#value');
        if (cleared !== '00:00') failures.push(`[desktop] reset failed (${cleared})`);
        await page.keyboard.press('?');
        const dialogOpen = await page.evaluate(() => document.querySelector('dialog').open);
        if (!dialogOpen) failures.push('[desktop] ? shortcut did not open help');
        await page.keyboard.press('Escape');
        const dialogClosed = await page.evaluate(() => !document.querySelector('dialog').open);
        if (!dialogClosed) failures.push('[desktop] Escape did not close help');
        await page.focus('#help');
        await page.keyboard.press('Space');
        const spaceStarted = await page.evaluate(() =>
          !document.querySelector('dialog').open && document.getElementById('toggle').classList.contains('running'));
        if (!spaceStarted) failures.push('[desktop] Space while #help focused should start timer without reopening Help');
        await page.waitForTimeout(1150);
        await page.keyboard.press('Space');
        const spacePaused = await page.evaluate(() =>
          !document.getElementById('toggle').classList.contains('running') && document.getElementById('value').textContent !== '00:00');
        if (!spacePaused) failures.push('[desktop] Space did not pause timer');
        await page.keyboard.press('r');
        const rReset = await page.textContent('#value');
        if (rReset !== '00:00') failures.push(`[desktop] R shortcut did not reset timer (${rReset})`);
      }
      await page.close();
    }
  } finally {
    await browser.close();
    server.close();
  }

  if (failures.length) {
    console.error(`FAIL smoke (${failures.length} issues):\n` + failures.join('\n'));
    process.exit(1);
  }
  console.log('PASS smoke: desktop(1280x800) + mobile(390x844), 0 console/pageerror, 0 HTTP>=400, core timer & shortcuts ok');
}

const urlFlag = process.argv.indexOf('--url');
if (urlFlag !== -1 && process.argv[urlFlag + 1]) {
  await checkRemoteUrl(process.argv[urlFlag + 1]);
} else {
  await runBrowserSmoke();
}
