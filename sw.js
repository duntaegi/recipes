const VERSION='recipes-v12';
const SHELL=['./','index.html','recipes.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-180.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  const own=url.origin===self.location.origin;
  const sdk=url.host==='www.gstatic.com'&&url.pathname.startsWith('/firebasejs/');
  if(!own&&!sdk)return; // Firebase 실시간 연결 등은 건드리지 않음
  if(sdk){ // 라이브러리는 버전 고정이라 캐시 우선
    e.respondWith(caches.match(req).then(r=>r||fetch(req).then(res=>{const c=res.clone();caches.open(VERSION).then(x=>x.put(req,c));return res})));
    return;
  }
  e.respondWith(
    fetch(req,{cache:'no-cache'}).then(res=>{
      const copy=res.clone();
      caches.open(VERSION).then(c=>c.put(req,copy)).catch(()=>{});
      return res;
    }).catch(()=>caches.match(req).then(r=>r||caches.match('index.html')))
  );
});
