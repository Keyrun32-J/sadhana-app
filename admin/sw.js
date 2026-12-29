// The phone app of KJ's admin page. The app itself (never any numbers or names) is kept on the phone, so that it opens at once; a new version is fetched as soon as there is one, and the page then takes it over (customers/index.html, "a newer version"). Also the soft alert, which carries nothing of the message.
const V = '1b1c6df729', SHELL = ['./', 'start.js?v=' + V, 'admin.css?v=' + V, 'admin.js?v=' + V, 'round-192.png', 'inter-latin.woff2'];
addEventListener('install', (e) => e.waitUntil((async () => {
  const c = await caches.open('admin-' + V); await c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })));
  if (!(await (await c.match('./')).text()).includes('admin.js?v=' + V)) { await caches.delete('admin-' + V); throw new Error('the website is still between two versions'); } await skipWaiting();
})()));
addEventListener('activate', (e) => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('admin-') && k !== 'admin-' + V) await caches.delete(k); await clients.claim(); })()));
addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || !u.href.startsWith(registration.scope)) return; // the numbers come from elsewhere and are never kept
  const page = e.request.mode === 'navigate'; if (!page && !u.search.startsWith('?v=') && !/\.(png|woff2)$/.test(u.pathname)) return;
  e.respondWith((async () => { const c = await caches.open('admin-' + V), hit = await c.match(page ? './' : e.request); if (hit) return hit; const r = await fetch(e.request); if (r.ok && !page && /\.woff2$/.test(u.pathname)) c.put(e.request, r.clone()); return r; })());
});
addEventListener('push', (e) => e.waitUntil(registration.showNotification('New message in Sadhana', { body: 'Open the admin app to read and answer.', tag: 'message', renotify: true, icon: 'round-192.png' })));
addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then((L) => { const w = L.find((c) => c.url.startsWith(registration.scope)); if (w) { w.postMessage('msg'); return w.focus(); } return clients.openWindow('./#msg'); })); });
