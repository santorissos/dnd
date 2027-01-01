'use strict';
const campGoods={
 "bronze": {
  "type": "frame",
  "name": "Kovaný bronz",
  "price": 35,
  "week": -1,
  "art": [
   "#ffbc74",
   "#853924",
   "solid"
  ]
 },
 "fern": {
  "type": "frame",
  "name": "Lesná papraď",
  "price": 55,
  "week": -1,
  "art": [
   "#9ee593",
   "#237761",
   "dashed"
  ]
 },
 "iceRing": {
  "type": "frame",
  "name": "Ľadová koruna",
  "price": 90,
  "week": -1,
  "art": [
   "#bffbff",
   "#4778e2",
   "double"
  ]
 },
 "thorn": {
  "type": "frame",
  "name": "Tŕnie ruží",
  "price": 95,
  "week": 0,
  "art": [
   "#ff9bb9",
   "#bc244a",
   "dotted"
  ]
 },
 "moon": {
  "type": "frame",
  "name": "Mesačné striebro",
  "price": 140,
  "week": 0,
  "art": [
   "#f6fcff",
   "#9592cd",
   "double"
  ]
 },
 "aurora": {
  "type": "frame",
  "name": "Polárna žiara",
  "price": 260,
  "week": 0,
  "art": [
   "#78ffe1",
   "#885bf5",
   "glow"
  ]
 },
 "sun": {
  "type": "frame",
  "name": "Slnečný kotúč",
  "price": 95,
  "week": 1,
  "art": [
   "#ffe572",
   "#bd6910",
   "dashed"
  ]
 },
 "rune": {
  "type": "frame",
  "name": "Runový kruh",
  "price": 145,
  "week": 1,
  "art": [
   "#c6acff",
   "#871cc9",
   "dotted"
  ]
 },
 "inferno": {
  "type": "frame",
  "name": "Dračí plameň",
  "price": 260,
  "week": 1,
  "art": [
   "#ffcb59",
   "#fc3920",
   "glow"
  ]
 },
 "sea": {
  "type": "frame",
  "name": "Hlbiny tajchu",
  "price": 95,
  "week": 2,
  "art": [
   "#59e8fd",
   "#137980",
   "double"
  ]
 },
 "raven": {
  "type": "frame",
  "name": "Havranie perie",
  "price": 150,
  "week": 2,
  "art": [
   "#a9bace",
   "#484373",
   "dashed"
  ]
 },
 "star": {
  "type": "frame",
  "name": "Hviezdny prach",
  "price": 260,
  "week": 2,
  "art": [
   "#ffa1ef",
   "#746aff",
   "glow"
  ]
 },
 "goldInk": {
  "type": "ink",
  "name": "Medové zlato",
  "price": 60,
  "week": -1,
  "art": [
   "#ffce70"
  ]
 },
 "sage": {
  "type": "ink",
  "name": "Šalvia",
  "price": 60,
  "week": -1,
  "art": [
   "#aff0b7"
  ]
 },
 "coral": {
  "type": "ink",
  "name": "Žeravý uhlík",
  "price": 85,
  "week": 0,
  "art": [
   "#ffa68a"
  ]
 },
 "lavender": {
  "type": "ink",
  "name": "Levanduľa",
  "price": 85,
  "week": 1,
  "art": [
   "#d1b3ff"
  ]
 },
 "sky": {
  "type": "ink",
  "name": "Obloha nad Sitnom",
  "price": 85,
  "week": 2,
  "art": [
   "#89e5ff"
  ]
 },
 "wander": {
  "type": "epithet",
  "name": "Túlavá duša",
  "price": 70,
  "week": -1,
  "art": [
   "✧"
  ]
 },
 "arrow": {
  "type": "epithet",
  "name": "Postrach terčov",
  "price": 95,
  "week": 0,
  "art": [
   "➹"
  ]
 },
 "ghost": {
  "type": "epithet",
  "name": "Duch Sitna",
  "price": 130,
  "week": 0,
  "art": [
   "☾"
  ]
 },
 "snack": {
  "type": "epithet",
  "name": "Strážca poslednej klobásy",
  "price": 95,
  "week": 1,
  "art": [
   "♨"
  ]
 },
 "luck": {
  "type": "epithet",
  "name": "Miláčik osudu",
  "price": 130,
  "week": 1,
  "art": [
   "⚄"
  ]
 },
 "map": {
  "type": "epithet",
  "name": "Majster slepých uličiek",
  "price": 95,
  "week": 2,
  "art": [
   "⚑"
  ]
 },
 "mist": {
  "type": "epithet",
  "name": "Tieň nad tajchom",
  "price": 130,
  "week": 2,
  "art": [
   "☁"
  ]
 },
 "mouse": {
  "type": "pet",
  "name": "Myška Omrvinka",
  "price": 110,
  "week": -1,
  "art": [
   "🐭"
  ]
 },
 "owl": {
  "type": "pet",
  "name": "Sova Minerva",
  "price": 190,
  "week": 0,
  "art": [
   "🦉"
  ]
 },
 "wolf": {
  "type": "pet",
  "name": "Vĺča Tesák",
  "price": 290,
  "week": 0,
  "art": [
   "🐺"
  ]
 },
 "fox": {
  "type": "pet",
  "name": "Líška Iskra",
  "price": 190,
  "week": 1,
  "art": [
   "🦊"
  ]
 },
 "dragon": {
  "type": "pet",
  "name": "Dráčik Uhlík",
  "price": 550,
  "week": 1,
  "art": [
   "🐉"
  ]
 },
 "cat": {
  "type": "pet",
  "name": "Kocúr Gróf",
  "price": 190,
  "week": 2,
  "art": [
   "🐈"
  ]
 },
 "bat": {
  "type": "pet",
  "name": "Netopier Ozvena",
  "price": 280,
  "week": 2,
  "art": [
   "🦇"
  ]
 },
 "ember": {
  "type": "dice",
  "name": "Dračia pahreba",
  "price": 50,
  "week": -1,
  "art": [
   "34",
   "354"
  ]
 },
 "ice": {
  "type": "dice",
  "name": "Ľadový dych",
  "price": 90,
  "week": -1,
  "art": [
   "185",
   "230"
  ]
 },
 "amethyst": {
  "type": "dice",
  "name": "Ametyst noci",
  "price": 150,
  "week": -1,
  "art": [
   "302",
   "253"
  ]
 },
 "powder": {
  "type": "effect",
  "name": "Dračí prach",
  "price": 12,
  "week": -1,
  "art": [
   "🔥",
   "Na minútu prefarbí plameň v tábore."
  ]
 },
 "toast": {
  "type": "effect",
  "name": "Sud medoviny",
  "price": 15,
  "week": -1,
  "art": [
   "🍻",
   "Na minútu zdvihne pri ohni poháre na zdravie partie."
  ]
 },
 "frog": {
  "type": "effect",
  "name": "Zvitok premeny",
  "price": 10,
  "week": -1,
  "art": [
   "🐸",
   "Na minútu premení tvoj portrét na žabu."
  ]
 },
 "fireworks": {
  "type": "effect",
  "name": "Vrecko ohňostrojov",
  "price": 20,
  "week": -1,
  "art": [
   "🎆",
   "Na minútu rozžiari oblohu nad táborom."
  ]
 },
 "birch": {
  "type": "frame",
  "name": "Brezová kôra",
  "price": 105,
  "week": 0,
  "art": [
   "#fff0ce",
   "#644935",
   "double"
  ]
 },
 "copper": {
  "type": "frame",
  "name": "Štiavnická meď",
  "price": 120,
  "week": 1,
  "art": [
   "#93e4bd",
   "#ba582d",
   "dashed"
  ]
 },
 "snow": {
  "type": "frame",
  "name": "Mrazivé iskry",
  "price": 215,
  "week": 2,
  "art": [
   "#effcff",
   "#39a6f2",
   "glow"
  ]
 },
 "mushroom": {
  "type": "epithet",
  "name": "Znalec podozrivých húb",
  "price": 85,
  "week": 0,
  "art": [
   "🍄"
  ]
 },
 "embers": {
  "type": "epithet",
  "name": "Krotiteľ pripálených špekáčikov",
  "price": 85,
  "week": 1,
  "art": [
   "♨"
  ]
 },
 "lost": {
  "type": "epithet",
  "name": "Navigátor bez mapy",
  "price": 85,
  "week": 2,
  "art": [
   "🧭"
  ]
 },
 "hedgehog": {
  "type": "pet",
  "name": "Ježko Pichliač",
  "price": 165,
  "week": 0,
  "art": [
   "🦔"
  ]
 },
 "badger": {
  "type": "pet",
  "name": "Jazvec Brloh",
  "price": 175,
  "week": 1,
  "art": [
   "🦡"
  ]
 },
 "otter": {
  "type": "pet",
  "name": "Vydra Čľupka",
  "price": 180,
  "week": 2,
  "art": [
   "🦦"
  ]
 },
 "moss": {
  "type": "dice",
  "name": "Machový achát",
  "price": 75,
  "week": -1,
  "art": [
   100,
   162
  ]
 },
 "ruby": {
  "type": "dice",
  "name": "Rubínové srdce",
  "price": 120,
  "week": -1,
  "art": [
   351,
   318
  ]
 },
 "honey": {
  "type": "dice",
  "name": "Banský jantár",
  "price": 135,
  "week": -1,
  "art": [
   51,
   26
  ]
 }
};
const market=(()=>{
 const types={all:'Všetky druhy',frame:'Rámiky',ink:'Farby mena',epithet:'Tituly',pet:'Spoločníci',dice:'Kocky',effect:'Kúzla na jedno použitie'};
 let demoWeek=0;
 const storeDay=()=>demo&&demoWeek?fireDay()+((1-fireDay()%7+7)%7)+(demoWeek-1)*7:fireDay();
 const turn=d=>Math.floor((d+3)/7)%3;
 const open=d=>[5,6,0].includes((d+4)%7);
 const offered=(g,d)=>g.week<0||g.week===turn(d);
 const own=(w,k)=>!!(w?.wardrobe?.includes(k)||w?.diceBag?.includes(k));
 const current=(p,w,type)=>type==='dice'?w?.dieSkin:p?.[type];
 const slot=(p,t)=>campGoods[p?.[t]]?.type===t?campGoods[p[t]]:null;
 let page='Sale',chosen='',saving=false,wallet,fest,active='',nextBurst=0;
 function date(d){return new Date(d*86400000).toLocaleDateString('sk-SK',{day:'numeric',month:'numeric',timeZone:'UTC'})}
 function next(g,d){
  while(!open(d)||!offered(g,d))d++;
  return date(d)
 }
 function frame(faceNode,g){
  if(g){
   const [light,dark,mode]=g.art;
   faceNode.classList.add('mkFrame','mk'+mode);
   faceNode.style.setProperty('--rim',light);faceNode.style.setProperty('--edge',dark)
  }
  return faceNode
 }
 function portrait(p){
  const frog=active==='frog'&&p.id===fest?.by;
  return frame(face(frog?'🐸':p.avatar),slot(p,'frame'))
 }
 function name(el,p){
  const ink=slot(p,'ink'),pet=slot(p,'pet');
  if(ink)el.style.color=ink.art[0];
  if(pet){const icon=E('span',' '+pet.art[0],'mkPet');icon.title=pet.name;el.append(icon)}
 }
 const title=p=>[p?.title,slot(p,'epithet')?.name].filter(Boolean).join(' · ');
 function sample(g){
  if(g.type==='frame')return frame(face(me.avatar),g);
  if(g.type==='dice'){
   const i=E('i','20');i.style.setProperty('--light','hsl('+g.art[0]+' 72% 55%)');i.style.setProperty('--dark','hsl('+g.art[1]+' 70% 20%)');return i
  }
  const glyph=E('span',g.type==='ink'?'Aa':g.art[0],'mkGlyph');
  if(g.type==='ink')glyph.style.color=g.art[0];return glyph
 }
 function preview(){
  const p={...me},g=campGoods[chosen];
  if(g&&!['dice','effect'].includes(g.type))p[g.type]=chosen;
  clear('mkAvatar',portrait(p));
  const n=$('mkName');n.textContent=p.name;n.style.color='';name(n,p);
  $('mkTitle').textContent=title(p)
 }
 function reset(){chosen='';$('rgReceipt').textContent=''}
 const gearSlots={frame:['Rámik','Bez rámika'],ink:['Farba mena','Pôvodná farba'],epithet:['Doplnkový titul','Bez doplnkového titulu'],pet:['Spoločník','Bez spoločníka'],dice:['Kocky','Táborové kocky']};
 function gear(){
  if(!me)return;
  const bag=Object.entries(campGoods).filter(([k])=>own(wallet,k));
  $('gearCount').textContent=wallet?String(bag.length):'…';
  if(!$('gear').open)return;
  const n=$('gearName');
  n.textContent=me.name+badge(me);n.style.color='';name(n,me);
  clear('gearFace',portrait(me));
  $('gearTitle').textContent=title(me);
  const dice=campGoods[wallet?.dieSkin]||{type:'dice',art:[173,200],name:'Táborové kocky'};
  clear('gearDie',sample(dice));$('gearDie').title=dice.name;
  $('gearHint').textContent=!wallet?'Načítavam mešec…':bag.length?'Vyber si jednu vec z každej skupiny. Zmena sa uloží hneď a je zadarmo.':'Zatiaľ máš základnú výbavu. Kúpené veci sa objavia tu aj u obchodníka.';
  for(const [type,[label,base]] of Object.entries(gearSlots)){
   const select=$('gear-'+type),items=bag.filter(([,g])=>g.type===type);
   const id=items.map(([k])=>k).join(',');
   if(select.dataset.items!==id){
    select.replaceChildren(new Option(base,''));
    for(const [k,g] of items)select.add(new Option(g.name,k));
    select.dataset.items=id
   }
   const key=current(me,wallet,type);
   select.value=own(wallet,key)?key:'';
   select.disabled=saving||!items.length;
  }
 }
 function initGear(){
  for(const [type,[label]] of Object.entries(gearSlots)){
   const field=E('label',label),select=E('select');
   select.id='gear-'+type;field.append(select);$('gearList').append(field);
   select.onchange=async()=>{
    const old=current(me,wallet,type),picked=select.value,k=picked||old;
    if(saving||!own(wallet,k)||campGoods[k]?.type!==type){gear();return}
    const status=$('gearStatus');
    saving=true;select.disabled=true;status.textContent='Ukladám…';
    try{
     await apply(k,campGoods[k],true,!picked);
     status.textContent=picked?'Používaš · '+campGoods[k].name:'Odložené · '+campGoods[k].name
    }catch(e){status.textContent=err(e)}
    finally{saving=false;show(wallet)}
   }
  }
  $('gear').ontoggle=gear;
  $('gearShop').onclick=()=>$('toShop').click();
  gear()
 }
 function show(w){
  wallet=w;gear();
  if(!$('shopBox').open||$('rgStore').hidden||!me)return;
  $('shopGold').textContent=(wallet?.gold??'–')+' ✦';
  preview();
  const day=storeDay(),weekend=open(day),filter=$('mkType').value||'all';
  const lines=['Z hmly nad tajchmi','Z dračej vyhne','Z hlbín Sitna'];
  $('rgVisit').textContent=page==='Bag'?'Vybav sa aj cez týždeň. V každej kategórii môžeš nosiť jednu vec.':page==='All'?'Celý sortiment · pri nedostupnom tovare je najbližší dátum predaja.':
    (weekend?'Otvorené do nedeľnej polnoci':'Predaj od '+next({week:-1},day))+' · '+lines[turn(day)];
  for(const id of ['Sale','Bag','All'])$('mk'+id).setAttribute('aria-pressed',page===id);
  const list=$('rgItems');list.replaceChildren();
  for(const type of Object.keys(types)){
   if(filter!=='all'&&filter!==type)continue;
   const group=Object.entries(campGoods).filter(([k,g])=>g.type===type&&(page==='All'||(page==='Bag'?own(w,k):offered(g,day))));
   if(!group.length)continue;
   list.append(E('h3',types[type]));
   for(const [k,g] of group.sort((a,b)=>a[1].price-b[1].price)){
    const row=E('div','','rgItem'),label=E('b',g.name),b=E('button'),have=own(w,k),on=current(me,w,type)===k;
    row.dataset.key=k;
    const available=weekend&&offered(g,day),effect=type==='effect',yes=chosen===k;
    let hint=effect?g.art[1]:g.week<0?'Každý víkend':lines[g.week];
    if(!have&&!available)hint+=' · od '+next(g,day);
    if(!have&&available&&w&&w.gold<g.price)hint+=' · chýba '+(g.price-w.gold)+' ✦';
    if(effect&&fest&&ms(fest.at)+60000>Date.now())hint+=' · kúzlo už pôsobí';
    label.append(E('small',have?(on?'Aktívne':'V mešci'):hint));
    b.textContent=have?(on?'Odložiť':'Použiť'):(yes?'Potvrdiť ':available?(effect?'Spustiť ':'Kúpiť '):'')+g.price+' ✦';
    b.disabled=saving||!w||(!have&&(!available||w.gold<g.price||(effect&&fest&&ms(fest.at)+60000>Date.now())));
    b.onclick=async()=>{
     if(saving)return;
     if(!have&&!yes){
      chosen=k;show(wallet);
      const target=list.querySelector('[data-key="'+k+'"]');
      target.querySelector('button').focus({preventScroll:true});return
     }
     saving=true;chosen='';show(wallet);
     try{
      await apply(k,g,have,on);
      $('rgReceipt').textContent=g.name+' · '+(effect?'kúzlo spustené':on?'odložené':have?'používaš':'kúpené a nasadené');
      if(effect){$('shopBox').close();jump('chat');document.querySelector('#app .painting').scrollIntoView({block:'center'})}
     }catch(e){$('rgReceipt').textContent=err(e)}
     finally{saving=false;show(wallet);if($('rgReceipt').textContent)$('rgReceipt').scrollIntoView({block:'nearest'})}
    };
    row.append(sample(g),label,b);
    if(yes){
     const cancel=E('button','Zrušiť');cancel.onclick=()=>{reset();show(wallet)};
     row.append(cancel)
    }
    list.append(row)
   }
  }
  if(!list.children.length)list.append(E('p',page==='Bag'?'V tejto časti mešca zatiaľ nič nemáš.':'Tento víkend tu nič nie je. Skús katalóg.'))
 }
 async function apply(k,g,have,on){
  const path='purses/'+uid(),profile='party/'+uid(),fx='fest/fire';
  async function run(read,write){
   const w=await read(path),effect=g.type==='effect',dice=g.type==='dice';
   if(!w||own(w,k)!==have)throw Error('Mešec sa zmenil. Skús to znova.');
   const patch={};
   if(!have){
    if(!open(storeDay())||!offered(g,storeDay())||w.gold<g.price)throw Error('Nákup už nie je dostupný.');
    patch.gold=w.gold-g.price;
    if(effect){
     const old=await read(fx);
     if(old&&ms(old.at)+60000>Date.now())throw Error('Počkaj, kým predošlé kúzlo doznie.');
     patch.festAt=stamp();write(fx,{by:uid(),kind:k,at:patch.festAt});
    }else{
     const bag=dice?'diceBag':'wardrobe';patch[bag]=[...(w[bag]||[]),k]
    }
   }
   if(dice)patch.dieSkin=on?'camp':k;
   else if(!effect)write(profile,{[g.type]:on?'':k});
   if(Object.keys(patch).length)write(path,patch)
  }
  if(demo){
   await run(p=>memory.get(p),(p,v)=>{
    if(p===path)window.demoWallet({...memory.get(p),...v});
    else if(p===fx){memory.set(p,v);fest=v;tick()}
    else {memory.set(p,{...memory.get(p),...v});notify()}
   })
  }else await F.runTransaction(db,tx=>run(async p=>(await tx.get(ref(p))).data(),(p,v)=>p===fx?tx.set(ref(p),v):tx.update(ref(p),v)))
 }
 function tick(){
  const kind=fest&&ms(fest.at)+60000>Date.now()?fest.kind:'';
  const ambient=$('ambientOn').checked;
  document.body.classList.toggle('mkPowder',ambient&&kind==='powder');
  if(active!==kind){
   const refresh=active==='frog'||kind==='frog';active=kind;
   $('mkCheers').hidden=!kind;
   if(kind)$('mkCheers').textContent=(who(fest.by)?.name||'Pútnik')+' · '+(kind==='toast'?'🍻 Na zdravie, družina!':campGoods[kind].art[0]+' '+campGoods[kind].name);
   if(refresh&&me){roster();profile();renderLog()}
   show(wallet)
  }
  if(kind==='fireworks'&&ambient&&!document.hidden&&!motion.matches&&Date.now()>nextBurst){
   nextBurst=Date.now()+14000;fireworks(true)
  }
 }
 function init(){
  initGear();
  const shop=$('shopBox');
  $('rgMerchant').onclick=$('toShop').onclick=()=>{
   reset();page='Sale';$('mkType').value='all';shop.showModal();show(wallet);shop.scrollTop=0
  };
  $('shopClose').onclick=()=>shop.close();
  if(demo){
   const b=$('testMarket');b.hidden=false;b.textContent='Ukážka · vyskúšať piatok';
   b.onclick=()=>{
    demoWeek=(demoWeek+1)%4;reset();
    b.textContent=demoWeek?'Skúšobný piatok '+date(storeDay())+' · '+(demoWeek===3?'späť na dnes':'ďalší týždeň'):'Ukážka · vyskúšať piatok';
    show(wallet)
   };
   const w=memory.get('purses/'+uid())||{count:0};
   window.demoWallet({...w,gold:(w.gold||0)+600})
  }
  const sign=E('div','','mkCheers');sign.id='mkCheers';sign.hidden=true;sign.setAttribute('role','status');
  document.querySelector('#app .painting .scene').append(sign);
  for(const [k,v] of Object.entries(types))$('mkType').add(new Option(v,k));
  $('mkType').onchange=()=>{reset();show(wallet)};
  for(const id of ['Sale','Bag','All'])$('mk'+id).onclick=()=>{page=id;reset();show(wallet)};
  if(!demo)F.onSnapshot(ref('fest/fire'),s=>{if(!s.metadata.hasPendingWrites){fest=s.data();tick()}},()=>{fest=null;tick()});
  setInterval(tick,1000)
 }
 return {face:portrait,name,title,init,show,reset,refresh:()=>show(wallet)}
})();
