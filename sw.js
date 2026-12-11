// オフライン用（共通ひな型）：ネットがあれば最新を取得して保存し、なければ保存済みを使う。
// 版を上げるときは CACHE の名前の版数も必ず変える（PREFIX は変えない）。
// 同じ github.io に他アプリも置かれるため、古い版の削除は自分の PREFIX だけに限定する。
var CACHE='taiou-rireki-v1.2';
var PREFIX='taiou-rireki-v';
var FILES=["./", "./index.html", "./manifest.json", "./apple-touch-icon.png"];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return Promise.all(FILES.map(function(f){return c.add(f).catch(function(){});}));
  }));
  self.skipWaiting();
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==CACHE&&k.indexOf(PREFIX)===0;}).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  e.respondWith(
    fetch(e.request).then(function(r){
      if(r&&r.ok){var copy=r.clone();caches.open(CACHE).then(function(c){c.put(e.request,copy);});}
      return r;
    }).catch(function(){
      return caches.match(e.request,{ignoreSearch:true}).then(function(m){
        return m||(e.request.mode==='navigate'?caches.match('./index.html'):undefined);
      });
    })
  );
});
