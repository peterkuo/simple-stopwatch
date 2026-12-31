import './history.test.mjs';
import { homeFiles } from './home.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { offlineHTML } from './offline.mjs';

const { messages, detectLanguage } = createRequire(import.meta.url)('../locales.js');
const read = file => readFileSync(file,'utf8').replaceAll('\r\n','\n');

test('18 languages, complete labels and primary language fallback', () => {
  assert.equal(Object.keys(messages).length,18);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]),lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(),lang+' '+field);
    for (const [,field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) assert.ok(t[field],field);
  }
  assert.equal(detectLanguage(['pl-PL','pt-BR']),'en');
  assert.equal(detectLanguage(['zh-Hant-CN']),'zh-TW');
  assert.equal(detectLanguage(['zh-Hans-HK']),'zh-CN');
  assert.equal(detectLanguage([], 'fr-CA'),'fr');
});

test('one portable file with same version and full license', () => {
  const html = read('offline.html');
  assert.equal(html,offlineHTML(),'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.ok(html.includes(read('version.js').trim()));
  const moreAppsTag = /<a id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer" data-text="moreApps">[^<]*<\/a>/;
  assert.match(html, moreAppsTag);
  assert.doesNotMatch(html.replace(moreAppsTag, '').replace(/<a\b[^>]*id="feedback"[^>]*href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/[^"]*"[^>]*>[^<]*<\/a>/g, ''), /(?:href|src)\s*=|goatcounter|google-site-verification/i);
  assert.doesNotMatch(read('style.css'),/@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {document:{
    addEventListener(type,fn) { if (type==='keydown') keydown=fn; },
    getElementById(id) { assert.equal(id,'offline');return {click(){calls++;}}; }
  }});
  for (const [ctrlKey,metaKey] of [[false,true],[true,false],[false,false]]) {
    keydown({ctrlKey,metaKey,key:'s',cancelable:true,preventDefault(){}});
  }
  assert.equal(calls,2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = {registration:{scope:'https://example.org/project/'},addEventListener(){}};
  runInNewContext(read('sw.js')+'\nfor (const f of files) seen.add(f);',
    { self, seen:files, importScripts(){}, RELEASE:'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [,url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url),url);
  const manifest=JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope,'./');
  assert.equal(manifest.start_url,'./');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

test('Help distinguishes installed and browser updates from fixed offline files', () => {
  const page = read('index.html');
  const file = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.match(page, /id="update"[\s\S]*?data-text="browserUpdates"[\s\S]*?id="offline"[\s\S]*?data-text="downloadHelp"/);
  assert.match(file, /data-text="fixedVersion"/);
  assert.doesNotMatch(file, /data-text="updates"|serviceWorker|location\.reload|id="offline"|id="update"|\bfetch\(/);
  for (const t of Object.values(messages)) {
    for (const key of ['checking','latest','updated','updateFailed','checkUpdate']) assert.ok(t[key]?.trim());
    assert.ok(t.updates.includes(t.checkUpdate) && t.downloadHelp.includes('HTML'));
    assert.ok(t.updates && t.browserUpdates && t.updates !== t.browserUpdates && t.fixedVersion.includes('HTML'));
  }
  assert.equal(messages['zh-TW'].checkUpdate,'檢查更新並安裝');
  assert.match(page, /<dialog\b(?:(?!<\/dialog>)[\s\S])*id="update"/);
  assert.match(messages['zh-TW'].fixedVersion, /即使連網也不會自動更新/);
});

test('a download keeps the blank HTML for the displayed release', async () => {
  const file = read('offline.html');
  for (const match of [true,false]) {
    const link = {href:'./offline.html'};
    const urls = [];
    runInNewContext(read('version.js')+'\n'+read('download.js'), {
      document:{getElementById:()=>link,addEventListener(){}},
      installedMode:true, window:{caches:{}}, navigator:{serviceWorker:{ready:Promise.resolve({scope:'https://example.org/app/'})}},
      caches:{match:async (url, options) => {
        assert.equal(options.cacheName, 'webapp:https://example.org/app/:manual');
        return new Response(match ? file : file.replace(read('version.js').trim(), "const RELEASE = 'other';"));
      }},
      URL:{createObjectURL(blob) { urls.push(blob); return 'blob:snapshot'; }}
    });
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(link.href, match ? 'blob:snapshot' : './offline.html');
    if (match) assert.equal(await urls[0].text(), file);
  }
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match:async () => version(installed),
    addAll:async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {registration:{scope:'https://example.org/app/'},
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting(){}, clients:{claim(){}}};
  runInNewContext(read('sw.js'), {self, Request:class {},
    caches:{open:async () => cache, keys:async () => ['webapp:https://example.org/other/:manual']},
    fetch:async url => { calls.push(url); return version(online); }});
  let ready;
  const event = {waitUntil(p) { ready = p; }, ports:[{postMessage:n => replies.push(n)}]};
  for (const stage of ['install','activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2,3,4]) {
    events.message({...event, data:'check-and-update'});
    await ready;
  }
  assert.deepEqual(calls,['./version.js','./version.js','install','./version.js','install']);
  assert.deepEqual(replies,[2,3,null]);
  assert.equal(installed,3);
});

test('only a click checks for updates and work in progress prevents a reload', async () => {
  for (const busy of [false,true]) {
    let checks = 0, reloads = 0;
    const hint = {dataset:{text:"browserUpdates"}};
    const elements = {update:{}, updateStatus:{dataset:{}}};
    const document = {documentElement:{lang:'en'}, visibilityState:'visible',
      getElementById:id => elements[id], querySelector:q => q==='[data-text="browserUpdates"]' ? hint : {open:true}};
    const active = {postMessage(message,[port]) {
      assert.equal(message,'check-and-update');
      checks++;
      port.postMessage(10);
    }};
    const navigator = {standalone:true,serviceWorker:{controller:active,register:async () => ({}), ready:Promise.resolve({active})}};
    runInNewContext(read('site.js'), {document, navigator, messages, RELEASE:'v009', watch: {elapsed:0, since:busy ? 123 : null},
      matchLanguage:() => null, URLSearchParams, MessageChannel, setTimeout, clearTimeout,
      location:{protocol:'https:', search:'', reload:() => reloads++}});
    assert.equal(hint.dataset.text,'updates');
    assert.equal(hint.textContent,messages.en.updates);
    assert.equal(checks,0);
    await elements.update.onclick();
    assert.equal(checks,1);
    assert.equal(reloads,busy ? 0 : 1);
    assert.equal(elements.updateStatus.textContent,messages.en.updated);
  }
});

const { restore, elapsedAt, transition, formatTime, LIMIT } = createRequire(import.meta.url)('../app.js');
const empty = { elapsed: 0, since: null };

test('the readout always has two minute digits and two second digits', () => {
  for (let seconds=0; seconds<=5999; seconds++) {
    const text = formatTime(seconds * 1000 + 999);
    assert.match(text, /^\d\d:[0-5]\d$/);
    const [m,s] = text.split(':').map(Number);
    assert.equal(m*60+s, seconds);
  }
});

test('reset is locked while running, and pause retains fractional seconds', () => {
  const running = transition(empty, 'toggle', 1000);
  assert.equal(transition(running, 'reset', 1500), running);
  assert.deepEqual(transition(running, 'toggle', 1600), empty);
  const paused = transition(running, 'toggle', 60999);
  assert.equal(formatTime(elapsedAt(paused, 90000)), '00:59');
  const resumed = transition(paused, 'toggle', 90000);
  assert.equal(formatTime(elapsedAt(resumed, 90001)), '01:00');
  assert.deepEqual(transition(paused, 'reset', 90002), empty);
});

test('restored timestamps survive missed callbacks and saturate at 99:59', () => {
  const running = transition(empty, 'toggle', 200);
  const reloaded = restore(JSON.stringify(running));
  assert.equal(elapsedAt(reloaded, 100), 0);
  assert.equal(formatTime(elapsedAt(reloaded, 3600200)), '60:00');
  const end = transition(reloaded, undefined, 10000000);
  assert.deepEqual(end, {elapsed:LIMIT, since:null});
  assert.equal(formatTime(end.elapsed), '99:59');
  assert.deepEqual(transition(end, 'toggle', 10000001), end);
  assert.deepEqual(transition(end, 'reset', 10000002), empty);
});

test('invalid or missing storage falls back to an idle stopwatch', () => {
  for (const value of [null, 'null', '[]', '"bad"', 'bad', '{}',
      '{"schemaVersion":2,"elapsed":1000,"since":null}',
      '{"schemaVersion":"1","elapsed":1000,"since":null}',
      '{"elapsed":-1,"since":null}', '{"elapsed":100,"since":"bad"}']) {
    assert.deepEqual(restore(value), empty, String(value));
  }
  assert.deepEqual(restore('{"schemaVersion":1,"elapsed":42000,"since":null}'), { elapsed: 42000, since: null });
  assert.deepEqual(restore('{"elapsed":42000,"since":null}'), { elapsed: 42000, since: null });
});

test('R2 spec: Open Graph, CSS tokens, reduced motion, escape banner and offline safety', () => {
  const html = read('index.html');
  const css = read('style.css');
  const offline = read('offline.html');
  for (const tag of ['og:type', 'og:title', 'og:description']) {
    assert.match(html, new RegExp(`<meta property="${tag}" content="[^"]+">`));
    assert.match(offline, new RegExp(`<meta property="${tag}" content="[^"]+">`));
  }
  assert.match(html, /<meta property="og:url" content="https:\/\/peterkuo\.github\.io\/simple-stopwatch\/">/);
  assert.match(html, /<meta property="og:image" content="https:\/\/peterkuo\.github\.io\/simple-stopwatch\/icons\/app-512\.png">/);
  for (const token of ['--bg:', '--surface:', '--ink:', '--accent:', '--line:', '--radius:', '--tap-min:']) {
    assert.ok(css.includes(token), 'missing token ' + token);
  }
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(html, /id="errorBanner"[^>]*hidden/);
  assert.match(offline, /id="errorBanner"[^>]*hidden/);
  assert.match(read('app.js'), /window\.onerror\s*=/);
  assert.match(read('app.js'), /unhandledrejection/);
  assert.match(read('app.js'), /event\.key\s*===\s*'\?'/);
  assert.match(read('app.js'), /schemaVersion:\s*SCHEMA_VERSION/);
});

test('the sitemap and alternate links cover the default page and all languages', () => {
  const home = 'https://peterkuo.github.io/simple-stopwatch/';
  const expected = [['x-default',home], ...Object.keys(messages).map(lang=>[lang,home+'?lang='+lang])];
  const html = read('index.html');
  assert.ok(html.includes('<link rel="canonical" href="'+home+'">'));
  const alternates = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)];
  assert.deepEqual(alternates.map(match=>match.slice(1)),expected);
  const locations = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)];
  assert.deepEqual(locations.map(match=>match[1]),expected.map(pair=>pair[1]));
  assert.ok(read('README.md').includes(home));
});

test('GoatCounter counts only public online stopwatch views and never binds events', () => {
  const home = 'https://peterkuo.github.io/simple-stopwatch/';
  const { matchLanguage } = createRequire(import.meta.url)('../locales.js');
  function scriptsFor(url, onLine = true) {
    const scripts = [];
    const document = {
      querySelector: () => ({href:home}),
      getElementById: () => ({addEventListener(){}}),
      createElement(tag) { assert.equal(tag, 'script'); return {dataset:{}}; },
      head: {appendChild(script) {scripts.push(script);}}
    };
    runInNewContext(read('site.js'), {document, location:new URL(url), navigator:{onLine},
      URLSearchParams, matchLanguage});
    return scripts;
  }
  for (const suffix of ['', 'index.html', ...Object.keys(messages).map(code=>'?lang='+code)]) {
    const scripts = scriptsFor(home + suffix);
    assert.equal(scripts.length,1);
    const [script] = scripts;
    assert.equal(script.src,'https://gc.zgo.at/count.js');
    assert.equal(script.async,true);
    assert.equal(script.referrerPolicy,'origin');
    assert.equal(script.dataset.goatcounter,'https://taione.goatcounter.com/count');
    assert.deepEqual(JSON.parse(script.dataset.goatcounterSettings), {
      path:'/simple-stopwatch/',title:'simple-stopwatch',referrer:'',no_events:true
    });
  }
  assert.deepEqual(scriptsFor(home,false),[]);
  for (const url of ['http://127.0.0.1:4198/', 'file:///offline.html',
    home.replace('https:','http:'), home.replace('github.io','github.io.example.org'),
    home.replace('simple-',''), home+'offline.html', home+'test/',home+'?lang=zh-TW&extra=value',
    home+'?lang=unknown',home+'?source=private',home+'#private']) {
    assert.deepEqual(scriptsFor(url),[],url);
  }
  assert.doesNotMatch(read('sw.js'), /goatcounter|gc\.zgo\.at/i);
  assert.doesNotMatch(read('offline.html'), /goatcounter|gc\.zgo\.at/i);
});

test('all localized install files match the directory and are cached', () => {
  const worker = read('sw.js');
  for (const [file, contents] of Object.entries(homeFiles())) {
    assert.equal(read(file), contents, file);
    assert.ok(worker.includes("'./" + file + "'"), file);
  }
});

test('browser launches advance independently from installed windows, including offline retries',async()=>{
  const scope='https://example.org/app/';
  const events={}, state={manual:1,browser:1};
  let online=2, checks=0, broken=false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key=>({
      match:async()=>version(state[mode(key)]),
      addAll:async()=>{if(broken)throw Error('offline');state[mode(key)]=online;}
    }),
    match:async(file,{cacheName})=>new Response('<head></head><script src="./app.js"></script>'+state[mode(cacheName)])
  };
  const self={registration:{scope},addEventListener(k,fn){events[k]=fn;}};
  runInNewContext(read('sw.js'),{self,caches,Request:class {}, Response,URL,setTimeout,clearTimeout,
    fetch:async()=>{checks++;return version(online);}});
  async function open(search){
    let result;
    events.fetch({request:{url:scope+search,mode:'navigate',method:'GET'},respondWith(p){result=p;}});
    return (await result).text();
  }
  assert.match(await open('?lang=ja'),/navigator.standalone/);
  assert.match(await open('?__launch=installed'),/__assets=installed.*1$/);
  assert.equal(checks,0);
  assert.match(await open('?__launch=browser'),/__assets=browser.*2$/);
  assert.equal(checks,1);
  online=3;broken=true;
  assert.match(await open('?__launch=browser'),/__assets=browser.*2$/);
  assert.equal(checks,2);
  broken=false;
  assert.match(await open('?__launch=installed'),/__assets=installed.*1$/);
  assert.equal(checks,2);
  assert.match(await open('?__launch=browser'),/__assets=browser.*3$/);
  assert.deepEqual(state,{manual:1,browser:3});
});

test('Traditional Chinese stopwatch title, installation and offline name agree', () => {
  const name = '極簡碼表';
  const manifest = JSON.parse(read('manifest-zh-TW.webmanifest'));
  assert.equal(manifest.name, name);
  assert.equal(manifest.short_name, name);
  assert.equal(JSON.parse(read('tools/directory-names.json'))['zh-TW'], name);
  for (const file of ['home-names.js','offline.html']) assert.ok(read(file).includes('"zh-TW": "'+name+'"'));
});

test('R042 attribution and footer webApps link appear in web and offline builds', () => {
  for (const file of ['index.html', 'offline.html']) {
    const html = read(file);
    assert.match(html, /<span class="version-line" dir="ltr"><small id="version"><\/small> <small class="credit">by TaiOne<\/small><\/span>/);
    assert.match(html, /<a id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer" data-text="moreApps">[^<]+<\/a>/);
    assert.doesNotMatch(html, /tabindex=/i);
  }
  for (const [lang, t] of Object.entries(messages)) {
    assert.ok(t.moreApps.includes('TaiOne') && t.moreApps.includes('↗'), lang + ' moreApps');
    assert.ok(t.moreAppsLabel.includes('TaiOne'), lang + ' moreAppsLabel');
  }
});

test('R053 share button stays at top of Help dialog, never on main screen', () => {
  for (const file of ['index.html', 'offline.html']) {
    const html = read(file);
    const main = html.match(/<main\b[\s\S]*?<\/main>/)[0];
    assert.doesNotMatch(main, /id="share"/);
    assert.match(html, /<dialog\b[\s\S]*?<\/form>\s*<div class="share-box">[\s\S]*?id="share"[\s\S]*?id="language"/);
  }
  for (const [lang, t] of Object.entries(messages)) {
    for (const key of ['share', 'shareCopied', 'shareManual']) assert.ok(t[key]?.trim(), lang + ' ' + key);
  }
});

test('R034 Help explanations highlight key phrases with balanced bold markers', () => {
  for (const [lang, t] of Object.entries(messages)) {
    for (const key of ['usage', 'updates', 'downloadHelp', 'fixedVersion', 'installApple', 'installAndroid']) {
      const value = t[key];
      const count = (value.match(/\*\*/g) || []).length;
      assert.ok(count >= 2 && count % 2 === 0, `${lang}.${key} bold count=${count}`);
      assert.ok(!(value.startsWith('**') && value.endsWith('**') && count === 2), `${lang}.${key} whole paragraph bold`);
    }
  }
});

test('R037 from=webApps overrides standalone mode and uses browser cache', async () => {
  const scope = 'https://example.org/app/';
  const events = {}, state = { manual: 1, browser: 1 };
  let online = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key => ({
      match: async () => version(state[mode(key)]),
      addAll: async () => { state[mode(key)] = online; }
    }),
    match: async (file, { cacheName }) => new Response('<head></head><script src="./app.js"></script>' + state[mode(cacheName)])
  };
  const self = { registration: { scope }, addEventListener(k, fn) { events[k] = fn; } };
  runInNewContext(read('sw.js'), { self, caches, Request: class {}, Response, URL, setTimeout, clearTimeout,
    fetch: async () => version(online) });
  let result;
  events.fetch({ request: { url: scope + '?lang=zh-TW&from=webApps', mode: 'navigate', method: 'GET' }, respondWith(p) { result = p; } });
  const body = await (await result).text();
  assert.match(body, /__assets=browser.*2$/);
  assert.deepEqual(state, { manual: 1, browser: 2 });

  // site.js strips from=webApps and forces browser mode even when navigator.standalone is true
  const hint = { dataset: { text: 'browserUpdates' } };
  const elements = { update: { hidden: false }, updateStatus: { dataset: {} }, language: { addEventListener() {} } };
  let replacedUrl = null;
  const canonical = { href: 'https://peterkuo.github.io/simple-stopwatch/' };
  const loc = new URL('https://peterkuo.github.io/simple-stopwatch/?lang=zh-TW&from=webApps');
  const scripts = [];
  const doc = {
    documentElement: { lang: 'zh-TW' },
    getElementById: id => elements[id],
    querySelector: q => q === 'link[rel="canonical"]' ? canonical : q === '[data-text="browserUpdates"]' ? hint : { open: false },
    createElement: () => ({ dataset: {} }),
    head: { appendChild(s) { scripts.push(s); } }
  };
  const active = { postMessage() {} };
  runInNewContext(read('site.js'), {
    document: doc,
    navigator: { standalone: true, onLine: true, serviceWorker: { controller: active, register: async () => ({}), ready: Promise.resolve({ active }) } },
    history: { state: null, replaceState(_s, _t, u) { replacedUrl = u; loc.href = u; } },
    messages, RELEASE: 'v014', watch: { elapsed: 0, since: null },
    matchLanguage: code => code === 'zh-TW' ? 'zh-TW' : null,
    URL, URLSearchParams, location: loc
  });
  assert.equal(replacedUrl, 'https://peterkuo.github.io/simple-stopwatch/?lang=zh-TW');
  assert.equal(elements.update.hidden, true);
  assert.equal(hint.dataset.text, 'browserUpdates');
  assert.equal(scripts.length, 1);
});

test('v016 REVIEW fixes: Help hierarchy, LICENSE new-tab, colon state and Space/R shortcuts', () => {
  const html = read('index.html');
  const offline = read('offline.html');
  const css = read('style.css');
  const app = read('app.js');
  assert.match(html, /<a href="\.\/LICENSE" target="_blank" rel="noopener noreferrer" dir="ltr">/);
  assert.match(html, /class="story"[\s\S]*?<details id="advanced">[\s\S]*?id="update"[\s\S]*?id="offline"[\s\S]*?id="versions"[\s\S]*?<\/details>/);
  assert.doesNotMatch(offline, /id="advanced"/);
  assert.match(html, /<g class="colon"/);
  assert.match(css, /#digits\.running \.colon/);
  assert.match(css, /#digits\.paused \.colon/);
  assert.match(css, /#offline \.shortcut-hint\s*\{\s*display:\s*none;\s*\}/);
  assert.match(app, /event\.code\s*===\s*'Space'/);
  assert.match(app, /event\.code\s*===\s*'KeyR'/);
});

import '../tests/constitution.test.mjs';
