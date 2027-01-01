// One House · service worker: keeps the app's own screens on the phone (works on weak network)
// and shows phone alerts. It NEVER stores Supabase replies (messages, files, photos).
const CACHE = 'onehouse-v136';
const SHELL = ['./', './index.html', './app.js', './app.js?v=136', './splash.js?v=136', './onehouse-core.js?v=136', './i18n-ha.js?v=136', './i18n-ha-admin.js?v=136', './config.js', './manifest.webmanifest',
               './icons/icon-192.png', './icons/icon-512.png', './icons/icon-180.png', './icons/apple-touch-icon.png', './icons/maskable-192.png', './icons/maskable-512.png', './img/minhaj-logo.webp', './img/fadraf-logo.webp', './img/ais-logo-264.webp', './img/pta-forum.webp'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' }))))); self.skipWaiting(); });   // 'reload' skips the browser's old copies
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
// Same-site files only: network first (so updates arrive), the saved copy when offline.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;   // Supabase and Google pass straight through
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {   // always ask GitHub for the newest copy, so all files match
    const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});

// A phone alert arrives: show "New message from <house>". The text of the message is never in it.
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch { /* plain alert */ }
  e.waitUntil(Promise.all([self.registration.showNotification(d.title || 'One House', {
    body: d.body || 'You have a new message', icon: './icons/icon-192.png', badge: './icons/icon-192.png',
    tag: d.tag || 'onehouse', renotify: true, silent: false,         // never silent: the phone plays its alert sound
    requireInteraction: !!d.call || d.open === 'members',          // a call or an approval alert stays until tapped (22 Dec 2026)
    vibrate: d.call ? [600, 300, 600, 300, 600, 300, 600] : d.open === 'members' ? [400, 200, 400, 200, 400] : [200, 100, 200], timestamp: Date.now(), data: { chat: d.chat || '', open: d.open === 'members' ? 'members' : '' }
  }), delivered(d)]));
});
// The alert reached this phone: tell One House, so the sender sees two ticks (18 Dec 2026). The note is
// signed by the server for this one person and message, so nobody can fake it. Sent only to our own Supabase.
const DELIVERED_URL = 'https://actrdjzxwswordhuvivx.supabase.co/functions/v1/delivered';
function delivered(d) {
  const id = /^[0-9a-f-]{36}$/i;
  if (!id.test(d.m || '') || !id.test(d.u || '') || !/^[0-9a-f]{64}$/.test(d.t || '')) return Promise.resolve();
  return fetch(DELIVERED_URL, { method: 'POST', mode: 'no-cors', headers: { 'content-type': 'text/plain' },
                                body: JSON.stringify({ m: d.m, u: d.u, t: d.t }) }).catch(() => {});
}
// Tapping the alert opens One House at that chat (or brings the open app to the front).
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const chat = /^[0-9a-f-]{36}$/i.test(e.notification.data?.chat || '') ? '#c=' + e.notification.data.chat : '';
  const target = self.registration.scope + (e.notification.data?.open === 'members' ? '#open=members' : chat);   // approval alert opens Members
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const w of list) if (w.url.startsWith(self.registration.scope)) { w.focus(); return w.navigate(target); }
    return self.clients.openWindow(target);
  }));
});
