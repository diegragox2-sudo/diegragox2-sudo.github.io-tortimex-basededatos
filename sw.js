/* TortiMex · app instalable + avisos de pedidos (llegan aunque la página esté cerrada) */
const V='tortimex-v7',SHELL=['./','index.html','manifest.json','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return; // Supabase y fuentes van directo
  if(r.mode==='navigate'||u.pathname.endsWith('index.html')){ // la página: primero internet, si no hay, la guardada
    e.respondWith(fetch(r).then(x=>{const c=x.clone();caches.open(V).then(h=>h.put('index.html',c));return x}).catch(()=>caches.match('index.html').then(x=>x||caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(r).then(x=>x||fetch(r).then(y=>{const c=y.clone();caches.open(V).then(h=>h.put(r,c));return y})));
});
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(x){d={title:'TortiMex',body:e.data?e.data.text():''}}
  e.waitUntil(self.registration.showNotification(d.title||'TortiMex · Pedido',{
    body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||'pedido',renotify:true,
    requireInteraction:true,vibrate:[200,100,200],data:{url:d.url||'./'}
  }));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>l.length?l[0].focus():self.clients.openWindow((e.notification.data&&e.notification.data.url)||'./')));
});
