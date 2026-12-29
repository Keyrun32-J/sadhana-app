// The soft alert of the admin app. Nothing is kept offline, and the alert carries nothing of the message.
addEventListener('install', () => skipWaiting()); addEventListener('activate', (e) => e.waitUntil(clients.claim()));
addEventListener('push', (e) => e.waitUntil(registration.showNotification('New message in Sadhana', { body: 'Open the admin app to read and answer.', tag: 'message', renotify: true, icon: 'round-192.png' })));
addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then((L) => { const w = L.find((c) => c.url.startsWith(registration.scope)); if (w) { w.postMessage('msg'); return w.focus(); } return clients.openWindow('./#msg'); })); });
