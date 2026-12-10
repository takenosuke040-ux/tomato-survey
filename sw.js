
const C='tomato-survey-v3';

self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(C);
    await c.addAll([
      './',
      './index.html',
      './manifest.webmanifest'
    ]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(
      keys
        .filter(k=>k.startsWith('tomato-survey-v')&&k!==C)
        .map(k=>caches.delete(k))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  if(new URL(e.request.url).origin!==self.location.origin)return;

  e.respondWith((async()=>{
    try{
      const req=new Request(e.request,{cache:'no-store'});
      const response=await fetch(req);

      if(response.ok){
        const c=await caches.open(C);
        await c.put(e.request,response.clone());
      }
      return response;
    }catch(error){
      const cached=await caches.match(e.request);
      if(cached)return cached;
      throw error;
    }
  })());
});

