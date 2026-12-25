/* إلول — offline support.
   Shell (HTML, JS, CSS, fonts, avatar, background, og-cover) is precached on
   install. PDFs, audio and lecture images are cached the first time they are
   opened. Videos stay network-only on purpose (too big to keep on a phone). */
const VERSION = 'v125';
const SHELL = 'elol-shell-' + VERSION;
// Keep existing offline downloads; only the shell changed.
const RUNTIME = 'elol-runtime-v14';
const QURAN_CACHE = 'elol-quran-audio-v1';
const MAX_QURAN_TRACKS = 3;
const BASE = new URL('./', self.location.href).pathname; // '/elol/'
// Retired pages must not be served from an old offline cache.
function isRetiredStats(pathname) {
  try { pathname = decodeURIComponent(pathname); } catch (e) { return false; }
  return pathname === BASE + 'stats.html' || pathname === BASE + 'stats.json';
}
/* Media (lecture videos, lecture audio) is network-only: iOS Safari will not
   play media that a service worker answers through fetch(). */
const MEDIA_RE = /\.(mp4|m4v|webm|mov|m4a)$/i;
const MEDIA_DIR_RE = /\/videos\/|\/audio\/theory-obgyn\//i;
/* small audio files (gate salawat, greeting, khair) are precached so the
   "صلّي على النبي" button and the name gate keep working with no connection */
const AUDIO = ['gate-salawat-v2.mp3', 'greeting.mp3', 'khair.mp3', 'salawat.mp3', 'salawat-v2.mp3'];

function abs(p) {
  return new URL(p, self.location.href).href;
}

const OFFLINE_PAGE = [
  '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width,initial-scale=1">',
  '<title>اللول ملخصات تمريض | مفيش نت</title>',
  '<style>body{margin:0;padding:40px 22px;background:#f2ebdf;color:#33302b;',
  'font-family:"Cairo",-apple-system,Arial,sans-serif;line-height:1.9;text-align:center}',
  'h1{font-size:22px;margin:0 0 10px}p{color:#6f675d;font-size:15px;margin:0}</style></head>',
  '<body><h1>الصفحة مش متخزنة لسه</h1>',
  '<p>افتح الموقع مرة واحدة والنت شغال، وبعد كده هيفتح من غيره.</p>',
  '</body></html>'
].join('');

/* ---- install: precache the app shell ---- */

async function shellUrls() {
  const urls = new Set();
  const htmlRes = await fetch(abs('index.html'), { cache: 'reload' });
  if (htmlRes.ok) {
    const html = await htmlRes.text();
    for (const m of html.matchAll(/(?:src|href)="(\.\/[^"]+\.(?:js|css|jpe?g|png|webp|woff2?)(?:\?[^"]*)?)"/g)) {
      urls.add(abs(m[1]));
    }
  }
  // fonts declared inside the built stylesheet
  for (const css of [...urls].filter((u) => u.endsWith('.css'))) {
    try {
      const r = await fetch(css, { cache: 'reload' });
      if (!r.ok) continue;
      const text = await r.text();
      for (const m of text.matchAll(/url\((['"]?)(\.\/[^'")]+\.(?:woff2?|ttf|otf|jpe?g|png|webp))\1\)/g)) {
        urls.add(abs(m[1] ? m[2] : m[2]));
      }
    } catch (e) {}
  }
  // shell images referenced only from the app bundle
  const js = [...urls].find((u) => /\/assets\/index-[^/]+\.js$/.test(u));
  if (js) {
    try {
      const r = await fetch(js, { cache: 'reload' });
      if (r.ok) {
        const text = await r.text();
        for (const m of text.matchAll(/new URL\("((?:avatar|intro-bg)[^"]+\.(?:jpe?g|png|webp))",import\.meta\.url\)/g)) {
          urls.add(abs('assets/' + m[1]));
        }
      }
    } catch (e) {}
  }
  return [...urls];
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    const core = [abs('./'), abs('index.html'), abs('og-cover.jpg'), abs('icon-elol-192-v2.png'),
      abs('ghalati.html'), abs('ghalati-v1.css'), abs('ghalati-v1.js'),
      abs('mistakes-v1.css'), abs('mistakes-v1.js'),
      abs('curriculum-v1.css'), abs('curriculum-v1.js'),
      abs('y/'), abs('y/spec-1/'), abs('y/spec-2/'),
      abs('y/spec-1/health-assessment-clinical/'), abs('y/spec-2/obgyn-practical/')]
      .concat(AUDIO.map((f) => abs('audio/' + f)));
    await Promise.all(core.map(async (u) => {
      try { await cache.add(new Request(u, { cache: 'reload' })); } catch (e) {}
    }));
    let extra = [];
    try { extra = await shellUrls(); } catch (e) {}
    await Promise.all(extra.map(async (u) => {
      try {
        if (!(await cache.match(u))) await cache.add(new Request(u, { cache: 'reload' }));
      } catch (e) {}
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter((k) => k.indexOf('elol-') === 0 && k !== SHELL && k !== RUNTIME && k !== QURAN_CACHE)
          .map((k) => caches.delete(k))
    );
    await Promise.all(keys.filter((k) => k.indexOf('elol-') === 0 &&
      (k === SHELL || k === RUNTIME || k === QURAN_CACHE)).map(async (k) => {
      const cache = await caches.open(k);
      const requests = await cache.keys();
      await Promise.all(requests.filter((r) => isRetiredStats(new URL(r.url).pathname))
        .map((r) => cache.delete(r)));
    }));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting();
});

/* ---- helpers ---- */

async function cacheFirst(req, url, cacheName) {
  const key = url.origin + url.pathname; // ignore ?lease= and other query noise
  const hit = (await caches.match(key)) || (await caches.match(req, { ignoreSearch: true }));
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res && res.ok && res.status === 200 && res.type === 'basic') {
      const cache = await caches.open(cacheName);
      cache.put(key, res.clone()).catch(() => {});
    }
    return res;
  } catch (e) {
    return new Response('', { status: 504, statusText: 'offline' });
  }
}

async function networkThenCache(req, url) {
  try {
    const res = await fetch(req);
    if (res && res.ok && res.status === 200 && res.type === 'basic') {
      const cache = await caches.open(RUNTIME);
      cache.put(url.origin + url.pathname, res.clone()).catch(() => {});
    }
    return res;
  } catch (e) {
    const hit = await caches.match(url.origin + url.pathname);
    if (hit) return hit;
    return new Response('', { status: 504, statusText: 'offline' });
  }
}

/* drop shell JS/CSS from a build that is no longer referenced */
async function pruneShell(html) {
  const keep = new Set();
  for (const m of html.matchAll(/(?:src|href)="(\.\/[^"]+\.(?:js|css))"/g)) {
    keep.add(abs(m[1]));
  }
  const cache = await caches.open(SHELL);
  for (const req of await cache.keys()) {
    if (/\/assets\/[^/]+\.(?:js|css)$/.test(new URL(req.url).pathname) && !keep.has(req.url)) {
      await cache.delete(req);
    }
  }
}

/* navigation: always try the network so a new build lands, fall back to cache */
async function handleDoc(req) {
  const url = new URL(req.url);
  const isIndex = url.pathname === BASE || url.pathname === BASE + 'index.html';
  /* the app shell lives under index.html; any other page keeps its own key */
  const key = isIndex ? abs('index.html') : url.origin + url.pathname;
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 7000);
    const res = await fetch(req, { signal: ctrl.signal, cache: 'no-store' });
    clearTimeout(timer);
    if (res && res.ok && res.status === 200) {
      const html = await res.clone().text();
      const cache = await caches.open(SHELL);
      cache.put(key, new Response(html, {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      })).catch(() => {});
      if (isIndex) pruneShell(html).catch(() => {});
      return res;
    }
    throw new Error('status ' + (res && res.status));
  } catch (e) {
    const hit = (await caches.match(key)) || (await caches.match(abs('./')));
    if (hit) return hit;
    return new Response(OFFLINE_PAGE, {
      status: 200,
      headers: { 'Content-Type': 'text/html; charset=utf-8' }
    });
  }
}

/* Quran audio is requested through this same-origin route so this worker can
   keep a bounded local copy. Only the known CDN's recitation files are allowed. */
function quranSource(url) {
  const raw = url.searchParams.get('src');
  if (!raw) return null;
  try {
    const source = new URL(raw);
    if (source.protocol !== 'https:' || source.hostname !== 'cdn.mp3quran.net' || source.port ||
        !/^\/audio\/[a-z0-9-]+\/r\d+\/\d{3}\.mp3$/i.test(source.pathname)) return null;
    return source;
  } catch (e) { return null; }
}

async function trimQuranCache(cache) {
  const keys = await cache.keys();
  while (keys.length > MAX_QURAN_TRACKS) {
    await cache.delete(keys.shift());
  }
}

async function quranStatus(url) {
  const source = quranSource(url);
  if (!source) return new Response('Bad audio source', { status: 400 });
  const cache = await caches.open(QURAN_CACHE);
  const available = !!(await cache.match(source.href));
  return new Response(JSON.stringify({ available }), {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

async function quranAudio(event, request, url) {
  const source = quranSource(url);
  if (!source) return new Response('Bad audio source', { status: 400 });
  const cache = await caches.open(QURAN_CACHE);
  const hit = await cache.match(source.href);
  if (hit) return hit;

  try {
    // Do not forward the media element's Range header. Fetch the complete CORS-enabled
    // MP3 once so the cached copy can satisfy later playback while offline.
    const response = await fetch(source.href, { mode: 'cors', credentials: 'omit' });
    if (!response.ok) return response;
    const saving = cache.put(source.href, response.clone()).then(() => trimQuranCache(cache));
    saving.catch(() => {});
    try { event.waitUntil(saving); } catch (e) {}
    return response;
  } catch (e) {
    return new Response('', { status: 504, statusText: 'offline' });
  }
}

/* ---- fetch routing ---- */

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf(BASE) !== 0) return;
  if (isRetiredStats(url.pathname)) {
    event.respondWith(new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } }));
    return;
  }
  if (url.pathname === BASE + '__quran-audio-status') {
    event.respondWith(quranStatus(url));
    return;
  }
  if (url.pathname === BASE + '__quran-audio') {
    event.respondWith(quranAudio(event, req, url));
    return;
  }
  if (/\/sw\.js$/i.test(url.pathname)) return; // never intercept our own script
  if (MEDIA_RE.test(url.pathname) || MEDIA_DIR_RE.test(url.pathname)) return; // media: network only

  if (/\.pdf$/i.test(url.pathname)) {
    event.respondWith(cacheFirst(req, url, RUNTIME));
    return;
  }
  if (req.mode === 'navigate') {
    event.respondWith(handleDoc(req));
    return;
  }
  if (/\.(?:woff2?|ttf|otf)$/i.test(url.pathname)) {
    event.respondWith(cacheFirst(req, url, RUNTIME));
    return;
  }
  if (/\/(?:assets|audio)\//.test(url.pathname) ||
      /\.(?:png|jpe?g|webp|svg|gif|mp3|wav|ogg)$/i.test(url.pathname)) {
    event.respondWith(cacheFirst(req, url, RUNTIME));
    return;
  }
  event.respondWith(networkThenCache(req, url));
});
