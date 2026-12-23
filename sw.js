/* Online: always the newest page. Offline: the last page that was opened. */
const CACHE='font-board',FILES=['./','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  const page=e.request.mode==='navigate',key=page?'./':e.request;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE),old=await c.match(key);
    const net=fetch(page?u.href:e.request,{cache:'no-cache'}).then(r=>{if(r.ok)e.waitUntil(c.put(key,r.clone()));return r});
    if(!old)return net;
    /* a dead or very slow connection does not hold up opening */
    return Promise.race([net.then(r=>r.ok?r:old),new Promise(r=>setTimeout(r,5000,old))]).catch(()=>old);
  })());
});
