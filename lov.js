'use strict';
// Names, gold and crossing time in seconds.
const campCalendar=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Bratislava',day:'2-digit',month:'2-digit'});
function newYearsEve(when=Date.now()){return campCalendar.format(when)==='31/12'}
function eventChance(ms,mean){return Math.random() < -Math.expm1(-ms/mean)}
const guests={
 silvester:['Opitý čarodejník',5,13],
 post:['Martinov posol',50,7],knight:['Rytier na koni',10,7],dwarf:['Trpaslík s krompáčom',5,11],
 elf:['Elfský lukostrelec',5,9],mage:['Potulný čarodejník',5,11],bat:['Netopier',10,6],
 troll:['Zatúlaný troll',20,10],ghost:['Duch padlého hrdinu',25,8],ice:['Ľadový obor',25,11],
 dragon:['Drak',50,7],storm:['Bleskový drak',50,6],gold:['Zlatý drak',100,6]
};
function encounter(roll,s,crowded,when=Date.now()){
 const night=s.phase==='night',cold=s.season==='winter'||s.sky==='snow',wet=s.sky==='rain'||s.sky==='fog';
 if(roll<(crowded?2:1))return 'gold';
 if(roll>=660&&newYearsEve(when))return 'silvester';
 if(roll>=20&&roll<45)return 'post';
 if(roll>=45&&roll<135)return s.sky==='storm'?'storm':'dragon';
 if(roll>=135&&roll<280){
  if(night&&(!cold||roll<210))return 'ghost';
  if(cold)return 'ice';
  return wet?'troll':'knight'
 }
 if(roll>=280&&roll<420)return wet||roll<345?'troll':night?'bat':'knight';
 if(roll>=420&&roll<660)return night||s.phase==='dusk'?'bat':'knight';
 if(s.phase==='dawn'&&roll<880)return 'elf';
 if(wet&&roll<850)return 'dwarf';
 return ['mage','dwarf','elf'][roll%3]
}
function initHunt(){
 const id=uid(),toggle=$('eventsOn'),path='purses/'+id;
 const wallet=demo?null:ref(path);
 let state=null,loaded=demo,working=false,last=performance.now(),retry=0,sceneRest=0;
 let visit=null,timer,previous=0,typingUntil=0;
 try{toggle.checked=localStorage.getItem('camp-visits')!=='off'}catch{}
 function stats(s){
  state=s;loaded=true;
  $('coinBalance').textContent=String(s?.gold||0);
  $('purse').setAttribute('aria-label','Mešec · '+(s?.gold||0)+' zlatiek');
  $('earned').textContent=String(s?.gold||0);$('caughtCount').textContent=String(s?.count||0);
  $('lastGuest').textContent=s?.last?'Posledný úlovok · '+(guests[s.last]?.[0]||'Neznámy pútnik'):'Prvý úlovok ešte len čaká.';
  if(visit&&!visit.practice&&(state?.caught||state?.ticket!==visit.ticket))stop()
 }
 if(demo)stats(null);
 else F.onSnapshot(wallet,snap=>{
  if(!snap.metadata.hasPendingWrites)stats(snap.data()||null)
 },()=>{loaded=false;$('lastGuest').textContent='Mešec je nedostupný. Skontroluj pravidlá Firestore.';$('coinBalance').textContent='–';stop()});
 $('purse').onclick=()=>{jump('profile');$('lifeSettings').scrollIntoView({block:'center'})};

 function typing(){
  const el=document.activeElement;
  return el?.matches('input:not([type=checkbox]),select,[contenteditable=true],textarea:not(#msg)')||
   (el===$('msg')&&(el.value.trim().length>0||performance.now()<typingUntil))
 }
 $('msg').addEventListener('input',()=>{typingUntil=performance.now()+4500;if(visit)stop()});
 $('msg').addEventListener('focus',()=>{typingUntil=performance.now()+4500;if(visit)stop()});
 function active(){
  return toggle.checked&&!document.hidden&&document.hasFocus()&&!$('app').hidden&&!document.querySelector('dialog[open]')&&
   !typing()
 }
 function stop(){
  clearScenery();
  if(!visit)return;
  clearTimeout(timer);visit.animation?.cancel();visit.el.remove();visit=null;
  $('tryEvent').disabled=!toggle.checked
 }
 function announce(text){
  $('huntNotice').textContent=text;
  $('huntNotice').hidden=false;clearTimeout(previous);
  previous=setTimeout(()=>$('huntNotice').hidden=true,3300)
 }
 function escapeVisit(v){
  if(visit!==v)return;
  stop();
  if(v.kind==='post')announce('Správa bola úspešne odignorovaná. 📨')
 }
 function sparkle(r){
  if(motion.matches)return;
  for(let i=0;i<12;i++){
   const star=E('span','✦','goldSpark');document.body.append(star);
   star.style.left=r.left+r.width/2+'px';star.style.top=r.top+r.height/2+'px';
   const angle=i*Math.PI/6,dist=38+Math.random()*48;
   const anim=star.animate([{transform:'scale(0.5)'},{opacity:1,offset:.35},{transform:'translate('+Math.sin(angle)*dist+'px,'+Math.cos(angle)*dist+'px) rotate(110deg)',opacity:0}],{duration:570,easing:'ease-out'});
   anim.onfinish=()=>star.remove()
  }
 }
 async function collect(v){
  if(visit!==v||v.busy||!active())return;
  v.busy=true;const r=v.el.getBoundingClientRect();stop();sparkle(r);
  const [name,amount]=guests[v.kind];
  if(v.practice){announce('Tréning · '+name+' · bez odmeny');return}
  working=true;
  try{
   function patch(old){
    if(!old||old.caught||old.ticket!==v.ticket)throw Error('expired');
    return {last:v.kind,caught:true,count:old.count+1,gold:old.gold+amount}
   }
   if(demo)stats({...state,...patch(state)});
   else await F.runTransaction(db,async tx=>{const doc=await tx.get(wallet);tx.update(wallet,patch(doc.data()))});
   announce((v.kind==='post'?'Martinova pošta doručená!':v.kind==='silvester'?'„Ja sa nepotácam. To sa točí rok!“':name)+' · +'+amount+' zlatiek')
  }catch{announce('Úlovok sa nepodarilo potvrdiť. Skontroluj pripojenie.')}
  finally{working=false}
 }
 function show(kind,practice,ticket){
  if(visit||!active())return;
  clearScenery();
  const [name,gold,seconds]=guests[kind],el=E('button','','visitor hunt '+kind);
  el.type='button';el.setAttribute('aria-label','Chytiť · '+name);el.title=name+' · '+(practice?'tréning':gold+' zlatiek');
  el.innerHTML=artwork(kind);
  const flying=['dragon','storm','gold','ghost','bat'].includes(kind);
  if(['dragon','gold','storm'].includes(kind))el.classList.add('dragon');
  if(kind==='mage')el.classList.add('runner');
  const label=E('span',practice?'Tréning':name,'visitorName');el.append(label);
  el.style.top=(flying?18+Math.random()*18:49+Math.random()*15)+'vh';
  document.body.append(el);
  const v=visit={kind,el,ticket,practice};
  $('tryEvent').disabled=true;
  el.onclick=()=>collect(v);
  el.onpointerdown=e=>{if(e.isPrimary&&e.button===0){v.animation?.pause();setTimeout(()=>{if(visit===v)v.animation?.play()},230)}};
  if(motion.matches){
   el.style.left='calc(50% - '+el.offsetWidth/2+'px)';timer=setTimeout(()=>escapeVisit(v),seconds*1000)
  }else{
   const width=el.offsetWidth,reverse=Math.random()<.5;
   el.classList.toggle('leftward',reverse);
   const tipsy=kind==='silvester',steps=tipsy?96:24;
   const frames=Array.from({length:steps+1},(_,i)=>{
    const f=i/steps,t=f*Math.PI*2;
    const walk=tipsy?f+.049*Math.sin(5*t)+.014*Math.sin(9*t):f;
    const dx=(reverse?1-walk:walk)*(innerWidth+width+28)-width-14;
    const dy=tipsy?Math.sin(3*t)*27+Math.sin(7*t)*5:flying?Math.sin(t*2)*Math.min(38,innerHeight*.06):0;
    return {transform:'translate3d('+dx+'px,'+dy+'px,0)'}
   });
   v.animation=el.animate(frames,{duration:seconds*1000,easing:'linear',fill:'both'});
   v.animation.onfinish=()=>escapeVisit(v)
  }
  $('huntVoice').textContent=(practice?'Tréning. ':'')+name+'. Na chytenie stlač K.'
 }
 async function start(){
  if(working||visit||!loaded||!active()||!navigator.onLine&&!demo)return;
  working=true;
  const ticket=token(),crowded=party.length>=5&&$('cups').childElementCount>=5;
  try{
   let d;
   if(demo){
    d={...state,gold:state?.gold||0,count:state?.count||0,start:Date.now(),ticket,crowded,caught:false};stats(d)
   }else{
    const created=await F.runTransaction(db,async tx=>{
     const old=(await tx.get(wallet)).data();
     if(old&&Date.now()-ms(old.start)<61000)return false;
     const event={ticket,crowded,caught:false,start:stamp()};
     if(old)tx.update(wallet,event);else tx.set(wallet,{...event,gold:0,count:0});
     return true
    });
    if(!created)return;
    d=(await F.getDocFromServer(wallet)).data()
   }
   if(!d||d.ticket!==ticket||d.caught)return;
   const msStart=demo?d.start:d.start.seconds*1000+Math.floor(d.start.nanoseconds/1000000);
   show(encounter(msStart%1000,window.campState||{},d.crowded,msStart),false,ticket)
  }catch{retry=Date.now()+90000;$('lastGuest').textContent='Návštevu sa nepodarilo overiť. Ďalší pokus prebehne neskôr.'}
  finally{working=false}
 }
 function sync(){
  document.body.classList.toggle('noVisits',motion.matches||!toggle.checked);
  $('tryEvent').disabled=!toggle.checked||!!visit;
  if(!active())stop();
  last=performance.now()
 }
 toggle.onchange=()=>{try{localStorage.setItem('camp-visits',toggle.checked?'on':'off')}catch{}sync()};
 $('tryEvent').onclick=()=>{if(!working&&!visit)show('mage',true,null)};
 document.addEventListener('keydown',e=>{
  if(visit&&active()&&document.activeElement!==$('msg')&&e.key.toLowerCase()==='k'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat){
   e.preventDefault();collect(visit)
  }
 });
 motion.addEventListener('change',()=>{stop();sync()});
 document.addEventListener('visibilitychange',sync);window.addEventListener('pagehide',sync);
 window.addEventListener('blur',sync);window.addEventListener('focus',sync);
 document.addEventListener('focusin',()=>{if(visit&&!active())stop()});
 sync();
 setInterval(()=>{
  const now=performance.now(),elapsed=Math.min(1500,now-last);last=now;
  if(!active()){stop();return}
  if(working||visit)return;
  // Independent random draws during active time. No maximum wait, no queued visits.
  const nowMs=Date.now(),cooldown=state?.start&&nowMs-ms(state.start)<61000;
  if(loaded&&!cooldown&&nowMs>=retry&&eventChance(elapsed,newYearsEve(nowMs)?9*60000:17*60000)){
   start();return
  }
  if(!motion.matches&&!scenery&&nowMs>=sceneRest&&eventChance(elapsed,6*60000)){
   sceneRest=nowMs+65000;
   ambientVisit(window.campState||{})
  }
 },500)
}
