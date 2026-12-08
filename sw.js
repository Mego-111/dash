const CACHE="dash-v3";
self.addEventListener("install",e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(["./","./index.html"])).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
// serve the saved copy first, refresh it in the background when there is internet
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET"||/tile\.openstreetmap|nominatim|project-osrm/.test(e.request.url))return;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(e.request,{ignoreSearch:true});
    const net=fetch(e.request).then(r=>{if(r.ok||r.type==="opaque")c.put(e.request,r.clone());return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net;
  }));
});
