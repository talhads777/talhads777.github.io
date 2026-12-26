/* Existing root Gojo web-app worker.
 * Cache ownership is explicit: this worker touches only gojo-web-* caches and
 * never intercepts the separately versioned /gojo-frontier/ PWA.
 */
const C='gojo-web-v1.2';
const OWNED_PREFIX='gojo-web-';
const SHELL=['./','./index.html','./manifest.json','./icon-180.png','./icon-512.png'];
const PWA_PREFIX='/gojo-frontier/';

self.addEventListener('install',event=>event.waitUntil(
  caches.open(C).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting())
));

self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys
    .filter(key=>key.startsWith(OWNED_PREFIX)&&key!==C)
    .map(key=>caches.delete(key)));
  await self.clients.claim();
})()));

self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin)return;
  // Let the /gojo-frontier/ worker own its own navigation and static assets.
  if(url.pathname===PWA_PREFIX.slice(0,-1)||url.pathname.startsWith(PWA_PREFIX))return;
  const allowed=SHELL.some(path=>new URL(path,self.registration.scope).pathname===url.pathname);
  if(!allowed)return;
  event.respondWith((async()=>{
    const cache=await caches.open(C);
    try{
      const response=await fetch(req,{cache:'no-store'});
      if(response.ok)await cache.put(req,response.clone());
      return response;
    }catch(error){
      const cached=await cache.match(req);
      if(cached)return cached;
      throw error;
    }
  })());
});
