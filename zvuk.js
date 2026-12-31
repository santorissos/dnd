/* Each visit starts silently. AudioContext is created by a deliberate click. */
(()=>{
'use strict';
const widgets=[],layers={},key='pri-ohni-volume';
let engine,master,enabled=false,loading=false,volume=55,fadeTimer,thunderTimer,storm=false,thunder,job=0,problem='';
try{const v=Number(localStorage.getItem(key));if(v>=1&&v<=100)volume=v}catch{}
function levelMap(s){
 const night=s.phase==='night',dawn=s.phase==='dawn',dusk=s.phase==='dusk',winter=s.season==='winter';
 const wet=s.sky==='storm'||s.sky==='rain',snow=s.sky==='snow',fog=s.sky==='fog';
 const wind=Math.min(Math.max(0,s.wind||0)/35,1),strength=Math.min((s.amount||0)/2,1);
 return {
  ohen:wet?.65:.83,
  vtaky:(night?0:dawn?.58:dusk?.17:.4)*(winter?.48:1)*(snow?.35:wet?.06:fog?.56:1),
  svrcky:(night?.34:dusk?.27:dawn?.08:0)*(winter||snow?0:wet?.07:s.season==='summer'?1:.63),
  dazd:wet?(s.sky==='storm'?.86:.42+.32*strength):0,
  vietor:Math.min(.66,.09+.39*wind+(snow?.17:s.sky==='storm'?.19:0)),
  hrom:s.sky==='storm'?.52:0
 }
}
function refresh(){
 for(const w of widgets){
  w.toggle.setAttribute('aria-pressed',String(enabled));
  w.toggle.setAttribute('aria-label',enabled?'Vypnúť zvuk':'Zapnúť zvuk');
  w.caption.textContent=loading&&enabled?'Načítavam…':enabled?'Vypnúť zvuk':'Zapnúť zvuk';
  w.range.value=volume;w.range.setAttribute('aria-valuetext',volume+' %');
  w.amount.textContent=volume+' %';w.holder.hidden=!enabled;
  w.error.hidden=!problem;w.error.textContent=problem
 }
}
function ramp(node,target,duration){
 const g=node.gain,t=engine.currentTime;
 g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(target,t+duration)
}
function rumble(initial){
 clearTimeout(thunderTimer);
 thunderTimer=setTimeout(()=>{
  if(!storm||!enabled||document.hidden||!layers.hrom)return;
  thunder=engine.createBufferSource();thunder.buffer=layers.hrom.buffer;
  thunder.playbackRate.value=.9+Math.random()*.17;thunder.connect(layers.hrom.gain);
  const playing=thunder;playing.onended=()=>{playing.disconnect();if(thunder===playing)thunder=null};playing.start();
  rumble(false)
 },initial?2200:29000+Math.random()*39000)
}
function mix(){
 if(!engine||!master||!enabled||loading||document.hidden)return;
 const levels=levelMap(window.campState||{phase:'day',sky:'unknown'});
 for(const [k,l] of Object.entries(layers))ramp(l.gain,levels[k],1.9);
 if(levels.hrom&&!storm){storm=true;rumble(true)}
 else if(!levels.hrom){storm=false;clearTimeout(thunderTimer);if(thunder){thunder.stop(engine.currentTime+1.92);thunder=null}}
}
function quiet(){
 storm=false;clearTimeout(thunderTimer);clearTimeout(fadeTimer);
 if(thunder){thunder.stop();thunder=null}
 if(!master)return;
 ramp(master,0,.12);
 fadeTimer=setTimeout(()=>{if(!enabled||document.hidden)engine.suspend().catch(()=>{})},160)
}
let fetching;
function loadClips(){
 if(window.campSounds)return Promise.resolve(window.campSounds);
 if(!fetching)fetching=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='les.js?v=5';
  script.onload=()=>resolve(window.campSounds);
  script.onerror=()=>{fetching=null;reject(Error('missing'))};
  document.head.append(script)
 });
 return fetching
}
async function start(){
 const token=++job;clearTimeout(fadeTimer);problem='';enabled=true;loading=true;refresh();
 try{
  if(!engine){
   const Audio=window.AudioContext||window.webkitAudioContext;
   engine=new Audio();master=engine.createGain();master.gain.value=0;master.connect(engine.destination)
  }
  await engine.resume();
  if(token!==job)return;
  const clips=await loadClips();
  if(token!==job)return;
  if(!clips)throw Error('missing');
  const results=await Promise.allSettled(Object.entries(clips).map(async([name,b64])=>{
   if(layers[name])return;
   const bytes=Uint8Array.from(atob(b64),ch=>ch.charCodeAt(0));
   const buffer=await engine.decodeAudioData(bytes.buffer);
   if(token!==job||layers[name])return;
   const gain=engine.createGain();gain.gain.value=0;gain.connect(master);
   layers[name]={gain,buffer};
   if(name==='hrom')return;
   const source=engine.createBufferSource();source.buffer=buffer;source.loop=true;
   source.connect(gain);source.start(0,Math.random()*buffer.duration);layers[name].source=source
  }));
  if(token!==job)return;
  if(!layers.ohen)throw Error('missing');
  if(results.some(r=>r.status==='rejected'))problem='Niektoré zvuky sa nepodarilo načítať.';
  loading=false;
  if(document.hidden)quiet();else{mix();ramp(master,volume/100,.55)}
 }catch(e){
  if(token!==job)return;
  problem='Zvuk sa nepodarilo spustiť. Skontroluj súbory a povoľ zvuk v prehliadači.';
  enabled=false;loading=false;quiet()
 }
 refresh()
}
function off(){++job;enabled=loading=false;quiet();refresh()}
for(const scene of document.querySelectorAll('.scene,#audioPrefs')){
 const panel=document.createElement('div');panel.className='soundControls';
 panel.innerHTML='<button class="soundToggle" type="button"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h4l5-4v14l-5-4H3z"/><path class="on" d="M16 8q4 4 0 8M19 5q7 7 0 14"/><path class="off" d="m16 9 6 6m0-6-6 6"/></svg><span></span></button><label hidden><input type="range" min="1" max="100" step="1" aria-label="Hlasitosť tábora"><output></output></label><div role="status" hidden></div>';
 const find=s=>panel.querySelector(s),toggle=find('button'),range=find('input');
 widgets.push({toggle,range,holder:find('label'),caption:find('span'),amount:find('output'),error:find('div')});
 toggle.onclick=()=>enabled?off():start();
 range.oninput=()=>{volume=Number(range.value);try{localStorage.setItem(key,String(volume))}catch{}if(master&&enabled&&!document.hidden)ramp(master,volume/100,.055);refresh()};
 scene.append(panel)
}
refresh();
window.addEventListener('camp:paint',mix);
document.addEventListener('visibilitychange',()=>{
 if(!engine||!enabled)return;
 if(document.hidden){quiet();return}
 clearTimeout(fadeTimer);
 engine.resume().then(()=>{if(enabled&&!document.hidden){mix();ramp(master,volume/100,.45)}}).catch(off)
});
window.addEventListener('pagehide',off)
})();
