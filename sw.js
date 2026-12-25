const CACHE="dinodex-v1",FILES=["./","manifest.webmanifest","apple-touch-icon.png","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("dinodex-")&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
 const url=new URL(e.request.url),root=new URL("./",self.location);
 if(e.request.method!=="GET"||url.origin!==root.origin)return;
 const isPage=url.pathname===root.pathname||url.pathname===root.pathname+"index.html";
 const key=isPage?root.href:url.origin+url.pathname;
 e.respondWith(caches.open(CACHE).then(async c=>{
  const saved=await c.match(key);
  if(!isPage)return saved||fetch(e.request);
  // открываем сохранённую страницу сразу, а новую версию скачиваем на следующий раз
  const fresh=fetch(root.href,{cache:"no-cache"}).then(async r=>{if(r.ok&&!r.redirected)await c.put(key,r.clone());return r});
  e.waitUntil(fresh.catch(()=>{}));
  return saved||fresh;
 }));
});
