'use strict';
window.campPush=(()=>{
 const server=window.campPushServer;
 const configured=/^https:\/\/draci-saboteri-push\.[a-z0-9-]+\.workers\.dev$/.test(server);
 const supported=()=>configured&&!demo&&'Notification' in window&&'serviceWorker' in navigator&&'PushManager' in window;
 const storage='saboteri-push-v1';
 let enabled=false,ready=false;
 const note=text=>{$('pushInfo').textContent=text};
 const options=['chat','ideas','comments','status','plans','changes','nudges','day','hour','quiet'];
 const control=k=>$('push'+k[0].toUpperCase()+k.slice(1));
 const prefs=()=>Object.fromEntries(options.map(k=>[k,control(k).checked]));
 const readPrefs=()=>{try{return JSON.parse(localStorage.getItem(storage))}catch{return null}};
 function show(on){
  enabled=on;
  $('pushToggle').textContent=on?'Vypnúť upozornenia':'Zapnúť upozornenia';
  $('pushTest').hidden=!on;$('pushSave').hidden=!on;
  note(on?'Zapnuté na tomto zariadení.':'Vypnuté na tomto zariadení.')
 }
 async function api(action,body={}){
  if(!configured||demo||!user||auth.currentUser?.uid!==uid())throw Error();
  const idToken=await user.getIdToken();
  const r=await fetch(server+'/'+action,{method:'POST',mode:'cors',credentials:'omit',cache:'no-store',redirect:'error',
   referrerPolicy:'no-referrer',keepalive:action==='event',headers:{'Content-Type':'application/json',Authorization:'Bearer '+idToken},
   body:JSON.stringify(body)});
  if(!r.ok)throw Error(String(r.status));
  return r.json()
 }
 async function existing(){
  const reg=await navigator.serviceWorker.getRegistration('./');
  return reg?.scope===new URL('./',location.href).href?reg.pushManager.getSubscription():null
 }
 function keyBytes(value){
  const s=value.replace(/-/g,'+').replace(/_/g,'/');
  return Uint8Array.from(atob(s+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0))
 }
 async function save(){
  if(Notification.permission!=='granted')throw Error('permission');
  const {key}=await api('key');
  await navigator.serviceWorker.register('./push-sw.js',{scope:'./',updateViaCache:'none'});
  const reg=await navigator.serviceWorker.ready;
  const bytes=keyBytes(key);
  let sub=await reg.pushManager.getSubscription();
  if(sub&&String(new Uint8Array(sub.options.applicationServerKey))!==String(bytes)){await sub.unsubscribe();sub=null}
  if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes});
  await api('save',{sub:sub.toJSON(),key,...prefs()});
  localStorage.setItem(storage,JSON.stringify({uid:uid(),v2:true,...prefs()}));show(true)
 }
 async function disable(){
  if(!supported())return;
  const sub=await existing();
  if(sub){
   const remove=api('remove',{sub:sub.toJSON()}).catch(()=>{});
   await sub.unsubscribe();await Promise.race([remove,new Promise(r=>setTimeout(r,2000))])
  }
  localStorage.removeItem(storage);show(false)
 }
 function action(fn){return async()=>{
  const buttons=$('pushPanel').querySelectorAll('button');buttons.forEach(b=>b.disabled=true);
  try{await fn()}catch(err){
   note(Notification.permission==='denied'?'V Chrome povoľ upozornenia pre tento web aj pre aplikáciu Chrome v Androide.':
    err.message==='permission'?'Zapnutie vyžaduje súhlas s upozorneniami.':err.message==='429'?'Počkaj chvíľku a skús znova.':'Nastavenie sa nepodarilo. Skontroluj pripojenie a skús znova.')
  }finally{buttons.forEach(b=>b.disabled=false)}
 }}
 async function init(){
  if(ready||!supported())return;
  ready=true;
  navigator.serviceWorker.addEventListener('message',e=>{
   if(e.data?.type==='camp-open'&&['ideas','chat','planner'].includes(e.data.target)&&!$('app').hidden){jump(e.data.target);document.querySelector('.workspace')?.scrollIntoView()}
  });
  if(!/Android/i.test(navigator.userAgent)&&!navigator.userAgentData?.mobile)return;
  $('pushPanel').hidden=false;
  control('comments').checked=control('ideas').checked=admin;
  $('pushToggle').onclick=action(async()=>{
   if(enabled)return disable();
   if(await Notification.requestPermission()!=='granted')throw Error('permission');
   await save()
  });
  $('pushSave').onclick=action(save);
  $('pushTest').onclick=action(async()=>{
   const sub=await existing();if(!sub){show(false);return}
   await api('test',{sub:sub.toJSON()});note('Skúška odoslaná. Pozri si upozornenia v telefóne.')
  });
  const saved=readPrefs();
  show(false);
  if(saved&&saved.uid!==uid()){await disable();return}
  if(saved&&Notification.permission==='granted'){
   for(const k of options)if(typeof saved[k]==='boolean'&&!(admin&&k==='ideas'&&!saved.v2))control(k).checked=saved[k];
   if(await existing()){show(true);await action(save)()}
  }
 }
 async function sync(force=false){
  if(!configured||demo||!navigator.onLine)return;
  const key='camp-sync-'+uid();
  try{
   if(!force&&Date.now()-Number(localStorage.getItem(key))<3600000)return;
   await api('sync');localStorage.setItem(key,String(Date.now()))
  }catch{if(force)toast('Synchronizácia pripomienok sa nepodarila. Obnov stránku.')}
 }
 async function publish(kind,id){
  if(demo)return;
  if(!configured){toast('Upozornenia ešte nie sú nastavené.');return}
  try{
   const result=await api('event',{kind,id});
   if(kind==='nudge')toast(result.sent?'Pripomienka odoslaná.':'Žiadny ďalší telefón s aktívnymi upozorneniami nebol dostupný.')
  }catch{
   if(['confirmed','reopened','cancelled'].includes(kind))sync(true);
   toast('Zmena je uložená. Odoslanie upozornení sa nepodarilo potvrdiť.')
  }
 }
 return {init,publish,sync,disable,active:()=>enabled}
})();
