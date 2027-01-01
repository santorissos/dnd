'use strict';
// No fetch handler and no chat data in the cache.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('push',event=>{
 const messages={tavern:'Pri ohni ťa čaká nová správa.',ideas:'Na nástenke pribudol nový nápad.',comment:'Pod nápadom pribudol komentár.',status:'Tvoj nápad má nový stav.',proposal:'V plánovači je nový návrh stretnutia.',confirmed:'Termín stretnutia je potvrdený.',reopened:'Termín sa zmenil. Hlasovanie je opäť otvorené.',cancelled:'Stretnutie bolo zrušené.',nudge:'Družina čaká na tvoju odpoveď v plánovači.',day:'Do stretnutia zostáva deň.',hour:'O hodinu sa stretávame.',test:'Skúška prešla. Drak je na stráži.'};
 let kind='tavern';
 try{const data=event.data.json();if(Object.hasOwn(messages,data.kind))kind=data.kind}catch{}
 const body=messages[kind];
 event.waitUntil(self.registration.showNotification('Dračí Sabotéri',{
  body,icon:new URL('drak-d20-192.png',self.registration.scope).href,
  tag:'saboteri-'+kind,renotify:true,data:{kind}
 }))
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil((async()=>{
  const base=new URL('index.html',self.registration.scope);
  const kind=event.notification.data?.kind;
  const target=['ideas','status','comment'].includes(kind)?'ideas':['proposal','confirmed','reopened','cancelled','nudge','day','hour'].includes(kind)?'planner':'chat';
  const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const tab of tabs){
   const u=new URL(tab.url);
   if(u.origin===base.origin&&[base.pathname,new URL('./',base).pathname].includes(u.pathname)&&!u.hash){
    tab.postMessage({type:'camp-open',target});await tab.focus();return
   }
  }
  if(target==='ideas')base.hash='napady';else if(target==='planner')base.hash='planovac';
  await self.clients.openWindow(base.href)
 })())
});
