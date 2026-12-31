function offerGoogle(){
 const panel=document.createElement('dialog');
 panel.setAttribute('aria-labelledby','saveTitle');
 panel.style.cssText='background:linear-gradient(150deg,#18333a,#0c1722);border:1px solid #bd935d;border-radius:20px;color:#f5ead6;width:min(420px,92vw);padding:24px;box-shadow:0 12px 55px #000a';
 panel.innerHTML=`<style>dialog::backdrop{background:#020a10bf;backdrop-filter:blur(4px)}dialog button{width:100%;margin-top:10px;min-height:44px}dialog p{line-height:1.55}</style>
 <small>✦ POZVÁNKA PRIJATÁ</small>
 <h2 id="saveTitle" style="color:#ffdc91;margin:12px 0">Chceš sa vrátiť aj z iného zariadenia?</h2>
 <p>Prepoj si Google účet a nabudúce sa môžeš prihlásiť aj z iného mobilu alebo počítača.</p>
 <p>Bez prepojenia máš prístup len v tomto prehliadači, kým nevymažeš údaje stránky. Účet môžeš prepojiť aj neskôr v profile.</p>
 <div role="status" style="color:#ffdc91"></div>
 <button class="gold" id="saveGoogle">Prepojiť s Google účtom</button>
 <button id="skipGoogle">Pokračovať bez prepojenia</button>`;
 document.body.append(panel);
 const link=$('saveGoogle'),skip=$('skipGoogle'),note=panel.querySelector('[role=status]');
 if(demo)note.textContent='Ukážka · Google účet sa neprepojí.';
 panel.onclose=()=>{panel.remove();if(!demo)location.replace('./index.html')};
 skip.onclick=()=>panel.close();
 link.onclick=async()=>{
  if(demo){note.textContent='Nanečisto. Tu by sa otvoril výber Google účtu.';return}
  link.disabled=true;note.textContent='Vyber si Google účet…';
  try{await google(true,'./index.html')}
  catch(e){
   note.textContent=({'auth/popup-closed-by-user':'Výber účtu si zatvoril.','auth/popup-blocked':'Prehliadač zablokoval prihlasovacie okno. Povoľ vyskakovacie okná a skús to znova.','auth/credential-already-in-use':'Tento účet už má profil. Vyber iný Google účet.'})[e.code]||'Prepojenie sa nepodarilo.';
   note.textContent+=' Miesto pri ohni máš aj bez prepojenia.';link.disabled=false
  }
 };
 panel.showModal()
}
const key=new URLSearchParams(location.hash.slice(1)).get('pozvanka');
const buttons=[...document.querySelectorAll('#choices button')];
const say=s=>$('status').textContent=s;
let busy=false;
async function invite(){
 if(location.hash==='#spravca'&&!demo){location.replace('./index.html#spravca');return}
 if(!demo){
  say('Kontrolujem pečať…');
  if(!/^[a-f0-9]{48}$/.test(key||'')){say('Na vstup potrebuješ osobný odkaz od Michala. Ak už máš prístup, prejdi k ohňu.');return}
  await connect();
  if(!user)user=(await A.signInAnonymously(auth)).user;
  if(await read('party/'+user.uid)){say('V tomto prehliadači už máš profil. Prejdi k ohňu.');return}
  const t=await read('tickets/'+key);
  if(!t||t.kind!==kind||t.state!=='open'||ms(t.until)<=Date.now()){say('Táto pozvánka už neplatí. Požiadaj Michala o novú.');return}
  if(kind==='host')document.querySelector('h1').textContent=t.name+', pridáš sa?';
  say('Pozvánka platí do '+new Date(ms(t.until)).toLocaleString('sk-SK'));
 }else{$('demo').hidden=false;say('Vyskúšaj si odpovede.')}
 $('hint').textContent='Pridáš sa do chatu našej partie. Hra sa ešte nezačala a postavu zatiaľ nepotrebuješ. Pri ohni sa dohodneme, čo a ako budeme hrať.';
 buttons.forEach((b,i)=>{
  b.disabled=false;
  b.onclick=async()=>{
   if(busy)return;
   const choice=i===0?0:3;
   if(!demo&&!confirm(choice===3?'Naozaj odmietnuť pozvanie? Odkaz sa uzavrie.':'Vstúpiť do chatu na tomto zariadení? Pozvánka sa tým použije.'))return;
   busy=true;buttons.forEach(x=>x.disabled=true);
   try{
    if(!demo)await redeem(key,choice);
    buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    say((demo?'Nanečisto. ':'')+replies[i]);
    if(!demo){
     history.replaceState(null,'',location.pathname);
     $('hint').textContent=choice===3?'Odpoveď sa uložila.':'Prichádzame k ohňu…';
     if(choice!==3&&!user.isAnonymous)location.replace('./index.html')
    }
   if(choice===0&&(demo||user.isAnonymous))offerGoogle();
   }catch(e){fail(e);say('Skús znova po obnovení stránky.')}
   finally{if(demo){buttons.forEach(x=>x.disabled=false);busy=false}}
   $('status').scrollIntoView({block:'nearest'})
  }
 })
}
invite().catch(e=>{say('Nepodarilo sa overiť pozvánku.');fail(e)})
