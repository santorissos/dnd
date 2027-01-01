'use strict';
const wyrms=['dragon','storm','gold'];
const localHour=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Bratislava',hour:'2-digit',hourCycle:'h23'});
function counts(s){
 return s?.book|| (s?.last?{[s.last]:1}:{})
}
function honours(s){
 const b=counts(s);
 return [
  ['Prvá krv','Prvý úlovok',s?.count>0,'⚔'],
  ['Nočná sova','Úlovok medzi polnocou a 5.00',s?.owl,'☾'],
  ['Dračí problém','Chytený zlatý drak',b.gold,'♛'],
  ['Poštový lupič','Päťkrát chytený Martinov posol',b.post>=5,'✉'],
  ['Záchytná stanica','Odchytený opitý čarodejník',b.silvester,'✦'],
  ['Rýchlejší ako Martin','Víťazstvo v spoločnom love za Martinovej prítomnosti',s?.faster,'⚡'],
  ['Iskra putovania','3 dni pri ohni za sebou',s?.best>=3,'✧'],
  ['Strážca pahreby','7 dní pri ohni za sebou',s?.best>=7,'♨'],
  ['Pútnik dvoch týždňov','14 dní pri ohni za sebou',s?.best>=14,'☽'],
  ['Nositeľ plameňa','30 dní pri ohni za sebou',s?.best>=30,'☀'],
  ['Večný plameň','100 dní pri ohni za sebou',s?.best>=100,'✺']
 ]
}
function chronicle(s){
 const book=counts(s),keys=Object.keys(guests),medals=honours(s);
 $('species').textContent=keys.filter(k=>book[k]).length+' / '+keys.length;
 $('medals').textContent=medals.filter(a=>a[2]).length+' / '+medals.length;
 $('oldCatches').hidden=!(s?.count>Object.values(book).reduce((a,b)=>a+b,0));
 clear('atlas',...keys.map(k=>{
  const qty=book[k],card=E('div','','specimen '+(qty?'found '+k:'unknown'));
  const picture=E('div','','drawing');picture.innerHTML=artwork(k);
  card.append(picture,E('span',qty?guests[k][0]:'?'),E('small',qty?((k==='silvester'?'❄ Silvester · ':wyrms.includes(k)?'⚔ Spoločný · ':'')+qty+'×'):'Neobjavené'));
  return card
 }));
 clear('honours',...medals.map(([title,hint,won,mark])=>{
  const row=E('div','','medal'+(won?' won':''));
  row.append(E('strong',won?mark:'?'),E('div',won?title:'Tajný úspech'));
  if(won)row.lastChild.append(E('small',hint));
  return row
 }))
}
function victory(m){
 return '⚔  '+m.name+' · '+guests[m.hunt][0]+' · +'+guests[m.hunt][1]+' zlatiek. '+
  (({dragon:'Ostatným zostali šupiny.',storm:'Hrom prišiel neskoro.',gold:'Bard už skladá baladu.'})[m.hunt]||'Lov sa skončil.')
}
function fireworks(big){
 const layer=E('canvas','','revel');layer.setAttribute('aria-hidden','true');
 const w=layer.width=innerWidth,h=layer.height=innerHeight,ctx=layer.getContext('2d');
 document.body.append(layer);
 const bursts=Array.from({length:big?10:2},(_,i)=>({
  x:w*(.16+.68*Math.random()),y:h*(.1+.23*Math.random()),delay:i*650,
  color:['#ffce70','#78efdb','#ff9585','#c6abff'][i%4],
  sparks:Array.from({length:42},(_,j)=>{
   const a=j*2.4,r=(.3+Math.random()*.7)*Math.min(145,w*.31);
   return [Math.sin(a)*r,Math.cos(a)*r]
  })
 }));
 const start=performance.now();
 function frame(t){
  if(document.hidden||motion.matches||!$('ambientOn').checked||t-start>bursts.at(-1).delay+1900){layer.remove();return}
  ctx.clearRect(0,0,w,h);
  for(const b of bursts){
   const f=(t-start-b.delay)/1800;
   if(f<0||f>1)continue;
   ctx.strokeStyle=b.color;ctx.globalAlpha=(1-f)**1.5;ctx.lineWidth=2;ctx.beginPath();
   for(const [x,y] of b.sparks){
    function point(u){const r=1-(1-u)**3;return [b.x+x*r,b.y+y*r+97*u*u]}
    ctx.moveTo(...point(Math.max(0,f-.038)));ctx.lineTo(...point(f))
   }
   ctx.stroke()
  }
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
function festivities(announce){
 let year=0,next=Date.now()+45000;
 setInterval(()=>{
  if(document.hidden||!document.hasFocus()||!$('ambientOn').checked||$('app').hidden)return;
  const now=Date.now(),hour=+localHour.format(now);
  if(campCalendar.format(now)==='01/01'&&hour===0&&now%3600000<15000){
   const y=new Date(now+3600000).getUTCFullYear();
   if(year===y)return;
   year=y;announce('Šťastný nový rok '+y+', Dračí Sabotéri! ✨');
   if(!motion.matches)fireworks(true)
  }else if(newYearsEve(now)&&hour>=17&&now>=next&&!motion.matches&&!document.querySelector('.hunt,dialog[open],textarea:focus,input:focus')){
   fireworks(false);next=now+120000+Math.random()*240000
  }
 },1000)
}
