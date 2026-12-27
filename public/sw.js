/* 2TF529 service worker */
const PREFIX = '2tf529-';
const VERSION = '20261225-1';
const SHELL = PREFIX + 'shell-' + VERSION;
const DATA = PREFIX + 'data-' + VERSION;
const MEDIA = PREFIX + 'media-' + VERSION;
const PINNED = '2tf529-pinned-exams-v1';
const SYNC_HTML = ['./thi.html', './on-tap.html', './lich-su.html'];
const SYNC_SCRIPT = /^\/js\/(supabase|exam|history|ontap|study-learning)\.js\?v=sync-[a-f0-9]{12}$/;
const PRECACHE = [
  './index.html', './explore.html', './on-tap.html', './thi.html', './lich-su.html',
  './css/style.css?v=20261225-1', './js/theme.js?v=20261225-1',
  './js/explore.js?v=20261225-1', './js/ontap.js?v=20261225-1', './js/exam.js?v=20261225-1',
  './js/history.js?v=20261225-1', './js/study-tools.js?v=20261225-1', './js/study-data.js?v=20261225-1-hts', './js/study-learning.js?v=20261225-1',
  './js/security.js?v=20261225-1', './js/shield.js?v=20261225-1',
  './data/taxonomy.json?v=20261225-1', './data/taxonomy.json?v=20261225-1-hts'
];
const limits = { [SHELL]: 80, [DATA]: 45, [MEDIA]: 80 };
const cacheWrites = new Map();

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL);
    await cache.addAll(PRECACHE);
    const scripts = new Set();
    for (const path of SYNC_HTML) {
      const page = await cache.match(path);
      if (!page) continue;
      const html = await page.text();
      for (const [, src] of html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)) {
        if (SYNC_SCRIPT.test(src)) scripts.add(src);
      }
    }
    await cache.addAll([...scripts]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  const current = new Set([...Object.keys(limits), PINNED]);
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => (key.startsWith(PREFIX) || /^stu-static-v\d+$/.test(key)) && !current.has(key))
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

function store(name, cache, request, response) {
  const operation = (cacheWrites.get(name) || Promise.resolve()).then(async () => {
    await cache.delete(request);
    await cache.put(request, response);
    const keys = await cache.keys();
    const protectedUrls = name === SHELL ? new Set(PRECACHE.map(path => new URL(path, self.location).href)) : new Set();
    if (name === SHELL) {
      const latest = new Map();
      for (const key of keys) {
        const url = new URL(key.url);
        if (SYNC_SCRIPT.test(url.pathname + url.search)) latest.set(url.pathname, key.url);
      }
      for (const url of latest.values()) protectedUrls.add(url);
    }
    const removable = keys.filter(key => !protectedUrls.has(key.url));
    await Promise.all(removable.slice(0, Math.max(0, keys.length - limits[name])).map(key => cache.delete(key)));
  }).catch(() => {});
  cacheWrites.set(name, operation);
  return operation;
}

function offline(type) {
  if (type === 'json') {
    return new Response(JSON.stringify({ error: 'offline' }), {
      status: 503, headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }
  return new Response(type === 'page' ? 'Trang này chưa có sẵn khi ngoại tuyến.' : '', {
    status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
}

async function respond(request, key, name, type, cacheFirst) {
  const cache = await caches.open(name);
  if (cacheFirst) {
    const cached = await cache.match(key);
    if (cached) return cached;
  }
  try {
    const response = await fetch(request);
    const contentType = response.headers.get('Content-Type') || '';
    const validType = type === 'json' ? /\bjson\b/i.test(contentType) :
      type === 'page' ? /^text\/html\b/i.test(contentType) :
      type === 'media' ? /^(?:image|font)\//i.test(contentType) : !/^text\/html\b/i.test(contentType);
    if (response.ok && validType && response.type !== 'opaque' && !/\bno-store\b/i.test(response.headers.get('Cache-Control') || '')) {
      await store(name, cache, key, response.clone());
    }
    return type === 'json' && response.ok && !validType
      ? new Response('{"error":"invalid_content_type"}', { status: 502, headers: { 'Content-Type': 'application/json' } })
      : response;
  } catch {
    const pinned = type === 'json' && await caches.open(PINNED);
    return (pinned && await pinned.match(key)) || (await cache.match(key)) || offline(type);
  }
}

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.endsWith('/sw.js')) return;

  const path = url.pathname;
  // Let course data obey its HTTP cache policy. Do not intercept media or PDF ranges.
  if (path.startsWith('/courses/') || request.headers?.has('Range') ||
      /^(audio|video|iframe|embed|object)$/.test(request.destination)) return;
  if (request.mode === 'navigate') {
    // The static page reads its own query parameters, including the exam ID.
    url.search = '';
    if (path === '/') url.pathname = '/index.html';
    else if (/^\/(explore|on-tap|thi|lich-su|tai-khoan|dashboard|ung-ho|labs|math-space|may-tinh)$/.test(path)) url.pathname += '.html';
    else if (/^\/nuot-ngoai-ngu(?:\/(?:kanji|hsk|topik|toeic))?$/.test(path)) url.pathname += '.html';
    event.respondWith(respond(request, url.href, SHELL, 'page', false));
  } else if (path.startsWith('/data/') && path.endsWith('.json')) {
    const cache = path === '/data/taxonomy.json' ? SHELL : DATA;
    event.respondWith(respond(request, request, cache, 'json', false));
  } else if (/\.(css|js)$/.test(path)) {
    const immutable = url.searchParams.has('v') && !['localhost', '127.0.0.1'].includes(url.hostname);
    event.respondWith(respond(request, request, SHELL, 'script', immutable));
  } else if (/\.(png|jpe?g|webp|avif|svg|ico|woff2?|ttf)$/.test(path)) {
    event.respondWith(respond(request, request, MEDIA, 'media', true));
  }
});
