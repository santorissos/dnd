'use strict';
function editOwn(m){
 const dialog=$('editBox'),field=$('editBody'),form=$('editForm');
 if(m.by!==uid()||m.roll)return;
 field.value=m.body;$('editError').textContent='';
 $('cancelEdit').onclick=()=>dialog.close();
 form.onsubmit=async e=>{
  e.preventDefault();
  const body=field.value.trim(),save=form.querySelector('button');
  if(!body){field.focus();return}
  if(body===m.body){dialog.close();return}
  save.disabled=true;
  const patch={body,edited:stamp(),revision:(m.revision||0)+1};
  try{
   if(demo)await put('tavern/'+m.id,patch,true);
   else await F.updateDoc(ref('tavern/'+m.id),patch);
   dialog.close()
  }catch{$('editError').textContent='Správu sa nepodarilo upraviť. Skontroluj pripojenie a aktuálne znenie.'}
  finally{save.disabled=false}
 };
 dialog.showModal();field.focus();field.setSelectionRange(field.value.length,field.value.length)
}
function readNames(m){
 const readers=party.filter(p=>p.id!==m.by&&m.seenBy?.[p.id]===(m.revision||0)).map(p=>p.name);
 return readers.length?'✓✓ Zobrazené · '+readers.join(', '):m.by===uid()?'✓ Odoslané':''
}
function refreshNames(){
 const byId=new Map(messages.map(m=>[m.id,m]));
 for(const el of $('log').querySelectorAll('[data-mid]')){
  const m=byId.get(el.dataset.mid);if(m)el.querySelector('.receipt').textContent=readNames(m)
 }
}
const dwell=new Map(),savingReads=new Set();
let retryReads=0;
function trackReads(){
 if(tab!=='chat'||document.hidden||!document.hasFocus()||$('app').hidden||document.querySelector('dialog[open]')||Date.now()<retryReads){dwell.clear();return}
 const now=performance.now(),log=$('log'),rect=log.getBoundingClientRect(),visible=new Set(),due=[];
 const top=Math.max(rect.top,window.visualViewport?.offsetTop||0),bottom=Math.min(rect.bottom,window.visualViewport?visualViewport.offsetTop+visualViewport.height:innerHeight);
 if(bottom-top<15){dwell.clear();return}
 const byId=new Map(messages.map(m=>[m.id,m]));
 for(const el of log.querySelectorAll('[data-mid]')){
  const m=byId.get(el.dataset.mid);
  if(!m||m.by===uid()||m.seenBy?.[uid()]===(m.revision||0)||savingReads.has(m.id))continue;
  const r=el.querySelector('.body').getBoundingClientRect();
  const shown=Math.min(bottom,r.bottom)-Math.max(top,r.top);
  if(shown<Math.min(r.height,bottom-top)*.8)continue;
  const y=Math.max(top,r.top)+shown/2,x=r.left+r.width/2;
  if(!el.contains(document.elementFromPoint(x,y)))continue;
  const key=m.id+':'+(m.revision||0);
  visible.add(key);
  if(!dwell.has(key))dwell.set(key,now);
  else if(now-dwell.get(key)>=1000&&due.length<8)due.push(m)
 }
 for(const key of dwell.keys())if(!visible.has(key))dwell.delete(key);
 if(due.length)recordReads(due)
}
async function recordReads(due){
 const id=uid();
 due.forEach(m=>savingReads.add(m.id));
 try{
  if(demo){
   for(const m of due){const d=memory.get('tavern/'+m.id);if(d)d.seenBy={...d.seenBy,[id]:m.revision||0}}
   notify()
  }else{
   const batch=F.writeBatch(db);
   for(const m of due)batch.update(ref('tavern/'+m.id),new F.FieldPath('seenBy',id),m.revision||0);
   await batch.commit()
  }
 }catch{retryReads=Date.now()+60000}
 finally{due.forEach(m=>savingReads.delete(m.id))}
}
function updateCups(members){
 const line=$('cups'),names=members.map(p=>p.name).join(', ');
 if(line.dataset.names===names)return;
 line.dataset.names=names;line.setAttribute('aria-label','Pri ohni sú '+names);
 line.title=names;
 line.replaceChildren(...members.map((m,i)=>{
  const cup=E('span','','campCup'),img=E('img');
  cup.style.setProperty('--delay',(-i*.51)+'s');
  img.src='korbel.webp';img.alt='';cup.title=m.name;
  cup.append(img);return cup
 }))
}
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let visitor,visitTimer;
const dragonArt=`<svg viewBox="0 0 220 145" xmlns="http://www.w3.org/2000/svg">
<defs><linearGradient id="jade" x2="0.35" y2="1"><stop stop-color="#98f1c0"/><stop offset=".46" stop-color="#187776"/><stop offset="1" stop-color="#062036"/></linearGradient>
<linearGradient id="wing" x2="1" y2=".6"><stop stop-color="#b85922"/><stop offset=".5" stop-color="#ffbf52"/><stop offset="1" stop-color="#8f311f"/></linearGradient>
<g id="sail" stroke="#092e38" stroke-width="3" stroke-linejoin="round"><path fill="url(#wing)" d="M118 83Q150 32 117 8Q53 12 13 61Q47 47 60 68Q78 52 96 81Z"/><path fill="none" stroke="#226860" d="M117 9Q77 32 60 67M117 9Q96 44 96 79M116 9Q130 35 116 80"/></g></defs>
<g class="backWing"><use href="#sail"/></g>
<g stroke="#092331" stroke-width="2" fill="url(#jade)" stroke-linejoin="round">
<path d="M143 79L151 48L164 63L163 41L176 57L190 54L192 62L212 69L206 78L178 74Q168 75 158 93Q145 106 108 95C75 85 48 137 16 103L5 106L5 88L23 94L16 99C42 118 64 87 90 81L81 74L103 78L107 66L122 78L135 66Z"/>
<path fill="#edb85b" d="M163 60L145 39L173 56M180 63L190 62L184 67Z"/>
<path d="M132 91L148 106L131 106L139 101L120 95M105 88L85 108L72 106L84 101L88 89"/>
<path fill="none" stroke="#ffcf72" d="M100 90Q145 108 167 76Q173 67 183 71L205 74"/></g>
<g class="frontWing"><use href="#sail"/></g></svg>`;
const runnerArt=`<svg viewBox="0 0 104 116" xmlns="http://www.w3.org/2000/svg">
<g stroke="#25182b" stroke-width="3" stroke-linejoin="round">
<g class="stride"><path fill="#473151" d="M51 69L65 86L58 103L71 108L50 110L53 88L39 75Z"/></g>
<g class="stride alt"><path fill="#97603a" d="M51 69L65 86L58 103L71 108L50 110L53 88L39 75Z"/></g>
<g class="trot"><path fill="#713955" d="M49 42Q22 47 3 82Q25 72 42 79L63 70Z"/>
<path fill="#22596b" d="M50 41Q38 51 24 79Q49 87 69 75L63 44Z"/>
<path fill="#e1a854" d="M36 58L64 63L65 69L33 65Z"/>
<path d="M82 100L92 31" stroke="#956338" stroke-width="6"/><path fill="#85ffdd" d="M92 12L100 26L92 37L85 24Z"/>
<path fill="#356881" d="M54 45L70 61L85 53L88 64L69 73L49 60"/>
<circle fill="#ffb16e" cx="87" cy="58" r="6"/>
<path fill="#291c3d" d="M44 28L77 31L69 50L53 48Z"/>
<path fill="#eee2c3" d="M49 41Q65 48 73 40Q85 63 54 61L58 55L47 53Z"/>
<path fill="#4a517b" d="M27 33L44 24Q49 10 76 3L69 18L74 28L88 37Q64 41 27 33Z"/>
<path stroke="#ffe494" d="M43 25L73 29M60 39L61 40M71 39L72 40"/></g></g></svg>`;
function stopVisit(){if(visitor){visitor.remove();visitor=null}}
function mayVisit(){return !motion.matches&&!document.hidden&&!$('app').hidden&&$('eventsOn').checked}
function visit(kind=Math.floor(Math.random()*3)){
 if(!mayVisit())return;
 stopVisit();
 const el=visitor=E('div','','visitor '+['dragon','runner','stars'][kind]);
 el.setAttribute('aria-hidden','true');
 el.innerHTML=[dragonArt,runnerArt,'<i></i><i></i><i></i>'][kind];
 document.body.append(el);
 const distance=innerWidth+el.offsetWidth+20;
 const reverse=kind!==2&&Math.random()<.5;
 const track=kind===0?[0,-38,14,-20,0]:kind===1?[0,0]:[0,innerHeight*.44];
 const frames=track.map((y,i)=>{
  let f=i/(track.length-1);if(reverse)f=1-f;
  return {transform:'translate3d('+Math.round(-el.offsetWidth-10+distance*f)+'px,'+y+'px,0) scaleX('+(reverse?-1:1)+')'}
 });
 const run=el.animate(frames,{duration:kind===2?2050:kind===1?5500:6800,easing:'linear'});
 run.onfinish=()=>{el.remove();if(visitor===el)visitor=null}
}
function scheduleVisit(first=false){
 clearTimeout(visitTimer);
 visitTimer=setTimeout(()=>{
  if(mayVisit()&&!visitor&&!document.querySelector('dialog[open]')&&!document.activeElement.matches('input,textarea,select'))visit();
  scheduleVisit()
 },first?25000+Math.random()*20000:105000+Math.random()*165000)
}
function initLife(){
 const toggle=$('eventsOn');
 try{toggle.checked=localStorage.getItem('camp-visits')!=='off'}catch{}
 function sync(){
  document.body.classList.toggle('noVisits',motion.matches||!toggle.checked);
  $('tryEvent').disabled=motion.matches||!toggle.checked;toggle.disabled=motion.matches;
  $('tryEvent').textContent=motion.matches?'Pohyb je obmedzený v zariadení':'Privolať návštevu';
  if(!mayVisit())stopVisit()
 }
 toggle.onchange=()=>{try{localStorage.setItem('camp-visits',toggle.checked?'on':'off')}catch{}sync()};
 let next=Math.floor(Math.random()*3);
 $('tryEvent').onclick=()=>{visit(next++%3);scheduleVisit()};
 motion.addEventListener('change',sync);document.addEventListener('visibilitychange',()=>{dwell.clear();sync()});
 window.addEventListener('blur',()=>dwell.clear());
 sync();scheduleVisit(true);setInterval(trackReads,400)
}
