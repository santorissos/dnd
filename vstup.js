const key=new URLSearchParams(location.hash.slice(1)).get('pozvanka');
const buttons=[...document.querySelectorAll('#choices button')];
const say=s=>$('status').textContent=s;
let busy=false;
async function invite(){
 if(location.hash==='#spravca'&&!demo){location.replace('./index.html#spravca');return}
 if(!demo){
  say('Kontrolujem pečať…');
  if(!/^[a-f0-9]{48}$/.test(key||'')){say('Na vstup potrebuješ osobný odkaz od Michala. Ak už patríš do družiny, prejdi do krčmy.');return}
  await connect();
  if(!user)user=(await A.signInAnonymously(auth)).user;
  if(await read('party/'+user.uid)){say('V tomto prehliadači už máš profil. Prejdi do krčmy.');return}
  const t=await read('tickets/'+key);
  if(!t||t.kind!==kind||t.state!=='open'||ms(t.until)<=Date.now()){say('Táto pozvánka už neplatí. Požiadaj Michala o novú.');return}
  if(kind==='host')document.querySelector('h1').textContent=t.name+', pridáš sa?';
  say('Pozvánka platí do '+new Date(ms(t.until)).toLocaleString('sk-SK'));
 }else{$('demo').hidden=false;say('Vyskúšaj si odpovede.')}
 $('hint').textContent='Prvé tri možnosti ťa pridajú do spoločného chatu. Posledná pozvanie odmietne. Odpoveď je jednorazová.';
 buttons.forEach((b,i)=>{
  b.disabled=false;
  b.onclick=async()=>{
   if(busy)return;
   if(!demo&&!confirm(i===3?'Naozaj odmietnuť pozvanie? Odkaz sa uzavrie.':'Prijať pozvanie a vstúpiť do krčmy na tomto zariadení?'))return;
   busy=true;buttons.forEach(x=>x.disabled=true);
   try{
    if(!demo)await redeem(key,i);
    buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    say((demo?'Nanečisto. ':'')+replies[i]);
    if(!demo){
     history.replaceState(null,'',location.pathname);
     $('hint').textContent=i===3?'Odpoveď sa uložila.':'Otváram krčmu…';
     if(i!==3)setTimeout(()=>location.replace('./index.html'),1400)
    }
   }catch(e){fail(e);say('Skús znova po obnovení stránky.')}
   finally{if(demo){buttons.forEach(x=>x.disabled=false);busy=false}}
   $('status').scrollIntoView({block:'nearest'})
  }
 })
}
invite().catch(e=>{say('Nepodarilo sa overiť pozvánku.');fail(e)})
