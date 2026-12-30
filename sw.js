// Mở được khi mất mạng: khung app lấy mới trước, ảnh và font lấy bản đã lưu trước
const V = 'gozy-2612301236', IMG = 'gozy-img-1', CORE = ['./', 'index.html', 'manifest.webmanifest', 'js/rules.js', 'js/icons.js', 'js/plan.js', 'js/ai.js', 'js/local.js', 'js/app.js', 'data/hot.json', 'data/photos.json', 'data/places.json', 'data/themes.json', 'photos/logo.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('gozy-') && x !== V && x !== IMG).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  const font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname), mine = u.origin === location.origin; if (!mine && !font) return;
  if (font || /\.(jpg|png|webp)$/.test(u.pathname)) return e.respondWith(caches.open(IMG).then(async c => { const h = await c.match(e.request); if (h) return h; const r = await fetch(e.request); if (r.ok || r.type === 'opaque') c.put(e.request, r.clone()); return r; }));
  e.respondWith((async () => { const c = await caches.open(V), key = e.request.mode === 'navigate' ? 'index.html' : e.request; try { const r = await Promise.race([fetch(e.request, { cache: 'no-cache' }), new Promise((_, no) => setTimeout(no, 6000))]); if (r.ok) c.put(key, r.clone()); return r; } catch (x) { return await c.match(key, { ignoreSearch: true }) || Response.error(); } })());
});
