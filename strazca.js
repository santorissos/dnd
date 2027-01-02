'use strict';
let guardReady=false,guardOff=null,openIdeasCount='–',livePolls='–',world={},lastEffect='',drawing=false,latestRace=null;
const activeFor=(entry,seconds)=>!!entry?.at&&Date.now()-ms(entry.at)<seconds*1000;
const playing=p=>p.id===uid()||presence.some(x=>x.id===p.id&&Date.now()-ms(x.seen)<120000);
const pendingInvites=()=>tickets.filter(t=>t.state==='open'&&ms(t.until)>Date.now());
const fateWaiting=()=>activeFor(world.fate,900)&&!world.fate.done;
const extraVisits=()=>!admin&&activeFor(world.boost,600);
function overview(){
 if(!admin||tab!=='manage')return;
 const total=k=>party.reduce((n,p)=>n+(p.record?.[k]||0),0);
 const waiting=guardReady?pendingInvites().length:'–';
 $('pending').textContent=waiting;
 const list=[[party.filter(playing).length+' / '+party.length,'Pri ohni'],[waiting,'Čaká na prijatie'],[openIdeasCount,'Otvorené nápady'],[livePolls,'Aktívne ankety'],[total('gold'),'Zlatky na kartách'],[total('count'),'Úlovky na kartách']];
 clear('metrics',...list.map(([n,title])=>{const box=E('div');box.append(E('strong',String(n)),title);return box}));
 const select=$('recipient'),value=select.value;
 if(select.dataset.list!==JSON.stringify(party.map(p=>[p.id,p.name]))){
  select.dataset.list=JSON.stringify(party.map(p=>[p.id,p.name]));
  select.replaceChildren(new Option('Vyber príjemcu',''),new Option('Celá družina (vrátane mňa)','*'),...party.map(p=>new Option(p.name+(p.id===uid()?' (ja)':''),p.id)));
  if(value==="*"||who(value))select.value=value
 }
 for(const el of document.querySelectorAll('[data-seen]')){
  const id=el.dataset.seen,p=presence.find(x=>x.id===id);
  el.textContent=id===uid()?'Práve tu':p?.seen?'Posledná aktivita · '+time(p.seen):'Aktivita nezaznamenaná'
 }
}
async function refreshGuard(){
 if(!admin||tab!=='manage')return;
 const count=async(path,key,values)=>demo?paths(path).filter(x=>values.includes(x[key])).length:
  (await F.getCountFromServer(F.query(F.collection(db,path),F.where(key,'in',values)))).data().count;
 const results=await Promise.allSettled([count('ideas','status',['new','planned']),count('polls','active',[true])]);
 [openIdeasCount,livePolls]=results.map(r=>r.status==='fulfilled'?r.value:'–');overview()
}
function switchGuard(on){
 if(!admin)return;
 if(!on){guardOff?.();guardOff=null;guardReady=false;clear('tickets');tickets=[];return}
 managePeople();overview();refreshGuard();
 if(!guardOff)guardOff=watch('tickets',rows=>{tickets=rows;guardReady=true;renderTickets()})
}
function countdowns(){
 for(const el of document.querySelectorAll('[data-expiry]')){
  const end=Number(el.dataset.expiry),mins=Math.ceil((end-Date.now())/60000);
  if(mins<=0){renderTickets();return}
  el.textContent='Platí do '+time(end)+' · ešte '+Math.floor(mins/60)+' h '+mins%60+' min'
 }
}
async function changeInvite(t,extend){
 function patch(old){
  if(old?.state!=='open'||ms(old.until)<=Date.now())throw Error('Táto pozvánka už nie je aktívna.');
  const end=ms(old.until)+86400000;
  return extend?{until:demo?end:F.Timestamp.fromMillis(end)}:{state:'cancelled'}
 }
 const path='tickets/'+t.id;
 if(demo)return put(path,patch(memory.get(path)),true);
 await F.runTransaction(db,async tx=>{const r=ref(path);tx.update(r,patch((await tx.get(r)).data()))})
}
let lastEntry=null;
async function journal(more=false){
 if(!more){lastEntry=null;clear('entries')}
 const limit=15;
 let rows;
 if(demo)rows=paths('treasury').sort((a,b)=>b.at-a.at);
 else{
  const args=[F.orderBy('at','desc')];if(lastEntry)args.push(F.startAfter(lastEntry));
  const result=await F.getDocs(F.query(F.collection(db,'treasury'),...args,F.limit(limit)));
  lastEntry=result.docs.at(-1);rows=result.docs.map(unpack)
 }
 $('past').hidden=demo||rows.length<limit;
 if(!more&&!rows.length)$('entries').append(E('p','Pokladnica zatiaľ pokojne spí.'));
 for(const row of rows){
  const card=E('article'),delta=row.after-row.before;
  card.append(E('strong',row.name+' · '+(delta>0?'+':'')+delta+' zlatiek'),E('p',row.reason),E('small',time(row.at)+' · '+row.before+' → '+row.after+' · '+(who(row.by)?.name||'Strážca ohňa')));
  $('entries').append(card)
 }
}
async function transfer(){
 const target=$('recipient').value,amount=Number($('sum').value)*Number($('direction').value),reason=$('reason').value.trim();
 const players=target==='*'?[...party]:party.filter(p=>p.id===target);
 if(!players.length||!Number.isInteger(amount)||!amount||Math.abs(amount)>1000||!reason)throw Error('Skontroluj príjemcu, sumu a dôvod.');
 const text=(amount>0?'Dar':'Odpočet')+' · '+players.map(p=>p.name).join(', ')+' · '+(amount>0?'+':'')+amount+' zlatiek na osobu · '+reason;
 if(!confirm(text+'\nZapísať do histórie a oznámiť v chate?'))return;
 const ids=players.map(()=>token()),message=token();
 async function run(tx){
  const readOne=async path=>demo?memory.get(path):(await tx.get(ref(path))).data();
  const data=await Promise.all(players.map(async p=>[await readOne('party/'+p.id),await readOne('purses/'+p.id)]));
  const writes=[];
  for(const [i,p] of players.entries()){
   const [player,w]=data[i],before=w?.gold||0,after=before+amount;
   if(!player||player.name!==p.name)throw Error('Družina sa zmenila. Obnov prehľad.');
   if(after<0)throw Error(p.name+' nemá dosť zlatiek. Nikomu sa nič neodpočítalo.');
   const entry={by:uid(),who:p.id,name:p.name,reason,before,after,at:stamp()};
   const purse={gold:after,entry:ids[i]};
   if(!w)Object.assign(purse,{ticket:ids[i],start:stamp(),caught:true,crowded:false,count:0});
   const record={gold:after,count:w?.count||0,post:counts(w).post||0,won:honours(w).map(x=>!!x[2])};
   writes.push(['treasury/'+ids[i],entry],['purses/'+p.id,purse],['party/'+p.id,{record}])
  }
  writes.push(['tavern/'+message,{treasury:true,by:uid(),name:me.name,body:text,at:stamp(),reply:'',pin:false,reactions:{}}]);
  for(const [path,value] of writes){
   if(demo)memory.set(path,{...memory.get(path),...value});
   else tx.set(ref(path),value,{merge:true})
  }
 }
 if(demo){await run();notify();window.demoWallet?.(memory.get('purses/'+uid()))}
 else await F.runTransaction(db,run);
 $('recipient').value='';$('reason').value='';toast('Pokladnica je zapísaná v histórii.');if($('journal').open)journal().catch(fail)
}
function worldBoard(rows){
 world=Object.fromEntries(rows.map(row=>[row.id,row]));worldTick()
}
function worldTick(){
 const sky=activeFor(world.weather,600)&&$('ambientOn').checked?world.weather.kind:'';
 if((window.campSky||'')!==sky){window.campSky=sky;window.dispatchEvent(new Event('camp:sky'))}
 const flash=world.flash,show=activeFor(flash,flash?.hours*3600);
 $('bullet').hidden=!show;
 if(show&&$('bullet').textContent!==flash.text)$('bullet').textContent=flash.text;
 const fx=world.effect;
 if(activeFor(fx,9)&&fx.ticket!==lastEffect&&!document.hidden){
  lastEffect=fx.ticket;
  if($('ambientOn').checked&&!motion.matches){
   if(fx.kind==='fireworks')fireworks(true);
   else{
    const dragon=E('div','','visitor dragon flight');dragon.innerHTML=artwork('dragon');dragon.setAttribute('aria-hidden','true');document.body.append(dragon);
    const flight=dragon.animate([{transform:'translate(-220px,0)'},{transform:'translate(45vw,-8vh)'},{transform:'translate(110vw,4vh)'}],{duration:7800});
    flight.onfinish=()=>dragon.remove()
   }
  }
 }
 if(admin){
  $('fate').disabled=fateWaiting()||drawing;
  $('fateNote').textContent=fateWaiting()?'Osud už hodil kockou.':world.fate?.done?'Osud sa naplnil.':world.fate?.at?'Oheň vychladol. Skús to znova.':'';
  $('magicState').textContent=[activeFor(world.weather,600)?world.weather.kind==='fog'?'Hmla':'Búrka':'',activeFor(world.boost,600)?'Viac návštev':''].filter(Boolean).join(' · ')||'Prirodzený režim'
 }
 if(fateWaiting()&&!drawing&&!document.hidden&&navigator.onLine&&Date.now()-ms(world.fate.at)>=world.fate.delay*1000){
  drawing=true;
  summon('',false,world.fate).catch(()=>{}).finally(()=>setTimeout(()=>{drawing=false},4000))
 }
}
async function summon(kind,practice=false,fate=null){
 const ticket=fate?.ticket||token();
 const pool=['mage','post','dragon','storm','ice','knight','troll','ghost','elf','bat','dwarf'];
 const chosen=fate?pool[Math.floor(Math.random()*pool.length)]:kind;
 const h={kind:chosen,issuer:fate?.by||uid(),practice,ticket,start:stamp(),winner:'',source:fate?'fate':'hand'};
 const check=old=>{
  if(old?.start&&Date.now()-ms(old.start)<12500)throw Error('Práve prebieha lov. Počkaj pár sekúnd.')
 };
 if(demo){
  check(latestRace);
  if(fate)await put('board/fate',{done:true},true);
  window.demoHunt(h)
 }else await F.runTransaction(db,async tx=>{
  const arena=ref('hunts/camp'),old=(await tx.get(arena)).data();
  check(old);
  if(fate){
   const f=(await tx.get(ref('board/fate'))).data();
   if(f?.ticket!==ticket||f.done)return;
   tx.update(ref('board/fate'),{done:true})
  }
  tx.set(arena,h)
 })
}
function initWorld(){
 $('journal').ontoggle=()=>{if($('journal').open)journal().catch(fail)};
 $('past').onclick=act(()=>journal(true));
 setInterval(worldTick,1000);worldTick()
}
function initGuard(){
 $('refreshGuard').onclick=act(refreshGuard);
 setInterval(()=>{if(tab==='manage'){overview();countdowns()}},10000);
 $('treasure').onsubmit=act(transfer);
 $('goLedger').onclick=()=>{jump('people');$('journal').open=true;$('journal').scrollIntoView()};
 for(const [kind,[name,n]] of Object.entries(guests)){
  if(kind!=='silvester'||newYearsEve())$('creature').add(new Option(name+' · '+n+' zlatiek',kind))
 }
 $('summon').onclick=act(()=>summon($('creature').value));
 $('practiceAll').onclick=act(()=>summon($('creature').value,true));
 $('fate').onclick=act(async()=>{
  if(fateWaiting())return;
  await put('board/fate',{ticket:token(),at:stamp(),by:uid(),done:false,delay:120+Math.floor(Math.random()*770)})
 });
 for(const b of document.querySelectorAll('[data-cast]'))b.onclick=act(async()=>{
  const kind=b.dataset.cast,path=['fog','storm'].includes(kind)?'weather':kind==='boost'?'boost':'effect';
  await put('board/'+path,{kind,at:stamp(),ticket:token()})
 });
 $('restore').onclick=act(async()=>{
  for(const key of ['weather','boost','effect','fate'])if(world[key])await remove('board/'+key);
  toast('Tábor sa opäť riadi prírodou.')
 });
 $('bulletin').onsubmit=act(async()=>{
  const text=$('flash').value.trim();if(!text)throw Error('Doplň oznam.');
  await put('board/flash',{text,hours:Number($('flashHours').value),at:stamp()});toast('Oznam je pri ohni.')
 });
 $('endFlash').onclick=act(()=>remove('board/flash'))
}
