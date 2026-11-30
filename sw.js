/* TortiMex · avisos de pedidos (llegan aunque la página esté cerrada) */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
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
