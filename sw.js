// 支援士 冒険の書：オフラインでも遊べるようにするService Worker
const CACHE="bouken-v3";
const CORE=["./","./index.html","./manifest.webmanifest","./firebase-config.js","./icon-192.png","./icon-512.png","./apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET")return;
  if(/firestore\.googleapis\.com|googleapis\.com\/google\.firestore/.test(u.href))return; // 同期の通信はキャッシュしない
  if(u.origin===location.origin){
    // 自分のファイル：まずネット（更新をすぐ反映）、だめならキャッシュ
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match("./index.html"))));
  }else{
    // フォントやFirebaseのライブラリ：キャッシュ優先
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const c=res.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return res})));
  }
});
