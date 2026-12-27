/* 铁拳账本 PWA service worker（build_pwa.py 生成，勿手改）
   版本化缓存：tiequan-1.3.5-4452a0b847。静态资源预缓存离线可用；
   导航/代码走 network-first 保证更新及时，离线回退缓存；
   汇率/AI/更新清单等外网请求不拦截缓存。 */
var CACHE='tiequan-1.3.5-4452a0b847';
var PRECACHE=["./", "index.html", "app.js", "style.css", "seed.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png"];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(PRECACHE);})
    .then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k!==CACHE;})
      .map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET')return;
  var url=new URL(req.url);
  if(url.origin!==self.location.origin)return; /* 外网 API 直连 */
  e.respondWith(
    fetch(req).then(function(res){
      var copy=res.clone();
      caches.open(CACHE).then(function(c){c.put(req,copy);});
      return res;
    }).catch(function(){
      return caches.match(req,{ignoreSearch:true}).then(function(hit){
        return hit||caches.match('index.html');
      });
    })
  );
});
