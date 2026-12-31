'use strict';
// Each visitor is built from local, fixed artwork. No profile text is inserted in SVG.
function artwork(kind){
 const svg=(content,w=120,h=120)=>`<svg aria-hidden="true" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg"><g stroke="#15182b" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${content}</g></svg>`;
 if(kind==='silvester')return svg(`
 <g class="tipsyFeet"><path fill="#814629" d="M37 78L54 80L47 109L28 107L31 99L40 98Z"/><path fill="#643442" d="M56 77L72 78L76 97L88 102L86 110L63 108Z"/></g>
 <g class="tipsyBody"><path fill="#65274b" d="M43 42Q28 40 4 91L20 84L15 96L55 80Z"/>
 <path fill="#694d9d" d="M42 43L68 42L83 91Q49 103 20 86Z"/>
 <path fill="#f3a741" d="M29 70L75 67L77 74L28 78Z"/>
 <path stroke="#ffe2a1" d="M38 85H45M41 81V89M59 85H65M62 82V88"/>
 <g class="tankard"><path fill="#623c87" d="M49 49L69 63L87 55L93 65L69 76L47 66Z"/>
 <path fill="#ffc360" d="M88 43H108V48H115V65H105V72H86Z"/><path fill="#633024" d="M94 51V64M101 51V64"/>
 <path fill="#fff1d2" d="M87 52C75 42 86 37 91 39C93 28 103 33 104 37C114 35 116 49 105 48L103 54L99 49L93 49Z"/>
 <circle cx="87" cy="61" r="6" fill="#ffb28b"/></g>
 <path fill="#e99874" d="M41 26H79V50L63 60L39 49Z"/>
 <path fill="#fff0d6" d="M36 35L47 45L61 43L73 48L80 43Q81 64 58 68L45 62L35 67L39 54L29 52Z"/>
 <path fill="#bb3c40" d="M18 37L37 25Q46 1 77 5L64 25L91 30Q59 39 18 37Z"/>
 <circle cx="77" cy="6" r="5" fill="#fffbd7"/>
 <path stroke="#ffe979" stroke-width="4" d="M38 27L66 25"/>
 <path d="M48 40L55 38M72 38L76 40M52 56Q61 63 68 53" fill="none"/>
 <ellipse cx="64" cy="44" rx="8" ry="6" fill="#ff6852"/>
 <g fill="#ffdf77" stroke="#925414" stroke-width="1" class="tipsyStars"><path d="M18 4L21 11L28 13L21 16L18 23L15 16L8 13L15 11Z"/><path d="M98 11L100 16L106 18L100 20L98 26L96 20L90 18L96 16Z"/></g></g>`)
 if(kind==='mage')return runnerArt;
 if(['dragon','gold','storm'].includes(kind)){
  let art=dragonArt;
  if(kind==='gold')art=art.replace('#98f1c0','#fffbd0').replace('#187776','#f8b42e').replace('#062036','#9d4511').replaceAll('#092331','#532705').replaceAll('#226860','#a95908').replace('#b85922','#ffce46').replace('#8f311f','#f97c12');
  if(kind==='storm')art=art.replace('#98f1c0','#d3ffff').replace('#187776','#5272ea').replace('#062036','#372564').replace('#b85922','#7549d8').replace('#ffbf52','#82faff').replace('#8f311f','#2445b4').replace('</svg>','<path class="zap" fill="#bcfcff" d="M206 75L160 115L183 110L157 142L203 100L181 104Z"/></svg>');
  return art
 }
 if(kind==='ghost')return svg(`<g class="floatWisp" fill="#8de5e7" stroke="#326587">
 <path opacity=".84" d="M11 96Q42 83 39 42Q37 19 70 7Q103 19 99 53Q110 68 112 77L92 70L99 105L77 90L68 113L54 94L30 110L40 88Z"/>
 <path fill="#132443" d="M56 59Q53 32 77 19Q96 33 94 52L80 67Z"/>
 <path fill="#eaffff" stroke="none" d="M65 39L78 45L70 49ZM83 45L91 37L89 49Z"/>
 <path fill="none" stroke="#e1ffed" d="M44 76L36 89M67 71L59 94M82 75L87 88"/>
 <path fill="#95eeea" d="M23 70Q13 68 12 48Q26 57 23 70Z"/></g>`);
 if(kind==='bat'){
  const wing='<path fill="#8262a8" d="M58 62Q48 25 4 25L14 56Q26 43 32 67Q46 56 52 79Z"/><path fill="none" stroke="#c7a6dd" d="M8 29L32 62M9 29Q39 35 50 62"/>';
  return svg(`<g class="batFlap">${wing}<g transform="translate(120 0) scale(-1 1)">${wing}</g></g><path fill="#36274e" d="M45 31L59 44L76 30L77 58L60 82L42 61Z"/><path stroke="#ffac46" d="M50 51L55 54M69 51L65 54"/><path fill="#fff5c3" d="M54 61L58 69L59 61M62 61L64 69L67 61"/></svg>`)
 }
 if(kind==='knight'){
  const leg='<path d="M0 0L6 19L-5 34L6 37L14 22L17 2Z" fill="#a45830"/><path fill="#292339" d="M-5 32L8 34L10 40L-6 39Z"/>';
  return svg(`<path class="mane" fill="#482339" d="M54 65Q27 48 4 86Q19 77 24 83L10 94Q36 92 54 65Z"/>
  <g transform="translate(49 76)"><g class="hoof">${leg}</g><g class="hoof late">${leg}</g></g>
  <g transform="translate(104 76)"><g class="hoof late">${leg}</g><g class="hoof">${leg}</g></g>
  <g class="saddle">
  <path fill="#b86436" d="M42 65Q56 55 95 63L113 42L127 34L127 46L139 40L137 53L153 66L143 75L122 67L111 86Q92 96 63 84Q39 94 37 78Z"/>
  <path fill="#512535" d="M94 61L104 44L99 41L122 32L119 48L103 62Z"/>
  <path fill="#ffe1ae" d="M130 53L137 54L146 64L141 68Z"/><circle cx="129" cy="58" r="2"/><path stroke="#ffce6c" d="M140 60L135 70M92 54Q102 79 137 67" fill="none"/>
  <path fill="#aa223d" stroke="#f8c56d" d="M60 61L96 62L85 87L59 78Z"/>
  <path class="mane" fill="#ac2144" d="M74 32Q53 19 22 51L38 51L28 59L73 53Z"/>
  <path fill="#97b1c9" d="M72 31L89 33L97 48L86 62L96 69L83 81L76 78L79 67L61 62Z"/>
  <path fill="#a6c4df" d="M69 26Q71 4 93 16L100 26L91 39L74 35Z"/><path fill="#c5324a" d="M76 14Q63 -2 48 23L67 16L62 22Z"/>
  <path stroke="#e9f4f6" d="M74 21L87 16"/><path d="M83 25L99 25M88 30V33M93 30V33"/>
  <path stroke="#673821" stroke-width="4" d="M91 52L150 12"/><path fill="#fff4cc" d="M136 17L158 6L142 22Z"/>
  <path fill="#145376" stroke="#ffcf77" d="M59 40L79 37L85 58L74 72L55 59Z"/><path fill="#ffda87" stroke="none" d="M70 42L73 51L80 52L73 55L71 66L67 55L60 53L67 51Z"/>
  </g>`,164,122)
 }
 const post=kind==='post',elf=kind==='elf',ice=kind==='ice',dwarf=kind==='dwarf',big=ice||kind==='troll';
 const skin=ice?'#8edce9':big?'#a1be62':'#ffd09c',coat=post?'#b13835':elf?'#277e51':dwarf?'#b3512e':ice?'#3385b5':'#785139',hair=ice?'#efffff':big?'#503428':elf?'#ffd66b':post?'#5c3229':'#e26a24';
 const foot=`<path fill="#4a2d32" d="M46 76L62 76L65 94L78 104L69 113L49 100L46 90Z"/><path stroke="#eba556" d="M51 94L62 90"/>`;
 const hat=post?`<path fill="#c44330" d="M39 32Q41 7 80 13L86 26L100 31L80 35Z"/><path fill="#fff3c1" d="M52 26L27 8L29 18L13 14Q25 37 52 26Z"/><circle cx="55" cy="26" r="5" fill="#ffc94e"/>`:
 elf?`<path fill="#215f41" d="M40 43L17 31Q39 4 68 11L87 26Q65 21 47 45Z"/><path fill="#f3c581" d="M47 39L22 30L44 51Z"/>`:
 dwarf?`<path fill="#557581" d="M35 37Q37 6 65 9Q85 12 87 36Z"/><path fill="#ffcb64" d="M35 30H89V38H35ZM60 10L64 32L73 32L69 9Z"/>`:
 `<path fill="${ice?'#abf7ff':'#fae09e'}" d="M44 34L24 9L55 21L62 4L73 18L91 7L83 30Z"/>`;
 const prop=post?`<g transform="rotate(-12 91 62)"><rect x="69" y="46" width="47" height="32" rx="3" fill="#fff1bc"/><path fill="#ffd88d" d="M71 48L93 65L114 48Z"/><circle fill="#cb312c" cx="93" cy="64" r="5"/></g>`:
 elf?`<path fill="none" stroke="#ffe0a6" d="M90 10L78 61L96 103"/><path fill="none" stroke="#c58d36" stroke-width="5" d="M90 10Q126 58 96 103"/><path d="M77 62L114 55" stroke="#fff1bc"/>`:
 dwarf?`<path stroke="#7b471e" stroke-width="6" d="M77 98L104 29"/><path fill="#a4c7d9" d="M73 28Q96 20 119 42Q96 32 83 45Z"/>`:
 `<path fill="${ice?'#b1fdff':'#85572e'}" d="M79 83L92 48L89 31L100 17L118 29L111 50L102 52L86 87Z"/>`;
 return svg(`<g class="stride">${foot}</g><g class="stride alt">${foot}</g>
 <g class="trot"><path fill="${coat}" d="M47 46Q26 43 4 82L29 76L18 86L46 81Z"/>
 <path fill="${coat}" d="M42 44L74 45L87 88H26Z"/><path fill="#664030" d="M30 71H80V80H29Z"/><rect x="56" y="70" width="12" height="11" fill="#ffc458"/>
 <path fill="${skin}" d="M40 27Q52 10 76 22L83 39L92 47L82 51L79 61L47 56L36 40Z"/>
 <path fill="${hair}" d="M41 25L53 24L51 48L${dwarf||big?'77 54L82 51L78 73L65 82L44 66':'43 56L27 52'}L32 37Z"/>
 ${hat}<path stroke="#462629" d="M65 40L74 38"/><circle fill="#171526" cx="72" cy="44" r="1.7"/>
 ${big?'<path fill="ivory" d="M69 55L66 46L76 55Z"/>':''}
 <path fill="${coat}" d="M43 54L60 68L83 58L86 69L59 80L36 65Z"/>${prop}
 <circle fill="${skin}" cx="79" cy="65" r="7"/></g>`)
}

// Decorative events have no hit target and never access the wallet.
let scenery=null;
function clearScenery(){if(scenery){scenery.remove();scenery=null}}
function ambientVisit(s){
 const night=s.phase==='night',dim=night||s.phase==='dusk',fog=s.sky==='fog';
 const pool=night?['stars','eyes','flies']:['ravens'];
 if(dim&&!night)pool.push('eyes','flies');
 if(fog)pool.push('mist','mist','mist');
 return paintScenery(pool[Math.floor(Math.random()*pool.length)])
}
function paintScenery(kind){
 if(motion.matches||document.hidden||scenery)return;
 const forest=document.querySelector('.painting .scene');
 const local=['eyes','mist','flies'].includes(kind);
 const rect=forest.getBoundingClientRect();
 const inForest=local&&rect.top>=0&&rect.bottom<=innerHeight;
 if(local&&!inForest&&kind!=='flies')return;
 const el=scenery=E('div','','worldFX fx-'+kind);
 el.setAttribute('aria-hidden','true');
 (inForest?forest:document.body).append(el);
 if(inForest)el.style.position='absolute';
 const rnd=(a,b)=>a+Math.random()*(b-a);
 let duration=6200;
 if(kind==='ravens'){
  duration=7800;
  for(let i=0;i<7;i++){
   const bird=E('span'),size=rnd(22,40),offset=Math.ceil(i/2);
   bird.innerHTML='<svg viewBox="0 0 56 40"><path fill="#111925" d="M0 25L15 20L37 15L46 18L55 18L47 22L39 22Q29 28 14 24L3 29Z"/><path class="pinion" fill="#182132" d="M17 23L8 8L0 2L10 3L6 0Q31 3 35 20L30 24Z"/></svg>';
   bird.style.cssText='width:'+size+'px;left:'+(-55-offset*38)+'px;top:'+(18+(i%2?1:-1)*offset*2.2)+'%;--wing:'+rnd(.28,.49)+'s';
   el.append(bird);
   bird.animate([{transform:'translate(0,0)'},{transform:'translate(48vw,-5vh)'},{transform:'translate(calc(100vw + 215px),4vh)'}],{duration:duration-rnd(0,450),fill:'forwards'})
  }
 }else if(kind==='stars'){
  duration=1750;
  const star=E('span','','comet');el.append(star);
  star.animate([{transform:'translate(-190px,0) rotate(18deg)'},{transform:'translate(105vw,35vh) rotate(18deg)'}],{duration,fill:'forwards'})
 }else if(kind==='eyes'){
  duration=4600;
  const pair=E('span','','eyePair');el.append(pair);
  pair.style.left=Math.random()<.5?'8%':'85%';
  pair.animate([{opacity:0},{opacity:1,offset:.26},{opacity:.9,offset:.48},{opacity:0,offset:.5},{opacity:.9,offset:.54},{opacity:0}],{duration,fill:'both'})
 }else if(kind==='mist'){
  el.innerHTML='<svg viewBox="0 0 80 135"><path fill="#1e3341" d="M5 130Q31 88 20 53L32 29Q25 12 41 4Q58 13 51 30L67 54L64 81L78 132L45 125Z"/><path d="M13 24L20 131" stroke="#263b47" stroke-width="4"/></svg>';
  el.firstChild.animate([{transform:'translateX(-22px)',opacity:0},{opacity:.64},{transform:'translateX(26px)',opacity:0}],{duration,fill:'both'})
 }else{
  duration=9400;
  for(let i=0;i<14;i++){
   const spark=E('span','','glowBug');el.append(spark);
   spark.style.cssText='left:'+rnd(4,96)+'%;top:'+rnd(45,96)+'%;--pulse:'+rnd(.65,1.9)+'s';
   spark.animate(Array.from({length:6},(_,n)=>({transform:'translate('+rnd(-25,25)+'px,'+(-n*rnd(8,15))+'px)'})),{duration,easing:'ease-in-out',fill:'forwards'})
  }
 }
 const fade=el.animate([{opacity:0},{opacity:1,offset:.16},{opacity:1,offset:.75},{opacity:0}],{duration,fill:'forwards'});
 fade.onfinish=()=>{if(scenery===el)clearScenery()}
}
