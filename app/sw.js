const V = 'sadhana-a134de00792c', FILES = ["about.js", "account.css", "account.js", "add.js", "app.css", "app.js", "chat.js", "city.js", "config.js", "consent.js", "course.js", "days.js", "deck.css", "deck.js", "extras.js", "flow.js", "fly.js", "fonts.css", "glass.css", "growth.js", "hear.js", "icon-180.png", "icon-192.png", "icon-512.png", "icon-mask-512.png", "index.html", "inter-latin-ext-opsz-normal.woff2", "inter-latin-opsz-normal.woff2", "inter-license.txt", "intro.js", "journey.js", "lang.css", "lang.js", "lessons.js", "look.js", "manifest.webmanifest", "more.css", "more.js", "notes.mp3", "pages.js", "phone.css", "phone.js", "pitch.js", "practice.js", "report.js", "server.js", "sizes.css", "strings.js", "strokes.mp3", "sur.css", "sur.js", "tanpura-high.mp3", "tanpura-low.mp3", "touch.css", "touch.js", "words.js"];
addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'no-cache' }))))));
addEventListener('message', (e) => { if (e.data === 'now') skipWaiting(); });
addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('sadhana-') && x !== V).map((x) => caches.delete(x))))));
addEventListener('fetch', (e) => {
  const u = new URL(e.request.url), here = new URL(registration.scope); if (e.request.method !== 'GET' || u.origin !== here.origin || !u.pathname.startsWith(here.pathname)) return;
  const f = u.pathname.slice(here.pathname.length) || 'index.html'; if (!FILES.includes(f)) return;
  e.respondWith(caches.open(V).then((c) => c.match(f)).then((r) => r || fetch(e.request)));
});
