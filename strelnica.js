'use strict';
(()=>{
 const box=$('rangeBox'),view=$('rgView'),ctx=view.getContext('2d');
 let wallet,round,busy=false,frame,notice='Tri šípy, jeden terč. Skús si najprv tréning.';
 const opensAt=Date.parse('2027-01-02T00:00:00+01:00');
 const unlocked=()=>Date.now()>=opensAt;
 const used=w=>w?.bowDay===fireDay()?w.bowCount:0;
 function paintWallet(w){
  wallet=w;window.dieMotif=campGoods[w?.dieSkin]?.motif;window.dieHues=campGoods[w?.dieSkin]?.art.map(Number)??[173,200];
  market.show(w);if(box.open)render();collect()
 }
 window.rangeWallet=paintWallet;
 const prizes=[10,7,5,3,2];
 const board=d=>'archery/'+d;
 const rank=(b,id)=>1+b.ids.filter(i=>b.scores[i]>b.scores[id]).length;
 const due=w=>w?.bowDay<fireDay()&&w.bowTotal>0&&!w.bowPaid;
 let paying=false,stopBoard,previous=false,attemptAt=0;
 const firstDay=Date.UTC(2027,0,2)/86400000;
 const monday=d=>d-(d+3)%7;
 const dayText=d=>new Date(d*86400000).toLocaleDateString('sk-SK',{timeZone:'UTC'});
 const cache=new Map();
 let weekly=false,epoch=0,crownedWeek=-1,loadingWeek=-1,leaders=[],retryWeek=0;
 function demoBoard(date){
  const saved=memory.get(board(date));
  if(saved||date>=fireDay()||date<firstDay)return saved;
  return {ids:['a','m','t'],scores:{a:16+date%21,m:12+(date*5)%27,t:10+(date*7)%21}}
 }
 function historic(date){
  if(date<firstDay)return Promise.resolve(null);
  if(demo)return Promise.resolve(demoBoard(date));
  if(!cache.has(date))cache.set(date,F.getDocFromServer(ref(board(date))).then(s=>s.data()).catch(e=>{cache.delete(date);throw e}));
  return cache.get(date)
 }
 function standings(days){
  const scores=new Map();
  for(const b of days)for(const id of b?.ids||[]){
   if(!scores.has(id))scores.set(id,[]);
   scores.get(id).push(b.scores[id])
  }
  return [...scores].map(([id,all])=>{
   const best=all.sort((a,b)=>b-a).slice(0,3);
   return {id,best,total:best.reduce((a,b)=>a+b,0)}
  }).filter(r=>r.total>0).sort((a,b)=>b.total-a.total)
 }
 function past(start,end){
  return Promise.all(Array.from({length:Math.max(0,end-start)},(_,i)=>historic(start+i)))
 }
 const repaint=()=>{if(me){roster();profile();renderLog();market.refresh()}};
 window.archerTitle=id=>crownedWeek===monday(fireDay())&&leaders.includes(id)?'🏹 Zlatý šíp':'';
 window.refreshArchers=async()=>{
  if(!user||!me||$('app').hidden)return;
  const week=monday(fireDay());
  if(loadingWeek===week||crownedWeek===week||Date.now()<retryWeek)return;
  loadingWeek=week;
  if(leaders.length){leaders=[];repaint()}
  try{
   const table=standings(await past(week-7,week));
   if(week!==monday(fireDay()))return;
   leaders=table.filter(r=>r.total===table[0].total).map(r=>r.id);
   crownedWeek=week;
   if(leaders.length)repaint()
  }catch{retryWeek=Date.now()+60000}
  finally{if(loadingWeek===week)loadingWeek=-1}
 };
 function weekRows(days){
  const table=standings(days),list=$('rgRows');
  list.textContent=table.length?'':previous?'Minulý týždeň nikto nebodoval.':'Zatiaľ nikto nebodoval.';
  for(const row of table){
   const place=1+table.filter(r=>r.total>row.total).length;
   const line=E('div','','rgItem');
   const label=E('b',who(row.id)?.name||'Pútnik');
   label.append(E('small',row.best.join(' + ')+(place===1&&previous?' · 🏹 Zlatý šíp':''),'weekParts'));
   line.append(E('span',place+'.'),label,E('strong',row.total+' b.'));
   if(row.id===uid())line.style.color='#ffce75';
   list.append(line)
  }
 }
 async function viewWeek(ticket){
  const today=fireDay(),start=monday(today)-(previous?7:0),end=start+6;
  $('rgDate').textContent=(previous?'Konečné':'Priebežné')+' · '+dayText(Math.max(firstDay,start))+' – '+dayText(end);
  if(end<firstDay){$('rgDate').textContent='Pred začiatkom turnajov';$('rgRows').textContent='Prvý turnaj sa začal 2. januára 2027.';return}
  try{
   const closed=await past(start,previous?end+1:today);
   if(ticket!==epoch)return;
   if(previous){weekRows(closed);return}
   if(demo){weekRows([...closed,demoBoard(today)]);return}
   stopBoard=F.onSnapshot(ref(board(today)),s=>{if(ticket===epoch)weekRows([...closed,s.data()])},()=>{$('rgRows').textContent='Poradie sa nepodarilo načítať.'})
  }catch{if(ticket===epoch)$('rgRows').textContent='Poradie sa nepodarilo načítať. Skús to znova.'}
 }
 function rows(b){
  const list=$('rgRows');
  list.textContent=b?.ids.length?'':previous?'Včera nikto nebodoval.':'Zatiaľ ani jeden zásah.';
  if(previous&&b?.ids.length){
   const winners=b.ids.filter(id=>rank(b,id)===1).map(id=>who(id)?.name||'Pútnik');
   const title=document.createElement('strong');title.textContent='🏆 '+winners.join(' · ');list.append(title)
  }
  if(!b)return;
  for(const id of [...b.ids].sort((a,c)=>b.scores[c]-b.scores[a])){
   const pos=rank(b,id),r=document.createElement('div');r.className='rgItem';
   for(const txt of [pos+'.',who(id)?.name||'Pútnik',b.scores[id]+' / 45',prizes[pos-1]+' ✦']){
    const el=document.createElement(r.children.length===1?'b':'span');el.textContent=txt;r.append(el)
   }
   if(id===uid())r.style.color='#ffce75';list.append(r)
  }
 }
 function watch(){
  const ticket=++epoch;stopBoard?.();stopBoard=null;
  if(!box.open||$('rgRank').hidden)return;
  $('rangeName').textContent=weekly?'Týždenné poradie':'Denné poradie';
  $('rankWeek').setAttribute('aria-pressed',weekly);$('rankDay').setAttribute('aria-pressed',!weekly);
  $('rgToday').textContent=weekly?'Tento týždeň':'Dnes';$('rgYesterday').textContent=weekly?'Minulý týždeň':'Včera';
  $('weekRule').hidden=!weekly;$('dayRule').hidden=weekly;$('rgPay').hidden=weekly;
  const date=fireDay()-Number(previous),path=board(date);
  $('rgDate').textContent=(previous?'Konečné výsledky':'Priebežné poradie')+' · '+new Date(date*86400000).toLocaleDateString('sk-SK',{timeZone:'UTC'});
  $('rgToday').setAttribute('aria-pressed',!previous);$('rgYesterday').setAttribute('aria-pressed',previous);
  $('rgRows').textContent='Načítavam…';
  if(weekly){viewWeek(ticket);return}
  if(date<firstDay){$('rgRows').textContent='Prvý turnaj sa začína 2. 1. 2027 o polnoci.';return}
  if(demo)rows(demoBoard(date));
  else stopBoard=F.onSnapshot(ref(path),s=>rows(s.data()),()=>{$('rgRows').textContent='Poradie sa nepodarilo načítať.'})
 }
 async function collect(){
  if(!due(wallet)||paying||Date.now()<attemptAt)return;
  paying=true;attemptAt=Date.now()+30000;
  try{
   const result=await change(async(w,read)=>{
    if(!due(w))return;
    const b=await read(board(w.bowDay)),pos=rank(b,uid()),amount=prizes[pos-1];
    return {patch:{bowPaid:true,gold:w.gold+amount},message:'Lukostreľba · '+pos+'. miesto · +'+amount+' ✦'}
   },true);
   if(result){$('rgPay').textContent=result;toast(result)}
  }catch(e){$('rgPay').textContent='Odmena čaká na pripísanie. '+err(e)}
  finally{paying=false}
 }
 async function change(action,multi=false){
  const path='purses/'+uid();
  async function run(read,write){
   const old=await read(path);
   if(!old)throw Error('Počkaj, kým sa načíta mešec.');
   const result=await action(old,read);
   if(!result)return;
   if(result.table)write(result.path,result.table,true);
   write(path,multi?result.patch:result,false);
   return result.message
  }
  if(demo)return run(p=>memory.get(p),(p,v,full)=>{
   if(full)memory.set(p,v);else window.demoWallet({...memory.get(p),...v});
   if(full)watch()
  });
  return F.runTransaction(db,tx=>run(async p=>(await tx.get(ref(p))).data(),
   (p,v,full)=>full?tx.set(ref(p),v):tx.update(ref(p),v)))
 }
 function render(){
  const ranking=!$('rgRank').hidden,playing=round&&round.shots.length<3;
  $('rgGold').textContent=(wallet?.gold??'–')+' ✦';
  $('rangeName').textContent=ranking?(weekly?'Týždenné poradie':'Denné poradie'):'Lukostreľba';
  $('toRange').setAttribute('aria-pressed',!ranking);$('toRank').setAttribute('aria-pressed',ranking);
  if(ranking)return;
  $('rgLimit').textContent=!unlocked()?'Prvý turnaj · 2. 1. 2027 o 00.00':'Dnes zostáva '+(3-used(wallet))+' z 3 · '+(wallet?.bowDay===fireDay()?wallet.bowTotal:0)+' b.';
  $('rgWind').textContent=round?'Vietor '+(round.wind<0?'← ':'→ ')+Math.abs(round.wind)/14+' m/s':'';
  $('rgScore').textContent=round?(round.paid?'Súťaž':'Tréning')+' · '+round.score+' / 15':'Luk pripravený';
  $('rgShots').textContent=Array.from({length:3},(_,i)=>round?.shots[i]??'○').join('   ·   ');
  $('rgMsg').textContent=notice;
  const waiting=round?.pending;
  $('rgStart').hidden=$('rgTrain').hidden=!!(playing||waiting);
  $('rgStart').textContent=unlocked()?'Súťažiť':'Súťaž od polnoci';
  $('rgStart').disabled=!unlocked()||busy||!wallet||due(wallet)||used(wallet)>=3;
  $('rgTrain').disabled=busy;
  $('rgShoot').hidden=!playing;$('rgShoot').disabled=busy||!!round?.hit;
  $('rgRetry').hidden=!waiting||busy;
  if(!playing)draw()
 }
 function show(ranking=false){
  drag=null;
  $('rgField').hidden=ranking;$('rgRank').hidden=!ranking;
  if(!box.open)box.showModal();
  box.scrollTop=0;render();animate();watch()
 }
 $('rgOpen').onclick=$('rgPurse').onclick=$('toRange').onclick=()=>show(false);

 $('rankDay').onclick=()=>{previous=false;weekly=false;watch()};
 $('rankWeek').onclick=()=>{previous=false;weekly=true;watch()};
 $('toRank').onclick=()=>{previous=false;weekly=false;show(true)};
 $('rgToday').onclick=()=>{previous=false;watch()};
 $('rgYesterday').onclick=()=>{previous=true;watch()};
 $('rgClose').onclick=()=>box.close();
 box.onclose=()=>{drag=null;cancelAnimationFrame(frame);watch()};
 function refreshDay(){collect();window.refreshArchers();if(day!==fireDay()){day=fireDay();market.reset();market.refresh();if(box.open){render();watch()}}}
 setInterval(refreshDay,10000);
 let day=fireDay();
 if(!unlocked())setTimeout(refreshDay,opensAt-Date.now()+30);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshDay()});
 function resetShot(){
  round.hit=null;round.wind=(Math.random()<.5?-1:1)*(2+Math.floor(Math.random()*5))*14;
  round.start=performance.now();round.phase=Math.random()*6.28;
  round.x=480+(Math.random()<.5?-1:1)*(80+Math.random()*65);round.y=260+Math.random()*55;drag=null
 }
 async function start(paid){
  if((paid&&!unlocked())||busy||round?.pending||round?.shots.length<3)return;
  const ticket=token(),today=fireDay();
  busy=true;notice=paid?'Pripravujem šípy…':'';render();
  try{
   if(paid)await change(w=>{
    if(today!==fireDay()||used(w)>=3)throw Error('Skontroluj dnešný počet pokusov.');
    if(due(w))throw Error('Čakám na včerajšiu odmenu.');
    return {bowPaid:false,bowTotal:w.bowDay===today?w.bowTotal:0,bowDay:today,bowCount:used(w)+1,bowTicket:ticket}
   });
   round={ticket,today,paid,shots:[],marks:[],score:0};resetShot();
   view.focus({preventScroll:true});notice='Potiahni mieridlo proti vetru. Pri pustení vystrelíš.';
  }catch(e){notice=err(e)}finally{busy=false;render();animate()}
 }
 $('rgStart').onclick=()=>start(true);$('rgTrain').onclick=()=>start(false);
 async function settle(){
  if(busy||!round?.pending)return;
  busy=true;notice='Ukladám výsledok…';render();
  try{
   await change(async(w,read)=>{
    if(w.bowTicket!==round.ticket||round.today!==fireDay()){
     const e=Error('Kolo už skončilo alebo ho nahradilo nové kolo.');e.expired=true;throw e
    }
    const patch={bowTotal:w.bowTotal+round.score,bowTicket:''};
    if(!round.score)return {patch};
    const path=board(w.bowDay),old=await read(path)||{ids:[],scores:{}},id=uid();
    const ids=old.ids.includes(id)?old.ids:[...old.ids,id];
    return {patch,path,table:{ids,scores:{...old.scores,[id]:patch.bowTotal}}}
   },true);
   round.pending=false;notice='Kolo · '+round.score+' / 15 bodov. Poradie sa uzavrie o polnoci.'
  }catch(e){if(e.expired)round.pending=false;notice=err(e)}finally{busy=false;render()}
 }
 $('rgRetry').onclick=settle;
 let drag=null;
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const ready=()=>box.open&&!busy&&round&&!round.hit&&round.shots.length<3&&!$('rgField').hidden;
 function sight(t){
  if(!round)return {x:480,y:238};
  const u=(t-round.start)/1000,p=round.phase;
  const fatigue=drag?clamp((t-drag.at-2100)/1600,0,1):0;
  const sway=motion.matches?0:12+round.shots.length*3+fatigue*30;
  return {x:round.x+sway*(Math.sin(u*2.7+p)+.35*Math.cos(u*6)),
          y:round.y+sway*(Math.sin(u*3.1)+.26*Math.cos(u*8+p))}
 }
 function shoot(){
  if(!ready())return;
  const t=performance.now(),aim=sight(t),x=aim.x+round.wind,y=aim.y,d=Math.hypot(x-480,y-238);
  const pts=d<=20?5:d<=46?3:d<=74?2:d<=100?1:0;
  round.hit={aim,x,y,t,pts};drag=null;$('rgShoot').disabled=true;
  setTimeout(()=>{
   round.shots.push(pts);round.score+=pts;round.marks.push(round.hit);
   notice=pts===5?'Presný stred! +5':pts?'Zásah! +'+pts:'Vedľa. Strom to prežije.';
   if(round.shots.length===3){
    if(round.paid){round.pending=true;settle();return}
    notice='Tréning ukončený · '+round.score+' / 15 bodov. Bez odmeny.'
   }else resetShot();
   render();animate()
  },950)
 }
 function move(x,y){round.x=clamp(x,175,785);round.y=clamp(y,65,390)}
 function point(e){
  if(!drag||drag.id!==e.pointerId||!ready())return;
  const rect=view.getBoundingClientRect();
  const dx=e.clientX-drag.left,dy=e.clientY-drag.top;
  if(Math.hypot(dx,dy)>3)drag.moved=true;
  move(drag.x+dx*960/rect.width,drag.y+dy*510/rect.height)
 }
 view.onpointerdown=e=>{
  if(!ready()||drag||e.button!==0)return;
  e.preventDefault();view.focus({preventScroll:true});view.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:round.x,y:round.y,left:e.clientX,top:e.clientY,at:performance.now()};
  $('rgMsg').textContent='Pusti na výstrel. Pri dlhom držaní sa ruka roztrasie.'
 };
 view.onpointermove=point;
 view.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  point(e);
  if(drag.moved||performance.now()-drag.at>300)shoot();
  else $('rgMsg').textContent='Skús potiahnuť prstom alebo myšou po scéne.';
  drag=null
 };
 view.onpointercancel=view.onlostpointercapture=e=>{
  if(drag?.id===e.pointerId){drag=null;$('rgMsg').textContent='Skús znova zamieriť.'}
 };
 view.oncontextmenu=e=>e.preventDefault();
 $('rgShoot').onclick=shoot;
 document.addEventListener('keydown',e=>{
  if(!ready()||drag||document.querySelector('dialog[open]:not(#rangeBox)'))return;
  const vec={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code];
  if(vec){
   e.preventDefault();const step=e.shiftKey?3:12;
   move(round.x+step*vec[0],round.y+step*vec[1])
  }else if(e.code==='Space'){e.preventDefault();if(!e.repeat)shoot()}
 });
 function animate(){
  cancelAnimationFrame(frame);
  if(!box.open||$('rgField').hidden||!round||round.shots.length===3)return;
  draw();frame=requestAnimationFrame(animate)
 }
 // Static layers of the valley are drawn only once.
 const bg=document.createElement('canvas');bg.width=960;bg.height=510;
 const g=bg.getContext('2d');
 function line(c,color,w,...points){
  c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.strokeStyle=color;c.lineWidth=w;c.stroke()
 }
 function disk(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
 function poly(c,color,...points){
  c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
  c.fillStyle=color;c.fill()
 }
 const sky=g.createLinearGradient(0,0,0,510);
 ['#123550','#517087','#e8a079','#ffce8d','#37605b','#102629'].forEach((col,i)=>sky.addColorStop(i/5,col));
 g.fillStyle=sky;g.fillRect(0,0,960,510);
 for(let i=0;i<130;i++)disk(g,Math.random()*960,Math.random()*128,Math.random()*1.8,'#fff6ceaa');
 g.shadowColor='#ffe5af';g.shadowBlur=45;disk(g,685,113,49,'#ffecbc');g.shadowBlur=0;
 for(let j=0;j<3;j++){
  const color=['#635874','#354e64','#203e49'][j];
  for(let x=0;x<960;x+=3){
   const y=188+j*63+26*Math.sin(x/65+j)+17*Math.cos(x/37)+6*Math.sin(x/9)+Math.random()*5;
   g.fillStyle=color;g.fillRect(x,y,3,382-y);
   if(j&&x%9===0){const h=10+Math.random()*j*27;poly(g,color,x-10,y+12,x,y-h,x+10,y+12)}
  }
 }
 for(const x of [180,211,243]){
  const y=x===211?73:104;
  g.fillStyle='#374558';g.fillRect(x,y,26,220-y);
  poly(g,'#283746',x-6,y,x+13,y-48,x+32,y);
  g.fillStyle='#ffc973';g.fillRect(x+10,y+10,5,12)
 }
 for(let i=0;i<600;i++){
  const x=Math.random()*960,y=382+Math.random()*130;
  line(g,'#9baf8050',2,x,y,x+Math.random()*20,y-2)
 }
 for(const x of [5,63,890,943]){
  const h=x===5||x===943?435:310;
  line(g,'#10252b',17,x,490,x,465-h);
  for(let y=0;y<8;y++){
   const top=435-h+y*h*.1,w=21+y*9;
   poly(g,'#102a30',x-w,top+107,x,top,x+w,top+107,x,top+84)
  }
 }
 function draw(){
  const c=ctx,t=performance.now(),hit=round?.hit;
  const a=hit?.aim??sight(t),u=hit?clamp((t-hit.t)/365,0,1):0;
  c.drawImage(bg,0,0);
  c.save();c.translate(480,416);c.scale(1,.17);disk(c,0,0,117,'#07131c88');c.restore();
  for(const s of [-1,1]){
   line(c,'#311f1b',21,480,250,480+s*70,416);
   line(c,'#97603b',11,480,250,480+s*70,416)
  }
  for(const [r,color] of [[116,'#352322'],[110,'#a96a41'],[104,'#442e25'],[100,'#f9e5ba'],[74,'#235b72'],[46,'#b53828'],[20,'#ffc752'],[4,'#5c3223']])disk(c,480,238,r,color);
  for(let n=0;n<12;n++){
   const k=n*Math.PI/6;disk(c,480+109*Math.cos(k),238+109*Math.sin(k),2.6,'#ffd895')
  }
  for(const mark of round?.marks||[]){
   disk(c,mark.x,mark.y,7,'#fff2cb');disk(c,mark.x,mark.y,5,'#301d19')
  }
  // The reticle moves with the bow. Its horizontal scale shows wind compensation.
  if(!hit){
   c.save();c.translate(a.x,a.y);
   for(const [color,w] of [['#061620',6],['#bcffef',3]]){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(0,0,26,0,Math.PI*2);c.stroke();
    line(c,color,w,-100,0,-8,0);line(c,color,w,8,0,100,0);
    line(c,color,w,0,-42,0,-10);line(c,color,w,0,10,0,42);
    for(let i=-6;i<=6;i++)if(i)line(c,color,w,i*14,-6,i*14,6)
   }
   disk(c,0,0,5,'#071a1a');disk(c,0,0,3,'#f8ffed');c.restore()
  }
  const bx=480+(a.x-480)*.79,by=425+(a.y-238)*.31;
  const pull=hit?Math.max(0,1-u*5):drag?1:.45;
  c.save();c.translate(bx,by);c.rotate((a.x-480)/1500);
  for(const side of [-1,1]){
   c.save();c.scale(side,1);
   const end=277-28*pull,tip=9+35*pull;
   for(const [color,width,offset] of [['#271610',24,0],['#93502b',17,0],['#f5ba66',5,-6]]){
    c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';
    c.beginPath();c.moveTo(0,offset);c.bezierCurveTo(100,offset,146,-52+tip+offset,212,tip+offset);
    c.quadraticCurveTo(end-10,tip+25+offset,end,tip+offset);c.stroke()
   }
   line(c,'#fff4c9',3,end,tip,0,32+pull*66);
   line(c,'#ffce77',18,35,0,46,-1);line(c,'#69331b',4,40,-10,40,9);
   c.restore()
  }
  c.restore();
  const startY=by-86,ax=bx+(a.x-bx)*u+(hit?round.wind*u*u:0),ay=startY+(a.y-startY)*u-84*Math.sin(Math.PI*u);
  const len=165-134*u;
  c.save();c.translate(ax,ay);c.rotate(Math.atan2(a.x-bx+(hit?round.wind*u:0),by-a.y+110));
  line(c,'#321713',10,0,len,0,0);line(c,'#ffc171',4,0,len,0,0);
  poly(c,'#fff4d2',-13,25,0,0,13,25,0,19);poly(c,'#769094',0,0,13,25,0,19);
  c.restore();
  if(u===1){
   disk(c,ax,ay,6,'#241410');c.fillStyle='#fff4c4';c.font='bold 46px Georgia';c.textAlign='center';c.shadowColor='#000';c.shadowBlur=7;
   c.fillText(hit.pts?'+'+hit.pts:'Vedľa',480,89);c.shadowBlur=0
  }
 }
})();
