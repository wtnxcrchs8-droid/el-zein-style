const CACHE_NAME = 'salon-anas-push-v32';
const APP_SHELL = ['/sa-club-icon-180.png','/sa-club-icon-192.png','/sa-club-icon-512.png','/', '/index.html', '/manifest.json', '/icon-192.png', '/icon-512.png', '/icon-180.png', '/admin-premium.css', '/admin-premium.js', '/customer-cards.css', '/customer-cards.js', '/appointments-premium.css', '/appointments-premium.js', '/appointments-v3.css', '/appointments-v3.js', '/push-confirm.css', '/salon-home.css', '/salon-home.js', '/salon-home-compact.css', '/salon-gold-only.css', '/salon-tabs-fix.css', '/salon-management.css', '/salon-management.js', '/admin-club.css', '/admin-club.js', '/admin-messages.css', '/admin-messages.js'];
self.addEventListener('install', event => {
  // A missing optional asset must not block Web Push on a fresh install.
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache=>Promise.allSettled(APP_SHELL.map(path=>cache.add(path))))
    .catch(error=>console.warn('SA Club cache unavailable:',error))
    .then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(keys=>Promise.all(keys.filter(k=>k.startsWith('salon-anas-push-') && k!==CACHE_NAME).map(k=>caches.delete(k))))
    .catch(error=>console.warn('SA Club cache cleanup unavailable:',error))
    .then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req=event.request;
  if(req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(fetch(req, req.mode === 'navigate' ? {cache:'no-store'} : undefined).then(resp => {
    if(resp && resp.ok){
      const copy=resp.clone();
      event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.put(req,copy)));
    }
    return resp;
  }).catch(()=>caches.match(req).then(cached=>cached||caches.match('/index.html'))));
});
self.addEventListener('push', event => {
  let data={};
  try{data=event.data ? event.data.json() : {}}
  catch{data={body:event.data?event.data.text():''}}
  event.waitUntil(self.registration.showNotification(
    String(data.title||'SALON ANAS 1').slice(0,80),
    {
      body:String(data.body||'Eine neue Nachricht von SALON ANAS 1.').slice(0,240),
      icon:'/icon-192.png', badge:'/icon-192.png',
      data:{url:data.url||'/'}
    }
  ));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  let target;
  try{target=new URL(event.notification.data?.url||'/',self.location.origin)}
  catch{target=new URL('/',self.location.origin)}
  if(target.origin !== self.location.origin) {
    const salonHosts = new Set(['https://salon-anas-1.de','https://www.salon-anas-1.de','https://salon-anas-1.vercel.app','https://el-zein-style.vercel.app']);
    if(!salonHosts.has(target.origin) || target.username || target.password) return;
    const original=target;
    target=new URL(self.location.origin);
    target.pathname=original.pathname;
    target.search=original.search;
    target.hash=original.hash;
  }
  event.waitUntil(self.clients.openWindow(target.href));
});
