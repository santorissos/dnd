'use strict';
// No fetch handler and no chat data in the cache.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('push',event=>{
 let kind='tavern';
 try{const data=event.data.json();if(['ideas','test'].includes(data.kind))kind=data.kind}catch{}
 const body=kind==='test'?'Skúška prešla. Drak je na stráži.':kind==='ideas'?'Na nástenke pribudol nový nápad.':'Pri ohni ťa čaká nová správa.';
 event.waitUntil(self.registration.showNotification('Dračí Sabotéri',{
  body,icon:new URL('drak-d20-192.png',self.registration.scope).href,
  tag:'saboteri-'+kind,renotify:true,data:{kind}
 }))
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil((async()=>{
  const base=new URL('index.html',self.registration.scope);
  const target=event.notification.data?.kind==='ideas'?'ideas':'chat';
  const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const tab of tabs){
   const u=new URL(tab.url);
   if(u.origin===base.origin&&[base.pathname,new URL('./',base).pathname].includes(u.pathname)&&!u.hash){
    tab.postMessage({type:'camp-open',target});await tab.focus();return
   }
  }
  if(target==='ideas')base.hash='napady';
  await self.clients.openWindow(base.href)
 })())
});
