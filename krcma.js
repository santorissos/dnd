'use strict';
const memory=new Map(), listeners=new Set();
let party=[],presence=[],messages=[],pins=[],tickets=[],polls=[],me,tab='',quote='',max=60,unsub=()=>{},timer;
let seen=0,notice='„Stolička je voľná. Čo si zahráme?“',lastTyping=0;
const E=(tag,text='',cls='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=text;return e};
const clear=(id,...nodes)=>$(id).replaceChildren(...nodes);
const time=x=>new Date(ms(x)).toLocaleString('sk-SK',{dateStyle:'short',timeStyle:'short'});
function toast(msg){$('toast').hidden=false;$('toast').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3400)}
function act(fn){return async e=>{e?.preventDefault();let b=e?.currentTarget;if(b?.tagName==='FORM')b=b.querySelector('button');if(b)b.disabled=true;
 try{$('error').hidden=true;await fn(e)}catch(x){fail(x)}finally{if(b)b.disabled=false}}}
function btn(label,fn,cls=''){let b=E('button',label,cls);b.type='button';b.onclick=act(fn);return b}
function face(v){let el=E('img','','face');if(Object.prototype.hasOwnProperty.call(names,v)){el.src=v+'.webp';el.alt=''}else el=E('span',v||'🐉','face');return el}
const who=id=>party.find(x=>x.id===id);
const nameOf=id=>who(id)?.name||'Bývalý člen';
const uid=()=>user.uid;
const paths=(p)=>[...memory.entries()].filter(([k])=>k.startsWith(p+'/')&&k.split('/').length===p.split('/').length+1).map(([k,v])=>({...v,id:k.split('/').pop()}));
function notify(){for(let fn of [...listeners])fn()}
async function put(p,d,merge=false){
 if(demo){memory.set(p,{...(merge?memory.get(p):{}),...d});notify();return}
 return F.setDoc(ref(p),d,{merge})
}
async function remove(p){if(demo){memory.delete(p);notify();return}return F.deleteDoc(ref(p))}
function watch(path,cb,mode=''){
 if(demo){
  const fn=()=>{let rows=paths(path);if(mode==='log'||mode==='polls')rows.sort((a,b)=>ms(b.at)-ms(a.at));
   if(mode==='pin')rows=rows.filter(x=>x.pin);cb(mode==='log'?rows.slice(0,max):rows)};
  listeners.add(fn);fn();return ()=>listeners.delete(fn)
 }
 let q=F.collection(db,path);
 if(path==='party')return F.onSnapshot(q,{includeMetadataChanges:true},s=>{if(!s.metadata.fromCache||s.docs.some(d=>d.id===uid()))cb(s.docs.map(unpack))},e=>{if(e.code==='permission-denied'){ $('app').hidden=true;$('gate').hidden=false;$('entry').textContent='Členstvo sa nepodarilo overiť. Obnov stránku alebo kontaktuj správcu.' }else fail(e)});
 if(mode==='log')q=F.query(q,F.orderBy('at','desc'),F.limit(max));
 if(mode==='pin')q=F.query(q,F.where('pin','==',true));
 if(mode==='polls')q=F.query(q,F.orderBy('at','desc'),F.limit(30));
 return F.onSnapshot(q,s=>cb(s.docs.map(unpack)),fail)
}
function preview(){
 admin=true;user={uid:'m',isAnonymous:false};$('preview').hidden=false;
 const now=Date.now();
 for(const [id,name,title,avatar] of [['m','Michal','Pán krčmy','host'],['a','Andrej','Strážca urazenej cti','andrej'],['t','Martin','Pán nekonečných povinností','martin']]){
  memory.set('party/'+id,{name,title,avatar,joined:now-86400000});if(id!=='t')memory.set('presence/'+id,{seen:now})
 }
 ;[['m','Tak čo, družina? Začneme v krčme alebo rovno v žalári?'],['a','Záleží, či tentoraz prídeš. Pokutový blok mám pri sebe.'],['t','Ja mám čas! Teda … dokedy sa hlasuje?'],['m','Prvá anketa už visí na nástenke. 🍻']].forEach(([by,body],i)=>memory.set('tavern/'+i,{by,name:memory.get('party/'+by).name,body,at:now-(5-i)*65000,reactions:i===1?{m:'😂'}:{},pin:false,reply:''}));
 memory.set('polls/p',{question:'Kde začneme dobrodružstvo?',at:now,active:true,extra:true});
 ;['V prístavnej krčme','V zatopenej bani','V mestskom žalári'].forEach((label,i)=>memory.set('polls/p/options/'+i,{label,at:now+i,by:'m'}));
 memory.set('polls/p/votes/a',{option:'2'});memory.set('polls/p/votes/t',{option:'0'});
 me={id:'m',...memory.get('party/m')}
}
function jump(target){
 if(target==='manage'&&!admin)target='chat';
 $('error').hidden=true;tab=target;document.querySelectorAll('.workspace section').forEach(el=>el.hidden=el.id!==tab);
 document.querySelectorAll('[data-tab]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.tab===tab)));
 if(tab==='chat'){bottom();markRead()}
 if(tab==='manage')renderTickets()
}
function person(m){
 const row=E('div','','person'),info=E('div'),dot=E('i'),p=presence.find(x=>x.id===m.id);
 const live=m.id===uid()||!!p&&Date.now()-ms(p.seen)<120000;
 dot.className=live?'live':'';dot.title=live?'Nedávno aktívny':'Bez nedávnej aktivity';dot.setAttribute('aria-label',dot.title);
 info.append(E('strong',m.name),E('em',m.title));row.append(face(m.avatar),info,dot);return row
}
function roster(){
 clear('members',...party.map(person));clear('team',...party.map(person));
 $('count').textContent=party.length+' / 5';
 clear('self',face(me.avatar),E('span',me.name));$('self').setAttribute('aria-label','Môj profil – '+me.name);
 clear('account',person(me));clear('mentions',...party.filter(x=>x.id!==uid()).map(p=>btn('@'+p.name,()=>{let m=$('msg');m.setRangeText('@'+p.name+' ',m.selectionStart,m.selectionEnd,'end');m.focus()})));
 const typing=presence.filter(p=>p.id!==uid()&&who(p.id)&&p.typing&&Date.now()-ms(p.seen)<7500).map(p=>nameOf(p.id));
 $('typing').textContent=typing.length?typing.join(', ')+(typing.length>1?' píšu…':' píše…'):'';
}
function profile(){
 clear('faces',...pictures.map(pic=>{let b=btn('',()=>put('party/'+uid(),{avatar:pic},true));b.append(face(pic));b.setAttribute('aria-label',names[pic]||pic);b.setAttribute('aria-pressed',String(me.avatar===pic));return b}));
 $('identity').textContent=demo?'Skúšobný profil.':user.isAnonymous?'Prístup je uložený len v tomto prehliadači. Pred zmenou zariadenia si prepoj Google účet.':'Prihlásenie cez Google · '+user.email;
 $('link').hidden=demo||!user.isAnonymous;$('out').hidden=demo||user.isAnonymous;
 $('link').onclick=act(()=>google(true));$('out').onclick=act(async()=>{await A.signOut(auth);location.replace('./index.html');location.reload()})
}
function bottom(){const l=$('log');l.scrollTop=l.scrollHeight;$('down').hidden=true}
function near(){const l=$('log');return l.scrollHeight-l.scrollTop-l.clientHeight<75}
function markRead(){
 if(tab==='chat'&&!document.hidden&&near()){
  seen=Math.max(seen,...messages.map(m=>ms(m.at)));
  if(!demo)try{localStorage.setItem('drak-'+uid(),String(seen))}catch{}
 }
 const n=messages.filter(m=>m.by!==uid()&&ms(m.at)>seen).length;
 $('unread').textContent=n?String(n):'';document.title=(n?'('+n+') ':'')+'Krčma U Zdutého draka'
}
function react(m,symbol){
 const updated=d=>({...d.reactions,[uid()]:d.reactions[uid()]===symbol?'':symbol});
 const path='tavern/'+m.id;
 if(demo)return put(path,{reactions:updated(m)},true);
 return F.runTransaction(db,async tx=>{const r=ref(path),d=(await tx.get(r)).data();if(d)tx.update(r,{reactions:updated(d)})})
}
function renderLog(){
 const log=$('log'),old=log.scrollTop,atEnd=near();
 const first=messages.length===max?ms(messages[0].at):0;
 const arrivals=party.filter(p=>ms(p.joined)>=first).map(p=>({arrival:p,at:p.joined}));
 const list=[...messages,...arrivals].sort((a,b)=>ms(a.at)-ms(b.at)).map(m=>{
  if(m.arrival){
   const p=m.arrival;
   const line={Martin:'Martin si našiel čas. Hostinský zapisuje dátum do kroniky.',Andrej:'Andrej dorazil. Mestská hliadka preberá dohľad nad poriadkom.',Michal:'Michal odomkol krčmu. Prvá stolička je obsadená.'}[p.name]||p.name+' · nové miesto pri stole.';
   return E('p','✦  '+line+'  ·  '+time(m.at),'arrival')
  }
  const item=E('div','','message'+(m.by===uid()?' mine':'')),box=E('div'),body=E('div','','body');
  box.append(E('strong',m.name),E('time',time(m.at)));
  if(m.reply){let orig=messages.find(x=>x.id===m.reply);box.append(E('blockquote',orig?orig.name+' · '+orig.body.slice(0,125):'Pôvodná správa nie je načítaná.'))}
  const tag='@'+me.name;
  m.body.split(tag).forEach((part,i)=>{if(i)body.append(E('mark',tag));body.append(part)});
  const actions=E('div','','actions');
  for(const s of ['🍻','😂','❤️','👍','🐉']){
   const count=Object.values(m.reactions).filter(x=>x===s).length;
   
   const b=btn(s+(count?' '+count:''),()=>react(m,s));b.setAttribute('aria-pressed',String(m.reactions[uid()]===s));actions.append(b)
  }
  actions.append(btn('Odpovedať',()=>{quote=m.id;clear('quote',E('span',m.name+' · '+m.body.slice(0,90)),btn('✕',cancelQuote,'plain'));$('quote').hidden=false;$('msg').focus()}));
  if(admin)actions.append(btn(m.pin?'Odopnúť':'Pripnúť',()=>put('tavern/'+m.id,{pin:!m.pin},true)));
  if(admin||m.by===uid())actions.append(btn('Zmazať',()=>{if(confirm('Zmazať správu?'))return remove('tavern/'+m.id)}));
  box.append(body,actions);item.append(face(who(m.by)?.avatar),box);return item
 });
 if(!messages.length)list.push(E('p','Hostinský už leští poháre. Kto prelomí ticho?'));
 clear('log',...list);log.scrollTop=old;
 if(atEnd&&tab==='chat')bottom();markRead()
}
function loadLog(){
 unsub();let first=true;
 unsub=watch('tavern',rows=>{
  let l=$('log'),height=l.scrollHeight,top=l.scrollTop,wasNear=near(),last=messages.at(-1)?.id;
  messages=rows.reverse();$('older').hidden=rows.length<max;renderLog();
  if(first&&max>60)l.scrollTop=top+l.scrollHeight-height;
  else if(first||wasNear)bottom();
  else if(last!==messages.at(-1)?.id)$('down').hidden=false;
  first=false;markRead()
 },'log')
}
function cancelQuote(){quote='';$('quote').hidden=true}
function pulse(typing=false){
 if(!demo&&!document.hidden)return put('presence/'+uid(),{seen:stamp(),typing}).catch(fail)
}
function initChat(){
 $('log').onscroll=()=>{if(near()){$('down').hidden=true;markRead()}};
 $('down').onclick=()=>{bottom();markRead()};
 $('older').onclick=()=>{max+=60;loadLog()};
 $('msg').oninput=()=>{if(Date.now()-lastTyping>4200){lastTyping=Date.now();pulse(true)}};
 $('msg').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(pointer:fine)').matches){e.preventDefault();if(!$('send').querySelector('button.gold').disabled)$('send').requestSubmit()}};
 $('send').onsubmit=act(async()=>{
  const m=$('msg'),body=m.value.trim();if(!body)return;
  const b=$('send').querySelector('button.gold');if(m.readOnly)return;
  b.disabled=m.readOnly=true;
  try{await put('tavern/'+token(),{by:uid(),body,name:me.name,reply:quote,reactions:{},pin:false,at:stamp()});m.value='';cancelQuote();bottom();pulse()}
  finally{b.disabled=m.readOnly=false;m.focus()}
 });
 watch('tavern',rows=>{pins=rows;clear('pins',...pins.map(m=>E('div','⚑ '+m.name+' · '+m.body)))},'pin');
 loadLog()
}
const pollState=new Map();
function drawPoll(state){
 const {p,options,votes,area,form,head,close}=state,base='polls/'+p.id;
 head.textContent=p.question+(p.active?'':' · uzavretá');
 close.hidden=!admin||!p.active;
 form.hidden=!p.active||!p.extra||options.some(o=>o.id===uid());
 const items=options.sort((a,b)=>ms(a.at)-ms(b.at)).map(o=>{
  const group=votes.filter(v=>v.option===o.id&&(!p.active||who(v.id)));
  const b=btn(o.label+'  ·  '+group.length,()=>put(base+'/votes/'+uid(),{option:o.id}),'option');
  b.disabled=!p.active;b.setAttribute('aria-pressed',String(group.some(v=>v.id===uid())));
  const by=o.id===o.by?'Návrh od '+nameOf(o.by)+' · ':'';
  b.append(E('span',by+(group.map(v=>nameOf(v.id)).join(', ')||'Bez hlasu')));return b
 });
 area.replaceChildren(...items)
}
function mountPoll(p){
 const box=E('div','','box'),head=E('h3'),area=E('div'),form=E('form'),input=E('input'),base='polls/'+p.id;
 const close=btn('Ukončiť hlasovanie',()=>{if(confirm('Uzavrieť anketu?'))return put(base,{active:false},true)});
 const state={p,box,head,area,form,close,options:[],votes:[],off:[]};pollState.set(p.id,state);
 input.placeholder='Tvoj vlastný návrh';input.maxLength=100;input.required=true;
 form.append(input,E('button','Pridať návrh'));
 form.onsubmit=act(async()=>{if(input.value.trim()){await put(base+'/options/'+uid(),{by:uid(),label:input.value.trim(),at:stamp()});input.value=''}});
 box.append(head,E('p',time(p.at),'muted'),area,form,close);
 for(const key of ['options','votes'])state.off.push(watch(base+'/'+key,rows=>{state[key]=rows;drawPoll(state)}));
 return state
}
function initPolls(){
 $('newpoll').hidden=!admin;
 $('newpoll').onsubmit=act(async()=>{
  let question=$('question').value.trim(),options=[...new Set($('options').value.split('\n').map(s=>s.trim()).filter(Boolean))];
  if(!question||options.length<2||options.length>12||options.some(v=>v.length>100))throw Error('Zadaj otázku a 2 až 12 rôznych možností, každú do 100 znakov.');
  const path='polls/'+token(),data={question,at:stamp(),extra:$('extra').checked,active:true};
  if(demo){memory.set(path,data);options.forEach((label,i)=>memory.set(path+'/options/'+i,{label,at:Date.now()+i,by:uid()}));notify()}
  else{
   const batch=F.writeBatch(db);options.forEach((label,i)=>batch.set(ref(path+'/options/'+String(i).padStart(2,'0')),{label,by:uid(),at:stamp()}));
   batch.set(ref(path),data);await batch.commit()
  }
  $('newpoll').reset();toast('Anketa visí na nástenke.')
 });
 watch('polls',rows=>{
  polls=rows;
  for(const [id,s] of pollState)if(!rows.some(p=>p.id===id)){s.off.forEach(fn=>fn());pollState.delete(id);s.box.remove()}
  if(!rows.length){clear('polls',E('p','Zatiaľ tu nevisí žiadna anketa.'));return}
  if(!pollState.size)clear('polls');
  rows.forEach((p,i)=>{const s=pollState.get(p.id)||mountPoll(p);s.p=p;drawPoll(s);const place=$('polls').children[i];if(place!==s.box)$('polls').insertBefore(s.box,place||null)})
 },'polls')
}
function renderTickets(){
 const cards=tickets.slice().sort((a,b)=>ms(b.created)-ms(a.created)).map(t=>{
  const card=E('div','','box'),active=t.state==='open'&&ms(t.until)>Date.now();
  card.append(E('h3',t.name),E('p',t.title));
  if(active){
   card.append(E('p','Platí do '+time(t.until)));
   if(!demo){
    let input=E('input');input.readOnly=true;input.value=makeLink(t);input.onclick=()=>input.select();
    card.append(input,btn('Kopírovať odkaz',async()=>{try{await navigator.clipboard.writeText(input.value);toast('Odkaz skopírovaný.')}catch{input.select();toast('Skopíruj označený odkaz.')}},'gold'))
   }else card.append(E('p','Ukážka • Živý odkaz vznikne až po prihlásení správcu.'));
   card.append(btn('Zrušiť pozvánku',()=>{if(confirm('Zneplatniť odkaz?'))return put('tickets/'+t.id,{state:'cancelled'},true)}))
  }else card.append(E('p',t.state==='open'?'Vypršala':t.state==='cancelled'?'Zrušená':(answers[t.kind]?.[t.choice]||'Odpoveď')+' · '+roles[t.choice]+' · '+time(t.at)));
  return card
 });clear('tickets',...cards)
}
function managePeople(){
 clear('accounts',...party.map(m=>{
  const box=E('div','','box');box.append(person(m));
  box.append(btn('Upraviť titul',async()=>{const title=prompt('Nový titul',m.title)?.trim();if(title)await put('party/'+m.id,{title:title.slice(0,60)},true)}));
  if(m.id!==uid()){
   const revoke=async recover=>{
    if(!confirm((recover?'Zrušiť starý prístup a vydať novú pozvánku pre ':'Odobrať prístup pre ')+m.name+'? Správy zostanú, v otvorených anketách sa staré hlasy prestanú rátať.'))return;
    const kind=['martin','andrej'].find(k=>names[k]===m.name)||'host';
    const data={name:m.name,title:m.title,avatar:m.avatar,kind,until:demo?Date.now()+172800000:F.Timestamp.fromMillis(Date.now()+172800000),state:'open',created:stamp()};
    if(demo){memory.delete('party/'+m.id);memory.delete('presence/'+m.id);if(recover)memory.set('tickets/'+token(),data);notify()}
    else{const batch=F.writeBatch(db);batch.delete(ref('party/'+m.id));batch.delete(ref('presence/'+m.id));if(recover)batch.set(ref('tickets/'+token()),data);await batch.commit()}
    toast(recover?'Nový odkaz nájdeš medzi pozvánkami.':'Prístup odobratý.')
   };
   box.append(btn('Obnoviť prístup',()=>revoke(true)),btn('Odobrať',()=>revoke(false)))
  }return box
 }))
}
function initAdmin(){
 $('boss').hidden=false;
 $('kind').onchange=()=>{
  const k=$('kind').value;$('person').readOnly=k!=='host';$('person').value=k==='host'?'':names[k];
  $('title').value={martin:'Pán nekonečných povinností',andrej:'Strážca urazenej cti',host:'Dobrodruh'}[k]
 };$('kind').onchange();
 $('ticket').onsubmit=act(async()=>{
  const name=$('person').value.trim(),title=$('title').value.trim(),kind=$('kind').value;
  const pending=tickets.filter(t=>t.state==='open'&&ms(t.until)>Date.now());
  if(!name||!title)throw Error('Vyplň meno aj titul.');
  if([...party,...pending].some(p=>p.name.toLowerCase()===name.toLowerCase()))throw Error('Toto meno už má člen alebo čakajúca pozvánka. Použi existujúci odkaz alebo obnov prístup.');
  if(party.length+pending.length>=5)throw Error('Päť miest je obsadených alebo rezervovaných. Zruš nepotrebnú pozvánku.');
  const expires=Date.now()+Number($('duration').value)*3600000;
  await put('tickets/'+token(),{kind,name,title,avatar:kind==='host'?'🐺':kind,state:'open',created:stamp(),until:demo?expires:F.Timestamp.fromMillis(expires)});
  toast('Pozvánka pripravená pod formulárom.')
 });
 watch('tickets',rows=>{tickets=rows;renderTickets()});
 $('announce').onsubmit=act(async()=>{if($('news').value.trim())await put('board/main',{text:$('news').value.trim()});toast('Odkaz uložený.')});
 if(!demo)for(const k of ['martin','andrej']){
  const p=E('p',names[k]+' · načítavam…');$('legacy').append(p);
  $('legacy').append(btn('Uzavrieť staré kolo · '+names[k],async()=>{
   const path='rounds/'+k+'-pozvanka',d=await read(path);
   if(!d||ms(d.koniec)<Date.now())return toast('Kolo už je uzavreté alebo nebolo spustené.');
   if(confirm('Ukončiť pôvodné hlasovanie? Podľa pôvodných pravidiel sa jeho hlasy sprístupnia verejne.')){
    await put(path,{koniec:stamp()},true);toast('Pôvodné kolo uzavreté.')
   }
  }));
  read('rounds/'+k+'-pozvanka/hlasy/'+k).then(d=>p.textContent=names[k]+' · '+(d?.o?.zaujem?.[0]||'Bez odpovede')).catch(()=>p.textContent='Pôvodný hlas sa nedá načítať.')
 }
}
function enter(){
 $('gate').hidden=true;$('app').hidden=false;
 document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>jump(b.dataset.tab));
 $('self').onclick=()=>jump('profile');$('toPoll').onclick=()=>jump('poll');
 if(!demo)try{seen=Number(localStorage.getItem('drak-'+uid()))||0}catch{}
 // Leave the room when this browser changes Firebase accounts in another tab.
 if(!demo)A.onAuthStateChanged(auth,next=>{if(next?.uid!==uid()){ $('app').hidden=true;location.reload() }})
 if(admin)initAdmin();
 jump(admin&&location.hash==='#spravca'?'manage':'chat');
 watch('party',rows=>{
  party=rows.sort((a,b)=>ms(a.joined)-ms(b.joined));
  const self=who(uid());if(!self){if(!demo){$('app').hidden=true;location.replace('./index.html#vstup');location.reload()}return}
  me=self;roster();profile();renderLog();if(admin)managePeople();pollState.forEach(drawPoll)
 });
 watch('board',rows=>{notice=rows.find(x=>x.id==='main')?.text||notice;$('notice').textContent=notice;if(document.activeElement!==$('news'))$('news').value=notice});
 watch('presence',rows=>{presence=rows;roster()});pulse();setInterval(()=>pulse(),90000);setInterval(roster,5000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){pulse();markRead()}});
 initChat();initPolls();
}
async function boot(){
 window.onhashchange=()=>location.reload();
 if(demo){preview();enter();return}
 await connect();
 $('login').disabled=false;$('login').onclick=act(()=>google());
 if(user){
  me=await read('party/'+uid());
  if(!me&&admin){
   await put('party/'+uid(),{name:'Michal',avatar:'host',title:'Pán krčmy',joined:stamp()});
   me=await read('party/'+uid())
  }
  if(me){enter();return}
  if(!user.isAnonymous){$('switch').hidden=false;$('switch').onclick=act(async()=>{await A.signOut(auth);location.reload()})}
 }
 $('entry').textContent=user&&!user.isAnonymous?'Tento účet zatiaľ nie je členom. Otvor svoju osobnú pozvánku alebo vyber iný účet.':'Vstup pre družinu. Prvýkrát otvor osobný odkaz od Michala. Správca a členovia s prepojeným účtom môžu vstúpiť cez Google.'
}
boot().catch(e=>{fail(e);$('entry').textContent='Krčmu sa nepodarilo otvoriť. Skontroluj pripojenie a pravidlá Firebase.'})
