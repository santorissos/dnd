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
const campDate=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Bratislava',year:'numeric',month:'2-digit',day:'2-digit'});
function festival(now){
 return ['31/12','01/01','24/12','25/12','26/12'].includes(campCalendar.format(now))
}
function huntingClock(id){
 const key='hunt-clock-1-'+id;
 let clock={},lastSave=0;
 function load(){
  try{clock=JSON.parse(localStorage.getItem(key))||{}}catch{}
 }
 function save(){
  try{localStorage.setItem(key,JSON.stringify(clock))}catch{}
  lastSave=performance.now()
 }
 load();window.addEventListener('pagehide',save);
 document.addEventListener('visibilitychange',()=>document.hidden?save():load());
 window.addEventListener('storage',e=>{if(e.key===key)load()});
 return {
  tick(now,dt,start){
   const day=campDate.format(now);
   if(clock.day!==day)clock={day,active:0,waiting:0};
   if(start&&clock.ticket!==start){
    clock.ticket=start;clock.waiting=0;
    if(campDate.format(start)===day)clock.used=true;
    save()
   }
   clock.active+=dt;clock.waiting+=dt;
   if(performance.now()-lastSave>=5000)save();
   const bonus=!clock.used&&clock.active<=180000;
   const pity=1+Math.min(5,Math.max(0,clock.waiting-600000)/90000);
   return (festival(now)?165000:340000)/(bonus?2:1)/pity
  },
  reset(){clock.used=true;clock.waiting=0;save()}
 }
}

function initHunt(){
 const id=uid(),toggle=$('eventsOn'),path='purses/'+id;
 const ambient=$('ambientOn'),clock=huntingClock(id);
 const wallet=demo?null:ref(path);
 let state=null,loaded=demo,working=false,last=performance.now(),retry=0,sceneRest=0;
 let visit=null,timer,previous=0,typingUntil=0;
 try{toggle.checked=localStorage.getItem('camp-visits')!=='off';ambient.checked=(localStorage.getItem('camp-fx')??localStorage.getItem('camp-visits'))!=='off'}catch{}
 function stats(s){
  if(demo&&s)memory.set(path,s);
  window.rangeWallet?.(s);
  state=s;loaded=true;chronicle(s);updateCard(s);window.rewardWallet?.(s);
  $('wealth').textContent=(s?.gold||0)+' ✦';
  $('coinBalance').textContent=String(s?.gold||0);
  $('purse').setAttribute('aria-label','Mešec · '+(s?.gold||0)+' zlatiek');
  $('earned').textContent=String(s?.gold||0);$('caughtCount').textContent=String(s?.count||0);
  $('lastGuest').textContent=s?.last?'Posledný úlovok · '+(guests[s.last]?.[0]||'Neznámy pútnik'):'Prvý úlovok ešte len čaká.';
  if(visit&&!visit.shared&&!visit.practice&&(state?.caught||state?.ticket!==visit.ticket))stop()
 }
 if(demo){window.demoWallet=stats;stats(null)}
 else F.onSnapshot(wallet,{includeMetadataChanges:true},snap=>{
  if(!snap.metadata.hasPendingWrites&&!snap.metadata.fromCache)stats(snap.data()||null)
 },()=>{loaded=false;$('lastGuest').textContent='Mešec je nedostupný. Skontroluj pravidlá Firestore.';$('coinBalance').textContent='–';stop()});
 $('purse').onclick=()=>{jump('profile');$('lifeSettings').open=true;$('lifeSettings').scrollIntoView({block:'center'})};

 function typing(){
  const el=document.activeElement;
  return el?.matches('input:not([type=checkbox],[type=range]),[contenteditable=true],textarea:not(#msg)')||
   (el===$('msg')&&(el.value.trim().length>0||performance.now()<typingUntil))
 }
 $('msg').addEventListener('input',()=>{typingUntil=performance.now()+4500;if(visit)stop()});
 $('msg').addEventListener('focus',()=>{typingUntil=performance.now()+4500;if(visit)stop()});
 function active(){
  return toggle.checked&&!document.hidden&&document.hasFocus()&&!$('app').hidden&&!document.querySelector('dialog[open]')&&
   !typing()
 }
 function stop(){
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
 festivities(announce);
 const arena=demo?null:ref('hunts/camp');
 let race=null,displayed='';
 function rivals(){
  return party.filter(p=>p.id!==id&&presence.some(x=>x.id===p.id&&Date.now()-ms(x.seen)<120000))
 }
 function receive(h){
  race=h;latestRace=h;
  if(visit?.shared&&(h?.ticket!==visit.ticket||h.winner))stop();
  if(!h||h.winner||!h.start||!Object.hasOwn(guests,h.kind)||displayed===h.ticket)return;
  const age=Math.max(0,Date.now()-ms(h.start));
  if(age>9500||!active()||!loaded||visit||!party.length)return;
  displayed=h.ticket;
  const observer=!!h.issuer&&!h.practice&&(admin||h.issuer===id);
  if(!h.practice)clock.reset();
  show(h.kind,!!h.practice,h.ticket,true,age,observer)
 }
 if(demo)window.demoHunt=receive;
 if(!demo)F.onSnapshot(arena,{includeMetadataChanges:true},snap=>{
  if(!snap.metadata.hasPendingWrites&&!snap.metadata.fromCache)receive(snap.data())
 },()=>{$('lastGuest').textContent='Spoločný lov je nedostupný. Skontroluj pravidlá Firestore.'});
 async function launch(kind,ticket,others){
  const rival=others.find(x=>x.name==='Martin')||others[0];
  const h={ticket,kind,rival:rival.id,start:stamp(),winner:''};
  if(demo){receive(h);return}
  await F.runTransaction(db,async tx=>{
   const prev=(await tx.get(arena)).data();
   if(prev&&Date.now()-ms(prev.start)<61000)return;
   tx.set(arena,h)
  })
 }
 function reward(old,kind,shared){
  const b=counts(old),martin=shared&&rivals().find(p=>p.name==='Martin');
  const next={last:kind,count:(old?.count||0)+1,gold:(old?.gold||0)+guests[kind][1],
   book:{...b,[kind]:(b[kind]||0)+1},owl:!!old?.owl||+localHour.format(Date.now())<5,
   faster:!!old?.faster||!!martin};
  if(shared){next.raceTicket=race.ticket;next.raceMartin=martin?.id||''}
  else next.caught=true;
  return next
 }
 async function claim(v){
  const post={hunt:v.kind,body:"⚔ Spoločný lov · "+guests[v.kind][0],pin:false,reply:"",reactions:{},name:me.name,by:id,at:stamp()},path='tavern/hunt-'+v.ticket;
  const win={winner:id,won:stamp()};
  if(demo){
   stats({...state,...reward(state,v.kind,true)});receive({...race,...win});await put(path,post);return
  }
  await F.runTransaction(db,async tx=>{
   const h=(await tx.get(arena)).data();
   if(!h||h.ticket!==v.ticket||h.winner||race?.ticket!==v.ticket)throw Error('lost');
   const old=(await tx.get(wallet)).data();
   const next=reward(old,v.kind,true);
   next.raceTicket=v.ticket;
   if(old)tx.update(wallet,next);
   else tx.set(wallet,{...next,start:stamp(),ticket:v.ticket,crowded:false,caught:true});
   tx.update(arena,win);tx.set(ref(path),post)
  })
 }
 async function collect(v){
  if(visit!==v||v.busy||v.observer||!active())return;
  v.busy=true;const r=v.el.getBoundingClientRect();stop();sparkle(r);
  const [name,amount]=guests[v.kind];
  if(v.practice){announce('Tréning · '+name+' · bez odmeny');return}
  working=true;
  try{
   function patch(old){
    if(!old||old.caught||old.ticket!==v.ticket)throw Error('expired');
    return reward(old,v.kind,false)
   }
   if(v.shared)await claim(v);
   else if(demo)stats({...state,...patch(state)});
   else await F.runTransaction(db,async tx=>{const doc=await tx.get(wallet);tx.update(wallet,patch(doc.data()))});
   announce((v.kind==='post'?'Martinova pošta doručená!':v.kind==='silvester'?'„Ja sa nepotácam. To sa točí rok!“':name)+' · +'+amount+' zlatiek')
  }catch(e){if(v.shared&&(e.message==='lost'||race?.winner))announce('Niekto bol rýchlejší!');else announce('Úlovok sa nepodarilo potvrdiť. Skontroluj pripojenie.')}
  finally{working=false}
 }
 function show(kind,practice,ticket,shared=false,age=0,observer=false){
  if(visit||!active())return;
  clearScenery();
  const [name,gold,seconds]=guests[kind],el=E('button','','visitor hunt '+kind);
  el.type='button';el.setAttribute('aria-label','Chytiť · '+name);el.title=name+' · '+(practice?'tréning':gold+' zlatiek');
  el.innerHTML=artwork(kind);
  const flying=['dragon','storm','gold','ghost','bat'].includes(kind);
  if(['dragon','gold','storm'].includes(kind))el.classList.add('dragon');
  if(kind==='mage')el.classList.add('runner');
  if(shared)el.classList.add('race');
  if(observer){el.disabled=true;el.classList.add('observer');el.setAttribute('aria-label','Sleduješ · '+name)}
  const label=E('span',observer?'Sleduješ · '+name:practice?'Tréning':shared?'⚔ '+name:name,'visitorName');el.append(label);
  el.style.top=(flying?18+Math.random()*18:49+Math.random()*15)+'vh';
  document.body.append(el);
  const v=visit={kind,el,ticket,practice,shared,observer};
  $('tryEvent').disabled=true;
  el.onclick=()=>collect(v);
  el.onpointerdown=e=>{if(e.isPrimary&&e.button===0){v.animation?.pause();setTimeout(()=>{if(visit===v)v.animation?.play()},230)}};
  if(motion.matches){
   el.style.left='calc(50% - '+el.offsetWidth/2+'px)';timer=setTimeout(()=>escapeVisit(v),(shared?10000-age:seconds*1000))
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
   v.animation=el.animate(frames,{duration:(shared?10000-age:seconds*1000),easing:'linear',fill:'both'});
   v.animation.onfinish=()=>escapeVisit(v)
  }
  $('huntVoice').textContent=observer?'Sleduješ lov. '+name:(shared?'Spoločný lov. ':practice?'Tréning. ':'')+name+'. Na chytenie stlač K.'
 }
 async function start(extra=false){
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
   clock.reset();
   const camp=window.campState||{},roll=msStart%1000;
   let kind=encounter(roll,{...camp,sky:camp.originalSky||camp.sky},d.crowded,msStart);
   if(extra&&wyrms.includes(kind))kind='mage';
   if(wyrms.includes(kind)){
    const others=rivals();
    if(others.length&&(!race||Date.now()-ms(race.start)>=61000))await launch(kind,ticket,others);
    else show('mage',false,ticket)
   }else show(kind,false,ticket)
  }catch{retry=Date.now()+90000;$('lastGuest').textContent='Návštevu sa nepodarilo overiť. Ďalší pokus prebehne neskôr.'}
  finally{working=false}
 }
 function sync(){
  document.body.classList.toggle('noVisits',motion.matches||!ambient.checked);
  $('tryEvent').disabled=!toggle.checked||!!visit;
  if(!active())stop();
  if(!ambient.checked||motion.matches||document.hidden||!document.hasFocus())clearScenery();
  last=performance.now()
 }
 ambient.onchange=()=>{try{localStorage.setItem('camp-fx',ambient.checked?'on':'off')}catch{}sync()};
 toggle.onchange=()=>{try{localStorage.setItem('camp-visits',toggle.checked?'on':'off');localStorage.setItem('camp-fx',ambient.checked?'on':'off')}catch{}sync()};
 $('tryEvent').onclick=()=>{if(!working&&!visit)show('mage',true,null)};
 document.addEventListener('keydown',e=>{
  if(visit&&!visit.observer&&active()&&document.activeElement!==$('msg')&&e.key.toLowerCase()==='k'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat){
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
  if($('lifeSettings').open&&tab==='profile'){
   $('pace').textContent='Náhodné stretnutia približne každých '+(festival(Date.now())?'3 až 4':'5 až 7')+' minút aktívneho času. Väčšia šanca pri prvej návšteve dňa a po 10 minútach čakania.';
   $('huntState').textContent=!toggle.checked?'Lov je vypnutý v Nastaveniach.':!loaded?'Čakám na mešec.':!navigator.onLine&&!demo?'Bez pripojenia.':retry>Date.now()?'Čakám na obnovenie spojenia.':!active()?'Lov má prestávku.':visit?'Návštevník je tu!':state?.start&&Date.now()-ms(state.start)<61000?'Krátky oddych po návšteve.':'Lov je aktívny.';
  }
  if(!active())stop();
  if(!motion.matches&&ambient.checked&&!visit&&!working&&!document.hidden&&document.hasFocus()&&!$('app').hidden&&!typing()&&!document.querySelector('dialog[open]')&&!scenery&&Date.now()>=sceneRest&&eventChance(elapsed,120000)){
   sceneRest=Date.now()+65000;ambientVisit(window.campState||{})
  }
  if(!active())return;
  if(working||visit)return;
  if(race&&!race.winner&&Date.now()-ms(race.start)<10000){receive(race);return}
  // Independent random draws during active time. No maximum wait, no queued visits.
  const nowMs=Date.now(),cooldown=state?.start&&nowMs-ms(state.start)<61000;
  if(!loaded||nowMs<retry)return;
  const mean=clock.tick(nowMs,elapsed,state?.start?ms(state.start):0);
  if(cooldown)return;
  if(eventChance(elapsed,mean))start();
  else if(extraVisits()&&eventChance(elapsed,mean))start(true)
 },500)
}
