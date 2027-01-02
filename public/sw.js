const CACHE_NAME = 'quiz-revision-offline-v3';
// Bump when replacing a non-hashed texture or app icon.
const ASSETS = 'quiz-assets-v1';
const BUILDER = '/student/builder';
const REVISION = ['/revision', '/self-revision', '/student/revision'];
const TEXTURES = ['brick', 'shingles', 'stone', 'tile', 'wood'].map(name => '/textures/' + name + '.png');
const ICONS = ['/icon-192.png', '/icon-512.png', '/logo.png', '/favicon.ico'];
const RELEASE = '/__builder-release';

function cacheable(response) {
  return response.status === 200 && !response.redirected;
}

// A cache miss is also a normal browser fetch. Storage failures (including
// private browsing and quota limits) must not stop a page from loading.
async function store(cache, request, response) {
  if (cache && cacheable(response)) {
    await cache.put(request, response.clone()).catch(() => {});
  }
  return response;
}

const inflight = new Map();
async function asset(request) {
  const cache = await caches.open(ASSETS).catch(() => null);
  const hit = await cache?.match(request);
  if (hit) return hit;
  const key = new URL(request.url || request, self.location.origin).href;
  if (!inflight.has(key)) {
    inflight.set(key, fetch(request).then(response => store(cache, request, response))
      .finally(() => inflight.delete(key)));
  }
  return (await inflight.get(key)).clone();
}

async function preparePage(path) {
  const response = await fetch(path);
  if (!cacheable(response) || !response.headers.get('Content-Type')?.includes('text/html')) return false;
  // A client-side Next navigation can load RSC without ever fetching the HTML.
  // Cache the actual document and the exact hashed dependencies it references.
  const html = await response.clone().text();
  const files = new Set();
  for (const [, src] of html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)) {
    files.add(src.replaceAll('&amp;', '&'));
  }
  if (!files.size) return false;
  const deps = await Promise.all([...files].map(asset));
  if (!deps.every(cacheable)) return false;
  await (await caches.open(CACHE_NAME)).put(path, response);
  return true;
}

let preparing;
async function prepareBuilder(release) {
  const cache = await caches.open(ASSETS);
  const marker = await cache.match(RELEASE);
  if (marker && await marker.text() === release && await caches.match(BUILDER) && await caches.match('/revision')) return true;
  const [ready, textures, launch] = await Promise.all([
    preparePage(BUILDER), Promise.all(TEXTURES.map(asset)),
    // Installation can precede login, when /revision redirects to /login.
    caches.match('/revision').then(hit => hit || preparePage('/revision')),
  ]);
  if (!ready || !launch || !textures.every(cacheable)) return false;
  await cache.put(RELEASE, new Response(release));
  return true;
}

self.addEventListener('message', event => {
  if (event.data?.type !== 'PREPARE_BUILDER' || !event.data.release) return;
  preparing ??= prepareBuilder(event.data.release).finally(() => { preparing = undefined; });
  event.waitUntil(preparing.then(ready => {
    if (ready) event.source?.postMessage({ type: 'BUILDER_ASSETS_READY' });
  }).catch(() => {}));
});

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(Promise.allSettled([
    ...['/', ...REVISION].map(preparePage),
    ...ICONS.map(asset),
  ]));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if ((name.startsWith('quiz-assets-') && name !== ASSETS) ||
          (name.startsWith('quiz-revision-offline-') && name !== CACHE_NAME)) {
        await caches.delete(name);
      }
    }
    await self.clients.claim();
  })());
});

async function navigate(request, path) {
  const cache = await caches.open(CACHE_NAME).catch(() => null);
  const base = REVISION.find(route => path.startsWith(route));
  try {
    const response = await fetch(request);
    if (cacheable(response)) {
      await store(cache, request, response);
      if (base && request.url !== self.location.origin + base) await store(cache, base, response);
    }
    return response;
  } catch {
    return await cache?.match(request) || await cache?.match(path) ||
      (base && await cache?.match(base)) || await cache?.match('/') ||
      new Response('Connect once to download this page.', { status: 503 });
  }
}

async function revisionData(request) {
  const cache = await caches.open(CACHE_NAME).catch(() => null);
  try {
    return await store(cache, request, await fetch(request));
  } catch {
    return await cache?.match(request) || Response.json([]);
  }
}

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const path = url.pathname;
  if (request.mode === 'navigate') {
    event.respondWith(navigate(request, path));
  } else if (path.startsWith('/_next/static/') || TEXTURES.includes(path) || ICONS.includes(path) ||
             (path === '/_next/image' && url.searchParams.get('url') === '/logo.png')) {
    // Immutable build outputs and the versioned game pack never revalidate on hit.
    event.respondWith(asset(ICONS.includes(path) ? path : request));
  } else if (/^\/api\/(self-)?revision\/(notes|due)/.test(path) ||
             (path === '/api/students' && !url.searchParams.has('includeBlocks'))) {
    event.respondWith(revisionData(request));
  }
  // Auth, builder data, settings, writes and RSC requests stay outside Cache Storage.
});
