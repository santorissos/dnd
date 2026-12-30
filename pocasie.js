(()=>{
'use strict';
const lat=48.46,lon=18.89,zone='Europe/Bratislava',rad=Math.PI/180;
const clock=new Intl.DateTimeFormat('sk-SK',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const localMonth=new Intl.DateTimeFormat('en-GB',{timeZone:zone,month:'numeric'});
const times={night:'Noc',dawn:'Svitanie',day:'Deň',dusk:'Súmrak'};
const seasons={spring:'Jar',summer:'Leto',autumn:'Jeseň',winter:'Zima'};
const skies={clear:'Jasno',part:'Polooblačno',cloud:'Zamračené',fog:'Hmla',rain:'Dážď',snow:'Sneženie',storm:'Búrka'};
const cacheKey='stiavnica-weather-1',period=15*60*1000;
const clamp=t=>Math.max(0,Math.min(1,t));
function season(d){return ['winter','spring','summer','autumn'][Math.floor((Number(localMonth.format(d))%12)/3)]}
// Approximate apparent sunrise at solar elevation -0.83 degrees. Use UTC for solar time.
function daylight(d){
 const year=d.getUTCFullYear(),start=Date.UTC(year,0,1);
 const gamma=2*Math.PI*(d.getTime()-start-43200000)/(Date.UTC(year+1,0,1)-start);
 const {sin,cos,asin}=Math;
 const eq=229.18*(.000075+.001868*cos(gamma)-.032077*sin(gamma)-.014615*cos(2*gamma)-.040849*sin(2*gamma));
 const dec=.006918-.399912*cos(gamma)+.070257*sin(gamma)-.006758*cos(2*gamma)+.000907*sin(2*gamma)-.002697*cos(3*gamma)+.00148*sin(3*gamma);
 const hour=(d.getUTCHours()*60+d.getUTCMinutes()+d.getUTCSeconds()/60+eq+4*lon)/4-180;
 const elevation=asin(sin(lat*rad)*sin(dec)+cos(lat*rad)*cos(dec)*cos(hour*rad))/rad;
 const sun=clamp((elevation+6)/13);
 return {phase:elevation<=-6?'night':elevation>=7?'day':hour<0?'dawn':'dusk',sun,elevation}
}
function classify(code,cloud){
 if(code>=95)return 'storm';
 if([71,73,75,77,85,86].includes(code))return 'snow';
 if(code>=51)return 'rain';
 if([45,48].includes(code))return 'fog';
 if(code===3||cloud>=80)return 'cloud';
 return code>0||cloud>=28?'part':'clear'
}
const url='https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lon+'&current=temperature_2m,weather_code,cloud_cover,wind_speed_10m,precipitation&timezone=Europe%2FBratislava&timeformat=unixtime';
let data=null,failed=false,busy=false,next=0;
function valid(v){return v&&[v.time,v.temperature_2m,v.weather_code,v.cloud_cover,v.wind_speed_10m,v.precipitation].every(Number.isFinite)&&Math.abs(v.time*1000-Date.now())<3600000}
async function load(){
 const now=Date.now();
 if(busy||now<next||document.hidden||choice.sky!=='auto')return;
 try{
  const c=JSON.parse(localStorage.getItem(cacheKey));
  if(c&&now>=c.at&&now-c.at<period&&valid(c.current)){data=c.current;next=c.at+period;failed=false;paint();return}
 }catch{}
 busy=true;
 const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),8500);
 try{
  const res=await fetch(url,{signal:ctl.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
  if(!res.ok)throw Error('Weather HTTP '+res.status);
  const c=(await res.json()).current;if(!valid(c))throw Error('Weather unavailable');
  data=c;failed=false;next=now+period;
  try{localStorage.setItem(cacheKey,JSON.stringify({at:now,current:data}))}catch{}
 }catch{failed=true;next=now+300000}
 finally{busy=false;clearTimeout(timeout);paint()}
}
const preview=location.protocol==='file:';
const choice={time:'auto',season:'auto',sky:'auto'};
const params=window.previewSettings;
if(preview&&params)Object.assign(choice,params);
const entries=[...document.querySelectorAll('.scene')].map(scene=>{
 const img=scene.querySelector('img'),canvas=scene.querySelector('canvas'),box=document.createElement('div');
 box.className='weatherbadge';const top=document.createElement('strong'),detail=document.createElement('span');
 box.append(top,detail);scene.append(box);
 const credit=document.createElement('div');credit.className='weatherSource';
 function link(label,url){
  const a=document.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a
 }
 credit.append('Počasie od ',link('Open-Meteo','https://open-meteo.com/'),' · ',link('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/'));
 scene.parentElement.querySelector('.letter,article').append(credit);
 return {scene,img,canvas,top,detail,base:img.dataset.base,shown:'',requested:''}
});
const positions={koky:[.5,.9,.27],veronika:[.5,.91,.27],camp:[.5,.767,.238],summer:[.5,.78,.232],autumn:[.5,.778,.233],spring:[.5,.776,.232],winter:[.5,.777,.233],frost:[.5,.78,.236],martin:[.49,.895,.285],andrej:[.5,.922,.28],martinday:[.49,.895,.29],andrejday:[.5,.915,.28]};
function swap(e,key){
 if(e.requested===key)return;
 e.requested=key;
 const pic=new Image();
 pic.onload=()=>{
  if(e.requested!==key)return;
  e.img.src=pic.src;e.shown=key;
  if(e.base==='camp')document.documentElement.style.setProperty('--camp','url("'+pic.src+'")');e.canvas.dataset.fire=positions[key].join(',');
  e.img.style.filter=e.filter;e.img.alt=e.alt;
  window.dispatchEvent(new Event('camp:paint'))
 };
 pic.onerror=()=>{if(e.requested===key)e.requested=''};
 pic.src=window.campImages?.[key]||key+'.webp?v=4'
}
function paint(){
 const d=new Date(),instant=daylight(d),p=choice.time==='auto'?instant.phase:choice.time;
 const seasonName=choice.season==='auto'?season(d):choice.season;
 const sun=choice.time==='auto'?instant.sun:{day:1,dawn:.53,dusk:.37,night:0}[p];
 const weather=valid(data)?data:null,manual=choice.sky!=='auto';
 const sky=manual?choice.sky:weather?classify(weather.weather_code,weather.cloud_cover):'unknown';
 const stormy=['cloud','rain','storm','snow','fog'].includes(sky);
 const dim=stormy?.73:sky==='part'?.91:1;
 const text=manual?'Ukážka · '+skies[sky]:weather?Math.round(weather.temperature_2m)+' °C · '+skies[sky]+(failed?' · '+clock.format(weather.time*1000):''):failed?'Počasie nedostupné':'Načítavam počasie…';
 window.campState={sky,sun,season:seasonName,phase:p,wind:manual?14:weather?.wind_speed_10m??4,amount:manual?1:weather?.precipitation??0};
 for(const e of entries){
  let key=e.base,night=sun<.30,nightArt=night;
  if(e.base==='camp'){
   if(night&&seasonName==='winter')key='frost';
   else if(night&&seasonName==='summer')key='camp';
   else{key=seasonName;nightArt=false}
  }else if(!night&&!['veronika','koky'].includes(e.base))key=e.base+'day';
  const twilight=4*sun*(1-sun);
  const light=['veronika','koky'].includes(e.base)?(.77+.42*sun):nightArt?(.9+.34*sun):(.32+.68*sun);
  const filter='brightness('+(light*dim)+') saturate('+(stormy?.68:1)+') sepia('+(twilight*.43)+')';
  e.filter=filter;e.alt=e.base==='camp'?'Ohnisko pri jazere · '+seasons[seasonName]+' · '+times[p]:e.base==='koky'?'Dračí študent s knihou pri ohni':e.base==='veronika'?'Dračica s mangou pri ohni pod rozkvitnutou čerešňou':e.base==='andrej'?'Andrejov dračí strážnik pri ohni':'Martinov dračí poštár pri ohni';
  e.img.style.filter=filter;e.scene.style.setProperty('--dusk',twilight*.36);
  e.scene.style.setProperty('--blue',nightArt?0:(1-sun)*.49);
  e.scene.style.setProperty('--mist',sky==='fog'?.42:stormy?.15:sky==='part'?.05:0);
  e.top.textContent=clock.format(d);
  e.detail.textContent=seasons[seasonName]+' · '+times[p]+' · '+text;
  e.scene.title=weather&&!manual?'Údaje pre '+clock.format(weather.time*1000)+' · vietor '+Math.round(weather.wind_speed_10m)+' km/h':'';
  swap(e,key)
 }
 document.querySelectorAll('.brand small').forEach(el=>el.textContent=({night:'Nočný tábor',day:'Tábor pri jazere',dawn:'Svitanie pri jazere',dusk:'Večer pri jazere'})[p].toUpperCase());
 window.dispatchEvent(new Event('camp:paint'))
}
function run(){if(!document.hidden){paint();load()}}
if(preview){
 const panel=document.createElement('div');panel.className='playtime';
 for(const [key,items,title] of [['time',times,'Čas'],['season',seasons,'Obdobie'],['sky',skies,'Počasie']]){
  const select=document.createElement('select');select.setAttribute('aria-label',title);
  for(const [k,v] of Object.entries({auto:title+' · teraz',...items}))select.add(new Option(v,k));
  select.value=choice[key];
  select.onchange=()=>{choice[key]=select.value;window.saveCampSettings?.({...choice});run()};
  panel.append(select)
 }
 const app=document.getElementById('preview')||document.getElementById('demo');
 app?.append(panel)
}
setInterval(run,30000);document.addEventListener('visibilitychange',run);run()
})();
