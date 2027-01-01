'use strict';
// Count local calendar dates, even when the day has 23 or 25 hours.
const fireDay=(now=Date.now())=>Date.parse(campDate.format(now)+'T00:00:00Z')/86400000;
function dailyPatch(old,today){
 if(old?.day>=today)return null;
 const streak=old?.day===today-1?old.streak+1:1;
 const step=(streak-1)%7+1;
 const coins=step===7?7+Math.floor(ms(old.dailyAt))%4:step;
 const data={day:today,streak,best:Math.max(streak,old?.best||0),gold:(old?.gold||0)+coins,dailyAt:stamp()};
 // Creating a purse must not consume the first visit or trigger its cooldown.
 if(!old)Object.assign(data,{start:demo?0:F.Timestamp.fromMillis(0),ticket:'daily',count:0,crowded:false,caught:true});
 return {coins,step,data}
}
function initRewards(){
 const myId=uid(),path='purses/'+myId,room=demo?null:ref('gather/fire');
 let loaded=demo,wallet=null,group=null,claiming=false,confirming=false,checked=-1,retry=0,nextCircle=0,lastPop=0;
 let popupTimer,queue=[],showing=false;
 const active=()=>!document.hidden&&document.hasFocus()&&!$('app').hidden&&(demo||navigator.onLine);
 const plural=n=>n===1?'zlatka':n<5?'zlatky':'zlatiek';
 function dismiss(){
  clearTimeout(popupTimer);$('giftPop').hidden=true;showing=false;setTimeout(present,200)
 }
 $('giftClose').onclick=dismiss;
 function present(){
  if(!active()||!queue.length||showing||document.querySelector('dialog[open],.hunt'))return;
  const [title,n,caption]=queue.shift();showing=true;
  $('giftTitle').textContent=title;$('giftGold').textContent='+'+n+' '+plural(n);
  $('giftText').textContent=caption;$('giftPop').hidden=false;
  popupTimer=setTimeout(dismiss,5600)
 }
 function render(){
  const today=fireDay(),streak=wallet?.day>=today-1?wallet.streak:0;
  const step=streak?(streak-1)%7+1:0;
  $('currentRun').textContent=streak+(streak===1?' deň':streak>=2&&streak<=4?' dni':' dní');
  $('runRecord').textContent='Najdlhšia séria · '+(wallet?.best||0);
  clear('rewardTrack',...Array.from({length:7},(_,i)=>{
   const cell=E('div','','dayCell'+(i<step?' collected':'')+(i+1===step?' current':''));
   cell.append(E('small',String(i+1)+'.'),E('b',i===6?'🎁':'+'+(i+1)));
   cell.title=(i+1)+'. deň · '+(i===6?'truhlica':(i+1)+' '+plural(i+1));return cell
  }));
  $('rewardInfo').textContent=wallet?.day===today?'Dnešná odmena je v mešci. Ďalšia po polnoci.':'Čakám na potvrdenie dnešnej odmeny.';
  $('groupInfo').textContent=wallet?.groupDay===today?'✓ Dnes sme sa už stretli. Bonus je v mešci.':'Na dnešné stretnutie ešte čakáme.'
 }
 window.rewardWallet=s=>{
  const today=fireDay();
  if(wallet&&wallet.groupDay!==today&&s?.groupDay===today&&lastPop!==today){
   lastPop=today;queue.push(['Celá družina',5,'Všetci piati pri jednom ohni.']);present()
  }
  wallet=s;loaded=true;render();tick()
 };
 async function claim(today){
  claiming=true;
  try{
   let result;
   if(demo){
    const old=memory.get(path);
    result=dailyPatch(old,today);
    if(result)window.demoWallet({...old,...result.data})
   }else{
    result=await F.runTransaction(db,async tx=>{
     const r=ref(path),old=(await tx.get(r)).data(),patch=dailyPatch(old,today);
     if(patch){if(old)tx.update(r,patch.data);else tx.set(r,patch.data)}
     return patch
    })
   }
   checked=today;
   if(result){
    const {coins,step,data}=result;
    queue.push([step===7?'Truhlica pri ohni':'Vernosť ohňu',coins,data.streak+'. deň pri ohni · '+(step===7?'Truhlica otvorená!':step+' zo 7')]);present()
   }
   check()
  }catch{
   retry=Date.now()+60000;
   $('rewardInfo').textContent='Odmenu sa nepodarilo potvrdiť. O chvíľu to skúsim znova.'
  }finally{claiming=false}
 }
 // Two-minute presence only starts a check. Each account must independently
 // respond from a focused tab within the same ten-second window.
 async function confirmGroup(today){
  confirming=true;
  try{
   await F.runTransaction(db,async tx=>{
    const g=(await tx.get(room)).data();
    if(!active()||today!==fireDay()||g?.day>today||g?.day===today&&g.won)return;
    if(!g||g.day!==today||Date.now()-ms(g.at)>=10000){
     if(party.length===5&&party.every(playing))tx.set(room,{day:today,at:stamp(),ids:[myId]});
     return
    }
    if(g.ids.includes(myId)||!g.ids.every(who))return;
    const ids=[...g.ids,myId];
    if(ids.length<5){tx.update(room,{ids});return}
    tx.update(room,{ids,won:stamp()});
    for(const id of ids)tx.update(ref('purses/'+id),{groupDay:today,gold:F.increment(5)});
    tx.set(ref('tavern/fire-'+today),{meeting:true,name:me.name,by:myId,at:stamp(),pin:false,reactions:{},reply:'',body:'Pri ohni sme všetci piati! Každý získava 5 zlatiek.'})
   })
  }catch{nextCircle=Date.now()+12000}
  finally{confirming=false}
 }
 function check(){
  const now=Date.now(),today=fireDay(now);
  if(demo||confirming||!active()||checked!==today||party.length!==5||wallet?.groupDay===today)return;
  // A fixed turn order avoids five simultaneous writes to the same document.
  const order=party.map(p=>p.id).sort();
  if(group?.day===today){
   if(group.won)return;
   if(now-ms(group.at)<10000){
    if(order.find(id=>!group.ids.includes(id))===myId)confirmGroup(today);
    return
   }
  }
  if(order[0]===myId&&now>=nextCircle&&party.every(playing)){
   nextCircle=now+10000;confirmGroup(today)
  }
 }
 window.checkCircle=check;
 if(!demo)F.onSnapshot(room,{includeMetadataChanges:true},snap=>{
  if(snap.metadata.hasPendingWrites||snap.metadata.fromCache)return;
  group=snap.data();check()
 },()=>{$('groupInfo').textContent='Spoločná odmena je nedostupná.'});
 function tick(){
  if(!active())return;
  const today=fireDay();
  if(loaded&&today!==checked&&!claiming&&Date.now()>=retry)claim(today);
  else if(group&&!group.won&&Date.now()-ms(group.at)<10000)check();
  present()
 }
 let lastFocus=0;
 function resume(){
  tick();check();
  if(!demo&&active()&&wallet?.groupDay!==fireDay()&&party.length===5&&Date.now()-lastFocus>10000){
   lastFocus=Date.now();pulse()
  }
 }
 window.addEventListener('focus',resume);window.addEventListener('online',resume);
 document.addEventListener('visibilitychange',resume);
 setInterval(tick,1200);tick()
}
