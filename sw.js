const CACHE = 'compraaqui-v11';
const ASSETS = [
  './', './index.html', './styles.css', './app.js', './manifest.webmanifest',
  './icon.svg', './icon-192.png', './icon-512.png', './apple-touch-icon.png',
  './vendor/lottie.min.js', './burger-anim.js', './sync.js',
  './img/hero.jpg', './img/burger-classico.jpg', './img/burger-duplo.jpg',
  './img/burger-frango.jpg', './img/burger-picante.jpg', './img/burger-veggie.jpg',
  './img/batata-frita.jpg', './img/batata-rustica.jpg', './img/onion-rings.jpg',
  './img/mandioca.jpg', './img/refri.jpg', './img/sumo.jpg', './img/agua.jpg',
  './img/cuca.jpg', './img/mousse.jpg'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== 'GET') return;
  /* A API é sempre rede: nada de menu/pedidos em cache. */
  if (u.pathname.startsWith('/api/')) return;
  /* A interface vem sempre da rede (com fallback offline), para as
     atualizações aparecerem logo depois de um deploy. */
  const fresco = e.request.mode === 'navigate' || /\/(index\.html|styles\.css|app\.js|sync\.js)$/.test(u.pathname) || u.pathname === '/manifest.webmanifest';
  if (fresco) {
    e.respondWith(
      fetch(e.request).then(resp => {
        const copia = resp.clone();
        caches.open(CACHE).then(c => c.put(e.request, copia));
        return resp;
      }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(r =>
      r || fetch(e.request).then(resp => {
        const copia = resp.clone();
        caches.open(CACHE).then(c => c.put(e.request, copia));
        return resp;
      }).catch(() => Promise.reject())
    )
  );
});

/* Notificações push (novos pedidos), mesmo com a app fechada ou o ecrã bloqueado. */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) {}
  const titulo = d.titulo || 'CompraAqui · novo pedido';
  e.waitUntil(self.registration.showNotification(titulo, {
    body: d.corpo || '',
    icon: './icon-192.png',
    badge: './icon-192.png',
    tag: 'pitaaki-pedido',
    /* re-alerta mesmo que já exista uma notificação: som + vibração */
    renotify: true,
    vibrate: [300, 120, 300, 120, 600],
    silent: false,
    /* fica no ecrã até o utilizador a abrir ou dispensar */
    requireInteraction: true,
    timestamp: Date.now(),
    actions: [{ action: 'abrir', title: 'Abrir painel' }],
    data: { url: d.url || './' },
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || './';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if ('focus' in c) return c.focus();
    return clients.openWindow(url);
  }));
});
