'use strict';
const memory=new Map(), listeners=new Set();
let party=[],presence=[],messages=[],pins=[],tickets=[],me,tab='',quote='',max=60,unsub=()=>{},timer;
let seen=0,notice='„Prisadni si. Čo by ťa bavilo a ako by sme to mohli hrať?“',lastTyping=0;
const E=(tag,text='',cls='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=text;return e};
const clear=(id,...nodes)=>$(id).replaceChildren(...nodes);
const time=x=>new Date(ms(x)).toLocaleString('sk-SK',{dateStyle:'short',timeStyle:'short'});
function toast(msg){$('toast').hidden=false;$('toast').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,3400)}
function act(fn){return async e=>{e?.preventDefault();let b=e?.currentTarget;if(b?.tagName==='FORM')b=b.querySelector('button');if(b)b.disabled=true;
 try{$('error').hidden=true;await fn(e)}catch(x){fail(x)}finally{if(b)b.disabled=false}}}
function btn(label,fn,cls=''){let b=E('button',label,cls);b.type='button';b.onclick=act(fn);return b}
const portraits={"elfka":"Elfka","trpaslik":"Trpaslík","vlk":"Vlk","carodejka":"Čarodejka","drak":"Drak","bard":"Bard","liska":"Líška","mag":"Mág","rytierka":"Rytierka"};
const symbols=["🍻","😂","❤️","👍","🐉","🔥","😍","🤣","😅","😭","😮","😎","🤔","🙈","😈","😇","🥳","🙃","🫡","👀","👏","🙏","👎","💪","🎲","⚔️","🛡️","🏹","🧙","💀","🐺","🦉","✨","🏆","🍗","💤"];
const newFaces=['Trpasličí krčmár','Elfský hraničiar','Temná čarodejnica','Ryšavá bojovníčka','Goblin alchymista','Nekromant','Paladin','Mačací zlodej','Starý knihovník','Mímik','Pirátska kapitánka','Jašterí šaman','Sova učenka','Orčí kováč','Mesačná kňažka','Polovičník hudobník'];
const faceKeys=newFaces.map((_,i)=>'tvar'+i);
const gallery=[...faceKeys,...Object.keys(portraits),...pictures.slice(3)];
const medalList=honours(null);
function badge(p){
 const i=p?.badge;
 if(!Number.isInteger(i)||!p.record?.won?.[i])return '';
 return ' '+medalList[i][3]
}
function named(p,name){
 const label=E('strong',name);market.name(label,p);
 if(badge(p)){
  const mark=E('span',badge(p),'badgeMark');
  mark.title=medalList[p.badge][0];mark.setAttribute('aria-label',mark.title);
  label.append(mark)
 }
 return label
}
let privateRecord;
function updateCard(s){
 const record={gold:s?.gold||0,count:s?.count||0,post:counts(s).post||0,won:honours(s).map(x=>!!x[2])};
 privateRecord=record;checkMedals();
 badgeMenu();
 if(!record.count&&!record.gold&&!me.record)return;
 const old=me.record;
 if(old&&old.count===record.count&&old.gold===record.gold&&old.post===record.post&&String(old.won)===String(record.won))return;
 // Only a summary leaves the owner's purse. Membership is checked by Firestore.
 put('party/'+uid(),{record},true).catch(()=>toast('Kartu sa nepodarilo aktualizovať. Mešec ostáva uložený.'))
}
function badgeMenu(){
 const select=$('badgeChoice'),record=privateRecord||me?.record;
 if(!record)return;
 select.replaceChildren(new Option('Bez odznaku',''));
 medalList.forEach(([title,,,sign],i)=>{if(record.won[i])select.add(new Option(sign+' '+title,String(i)))});
 select.value=Number.isInteger(me.badge)&&record.won[me.badge]?String(me.badge):'';
 select.disabled=select.options.length===1;
 $('badgeHint').textContent=select.disabled?'Po prvom úspechu si môžeš vybrať jeho znak.':'Odznak uvidia kamaráti v chate a pri tvojej podobizni.';
 select.onchange=async()=>{
  const value=select.value;
  select.disabled=true;
  try{await put('party/'+uid(),{badge:value===''?-1:Number(value)},true)}
  catch(e){fail(e)}
  finally{badgeMenu()}
 }
}
function drawCard(p){
 clear('portraitArt',market.face(p));
 $('portraitName').textContent=p.name+badge(p);
 $('portraitTitle').textContent=market.title(p);
 const r=(p.id===uid()?privateRecord:null)||p.record;
 if(!r){clear('cardStats',E('p','Lovec zatiaľ nemá záznam v kronike.'));return}
 const stats=E('div','','huntStats');
 for(const [qty,title] of [[r.gold,'Zlatky'],[r.count,'Úlovky']]){
  const cell=E('div');cell.append(E('strong',String(qty)),title);stats.append(cell)
 }
 const badges=E('div','','wonList');
 medalList.forEach(([title,,,sign],i)=>{
  if(r.won[i])badges.append(E('span',sign+' '+title,p.badge===i?'worn':''))
 });
 clear('cardStats',stats);
 if(r.post)$('cardStats').append(E('p','Martinov posol · '+r.post+'×'));
 if(badges.childElementCount)$('cardStats').append(badges)
}
function face(v){
 const i=faceKeys.indexOf(v);
 if(i>=0){
  const pic=E('span','','face tile');
  pic.style.backgroundPosition=(i%4*100/3)+'% '+(Math.floor(i/4)*100/3)+'%';
  pic.setAttribute('aria-hidden','true');return pic
 }
 let el=E('img','','face');if(Object.prototype.hasOwnProperty.call(portraits,v)){el.src='portret-'+v+'.webp';el.alt=''}else if(Object.prototype.hasOwnProperty.call(names,v)){el.src=v+'.webp?v=4';el.alt=''}else el=E('span',v||'🐉','face');return el}
const who=id=>party.find(x=>x.id===id);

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
  const fn=()=>{let rows=paths(path);if(mode==='log')rows.sort((a,b)=>ms(b.at)-ms(a.at));
   if(mode==='pin')rows=rows.filter(x=>x.pin);cb(mode==='log'?rows.slice(0,max):rows)};
  listeners.add(fn);fn();return ()=>listeners.delete(fn)
 }
 let q=F.collection(db,path);
 if(path==='party')return F.onSnapshot(q,{includeMetadataChanges:true},s=>{if(!s.metadata.fromCache||s.docs.some(d=>d.id===uid()))cb(s.docs.map(unpack))},e=>{if(e.code==='permission-denied'){ $('app').hidden=true;$('gate').hidden=false;$('entry').textContent='Členstvo sa nepodarilo overiť. Obnov stránku alebo kontaktuj správcu.' }else fail(e)});
 if(mode==='log')q=F.query(q,F.orderBy('at','desc'),F.limit(max));
 if(mode==='pin')q=F.query(q,F.where('pin','==',true));
 return F.onSnapshot(q,s=>cb(s.docs.map(unpack)),fail)
}
function preview(){
 admin=true;user={uid:'m',isAnonymous:false};$('preview').hidden=false;
 const now=Date.now();
 for(const [id,name,title,avatar] of [['m','Michal','Strážca ohňa','host'],['a','Andrej','Strážca urazenej cti','andrej'],['t','Martin','Pán nekonečných povinností','martin']]){
  memory.set('party/'+id,{name,title,avatar,joined:now-86400000});if(id!=='t')memory.set('presence/'+id,{seen:now})
 }
 ;[['m','Čo by vás bavilo? Chcete niečo písať spolu, vyraziť na výpravu alebo skúsiť niečo úplne iné?'],['a','Ja si svoje hlášky napíšem sám. Michal, ty hlavne príď. 😂'],['t','Dajte mi chvíľu, dočítam si správy.'],['m','Tak to stihnem ešte narúbať drevo. Keď sa dohodneme, pripnem sem zhrnutie.']].forEach(([by,body],i)=>memory.set('tavern/'+i,{by,name:memory.get('party/'+by).name,body,at:now-(5-i)*65000,reactions:i===1?{m:'😂'}:{},pin:false,reply:''}));
 memory.set('ideas/one',{category:'game',by:'a',name:'Andrej',at:now-7200000,status:'new',votes:{t:true},body:'Čo keby sme si na začiatku každého stretnutia krátko pripomenuli, kde sme minule skončili?'});
 memory.set('ideas/two',{category:'web',by:'t',name:'Martin',at:now-86400000,status:'planned',votes:{a:true,m:true},body:'Hodila by sa anketa na výber termínu. Tentoraz aj zahlasujem.'});
 me={id:'m',...memory.get('party/m')}
}
let welcomeHidden=false;
function jump(target){
 if(target==='manage'&&!admin)target='chat';
 $('error').hidden=true;tab=target;document.querySelectorAll('.workspace section').forEach(el=>el.hidden=el.id!==tab);
 document.querySelectorAll('[data-tab]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.tab===tab)));
 $('welcome').hidden=tab!=='chat'||welcomeHidden;
 if(tab==='chat'){bottom();markRead()}
 window.paintPlanner?.();
 if(tab==='ideas'){openIdeas();renderIdeas()}
 checkMedals();switchGuard(tab==='manage')
}
function person(m){
 const row=E('div','','person'),info=E('div'),dot=E('i'),p=presence.find(x=>x.id===m.id);
 const live=m.id===uid()||!!p&&Date.now()-ms(p.seen)<120000;
 dot.className=live?'live':'';dot.title=live?'Nedávno aktívny':'Bez nedávnej aktivity';dot.setAttribute('aria-label',dot.title);
 info.append(named(m,m.name),E('em',market.title(m)));row.append(portraitButton(m),info,dot);return row
}
function portraitButton(p){
 if(!p)return face();
 const b=btn('',()=>{
  drawCard(p);$('portrait').dataset.player=p.id;
  $('portrait').showModal()
 },'portraitButton');
 b.append(market.face(p));b.setAttribute('aria-label','Karta hráča – '+p.name);return b
}
function roster(){
 updateCups(party.filter(m=>m.id===uid()||presence.some(p=>p.id===m.id&&Date.now()-ms(p.seen)<120000)));
 clear('members',...party.map(person));clear('team',...party.map(person));
 $('count').textContent=party.length+' / 5';
 clear('self',market.face(me),E('span',me.name));$('self').setAttribute('aria-label','Profil hráča – '+me.name);
 clear('account',person(me));clear('mentions',...party.filter(x=>x.id!==uid()).map(p=>btn('@'+p.name,()=>{let m=$('msg');m.setRangeText('@'+p.name+' ',m.selectionStart,m.selectionEnd,'end');m.focus()})));
 const typing=presence.filter(p=>p.id!==uid()&&who(p.id)&&p.typing&&Date.now()-ms(p.seen)<7500).map(p=>nameOf(p.id));
 $('typing').textContent=typing.length?typing.join(', ')+(typing.length>1?' píšu…':' píše…'):'';
}
function profile(){
 badgeMenu();
 if($('portrait').open){
  const p=who($('portrait').dataset.player);if(p)drawCard(p);else $('portrait').close()
 }
 clear('faces',...gallery.map(pic=>{let b=btn('',()=>put('party/'+uid(),{avatar:pic},true));b.append(face(pic));b.setAttribute('aria-label',newFaces[faceKeys.indexOf(pic)]||portraits[pic]||names[pic]||pic);b.setAttribute('aria-pressed',String(me.avatar===pic));return b}));
 $('installWarning').hidden=demo||!user.isAnonymous;
 $('identity').textContent=demo?'Skúšobný profil.':user.isAnonymous?'Prístup je uložený len v tomto prehliadači. Pred zmenou zariadenia si prepoj Google účet.':'Prihlásenie cez Google · '+user.email;
 $('link').hidden=demo||!user.isAnonymous;$('out').hidden=demo||user.isAnonymous;
 $('link').onclick=act(()=>google(true));$('out').onclick=act(async()=>{await window.campPush?.disable().catch(()=>{});await A.signOut(auth);location.replace('./index.html');location.reload()})
}
function bottom(){const l=$('log');l.scrollTop=l.scrollHeight;$('down').hidden=true}
function near(){const l=$('log');return l.scrollHeight-l.scrollTop-l.clientHeight<75}
function markRead(){
 if(tab==='chat'&&!document.hidden&&near()){
  seen=Math.max(seen,...messages.map(m=>ms(m.at)));
  if(!demo)try{localStorage.setItem('drak-'+uid(),String(seen))}catch{}
 }
 const n=messages.filter(m=>m.by!==uid()&&ms(m.at)>seen).length;
 $('unread').textContent=n?String(n):'';document.title=(n?'('+n+') ':'')+'Dračí Sabotéri'
}
function react(m,symbol){
 const updated=d=>({...d.reactions,[uid()]:d.reactions[uid()]===symbol?'':symbol});
 const path='tavern/'+m.id;
 if(demo)return put(path,{reactions:updated(m)},true);
 return F.runTransaction(db,async tx=>{const r=ref(path),d=(await tx.get(r)).data();if(d)tx.update(r,{reactions:updated(d)})})
}
function chooseEmoji(onPick,anchor){
 const dialog=$('emojiPicker');
 $('emojiTitle').textContent=onPick?'Reakcia na správu':'Vlož smajlíka';
 clear('emojiList',...symbols.map(symbol=>btn(symbol,()=>{
  dialog.close();
  if(onPick)return onPick(symbol);
  const input=$('msg');
  input.focus();
  if(input.value.length-input.selectionEnd+input.selectionStart+symbol.length>input.maxLength)return toast('Správa je už príliš dlhá.');
  input.setRangeText(symbol,input.selectionStart,input.selectionEnd,'end');
  input.dispatchEvent(new Event('input',{bubbles:true}))
 })));
 const a=(anchor||$('emojiOpen')).getBoundingClientRect();
 dialog.showModal();
 const w=dialog.offsetWidth,h=dialog.offsetHeight;
 dialog.style.left=Math.max(6,Math.min(innerWidth-w-6,a.left+a.width/2-w/2))+'px';
 dialog.style.top=Math.max(6,Math.min(innerHeight-h-6,a.top>h+8?a.top-h-6:a.bottom+6))+'px';
 dialog.onclick=e=>{if(e.target===dialog&&e.clientX!==0){
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 }}
}
const dayFormat=new Intl.DateTimeFormat('sk-SK',{dateStyle:'long'});
const hourFormat=new Intl.DateTimeFormat('sk-SK',{timeStyle:'short'});
function labelDays(){
 const today=new Date(),yesterday=new Date();
 yesterday.setDate(today.getDate()-1);
 for(const line of $('log').querySelectorAll('.dayBreak')){
  const date=new Date(Number(line.dataset.at)),day=date.toDateString();
  line.textContent=day===today.toDateString()?'Dnes':day===yesterday.toDateString()?'Včera':dayFormat.format(date)
 }
}
const arrivalLines=new Map();
function renderLog(){
 const log=$('log'),old=log.scrollTop,atEnd=near();
 const first=messages.length===max?ms(messages[0].at):0;
 const arrivals=party.filter(p=>ms(p.joined)>=first).map(p=>({arrival:p,at:p.joined}));
 const list=[];let previousDay;
 for(const m of [...messages,...arrivals].sort((a,b)=>ms(a.at)-ms(b.at))){
  const at=ms(m.at),day=new Date(at).toDateString();
  if(day!==previousDay){
   const line=E('div','','dayBreak');line.dataset.at=at;list.push(line);previousDay=day
  }
  if(m.hunt&&Object.hasOwn(guests,m.hunt)){list.push(E("p",victory(m)+" · "+hourFormat.format(at),"arrival huntWin"));continue}
  if(m.meeting){list.push(E('p','✦  '+m.body+' · '+hourFormat.format(at),'arrival huntWin'));continue}
  if(m.treasury){list.push(E('p','♛  '+m.body+' · '+hourFormat.format(at),'arrival huntWin'));continue}
  if(m.arrival){
   const p=m.arrival;
   const original={Koky:'Koky si prisadol. Prednáška sa ruší, kocky ostávajú.',Veronika:'Veronika si prisadla. Martinovi sa práve uvoľnil večer.',Martin:'Martin si našiel čas. Strážca ohňa zapisuje dátum do kroniky.',Andrej:'Andrej dorazil. Mestská hliadka preberá dohľad nad poriadkom.',Michal:'Michal rozložil oheň. Kto si prisadne?'}[p.name]||p.name+' · nová tvár pri ohni.';
   const line=arrivalLines.get(p.id)||[original,p.name+' · V lese praskla vetvička. Už sme o jedného viac.',p.name+' · Ďalší hrnček pri ohni. Kto má na starosti čaj?'][Math.floor(Math.random()*3)];
   arrivalLines.set(p.id,line);
   list.push(E('p','✦  '+line+'  ·  '+hourFormat.format(ms(m.at)),'arrival'));continue
  }
  const item=E('div','','message'+(m.by===uid()?' mine':'')),box=E('div'),body=E('div','','body');
  box.append(named(who(m.by),m.name+(who(m.by)?.title==='Strážca ohňa'?' · Strážca ohňa':'')),E('time',hourFormat.format(ms(m.at))));
  item.dataset.mid=m.id;
  if(m.revision)box.append(E('span',' · upravené','edited'));
  if(m.reply){let orig=messages.find(x=>x.id===m.reply);box.append(E('blockquote',orig?orig.name+' · '+orig.body.slice(0,125):'Pôvodná správa nie je načítaná.'))}
  const tag='@'+me.name;
  m.body.split(tag).forEach((part,i)=>{if(i)body.append(E('mark',tag));body.append(part)});
  if(m.roll){
   body.replaceChildren(E('span','D'+m.roll.sides,'rollDie'),E('strong',String(m.roll.value),'rollScore'));
   body.classList.add('rollBody');
   if(m.roll.value===m.roll.sides)body.append(E('span','Maximum!'));
  }
  const actions=E('div','','actions');
  for(const s of new Set(Object.values(m.reactions).filter(Boolean))){
   const count=Object.values(m.reactions).filter(x=>x===s).length;
   
   const b=btn(s+(count?' '+count:''),()=>react(m,s));b.setAttribute('aria-pressed',String(m.reactions[uid()]===s));actions.append(b)
  }
  const more=btn('☺＋',()=>chooseEmoji(symbol=>react(m,symbol),more),'addEmoji');
  more.setAttribute('aria-label','Pridať reakciu');actions.append(more);
  actions.append(btn('Odpovedať',()=>{quote=m.id;clear('quote',E('span',m.name+' · '+m.body.slice(0,90)),btn('✕',cancelQuote,'plain'));$('quote').hidden=false;$('msg').focus()}));
  if(m.by===uid()&&!m.roll)actions.append(btn('Upraviť',()=>editOwn(m)));
  if(admin)actions.append(btn(m.pin?'Odopnúť':'Pripnúť',()=>put('tavern/'+m.id,{pin:!m.pin},true)));
  if(admin||m.by===uid())actions.append(btn('Zmazať',()=>{if(confirm('Zmazať správu?'))return remove('tavern/'+m.id)}));
  const receipt=E('div','','receipt');receipt.textContent=readNames(m);
  box.append(body,actions,receipt);item.append(portraitButton(who(m.by)),box);list.push(item)
 }
 if(!messages.length)list.push(E('p','Drevo praská. Kto prelomí ticho?'));
 clear('log',...list);labelDays();log.scrollTop=old;
 if(atEnd&&tab==='chat')bottom();markRead()
}
function loadLog(){
 unsub();let first=true;
 unsub=watch('tavern',rows=>{
  let l=$('log'),height=l.scrollHeight,top=l.scrollTop,wasNear=near(),last=messages.at(-1)?.id;
  if(!first&&!window.campPush?.active()&&ringEnabled&&document.hidden&&Date.now()-lastRing>3500){
   const known=new Set(messages.map(m=>m.id)),latest=ms(messages.at(-1)?.at??0);
   if(rows.some(m=>!m.meeting&&!m.treasury&&!m.hunt&&m.by!==uid()&&!known.has(m.id)&&ms(m.at)>=latest)){
    lastRing=Date.now();ring()
   }
  }
  const next=rows.reverse();
  if(!first&&next.length===messages.length&&next.every((m,i)=>{
   const prev=messages[i];return m.id===prev.id&&m.body===prev.body&&m.pin===prev.pin&&m.revision===prev.revision&&ms(m.at)===ms(prev.at)&&JSON.stringify(m.reactions)===JSON.stringify(prev.reactions)
  })){
   messages=next;refreshNames();return
  }
  const incomingRoll=!first&&tab==='chat'&&!document.hidden&&wasNear&&next.at(-1)?.roll&&next.at(-1).by!==uid()&&!messages.some(m=>m.id===next.at(-1).id);
  messages=next;$('older').hidden=rows.length<max;renderLog();
  if(incomingRoll)Array.from(l.querySelectorAll('.message')).at(-1)?.querySelector('.rollBody')?.classList.add('rollingIn');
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
let installer;
window.addEventListener('beforeinstallprompt',event=>{
 if(demo)return;
 event.preventDefault();installer=event;$('install').hidden=false
});
window.addEventListener('appinstalled',()=>{$('shortcut').hidden=true});
let bellAudio,ringEnabled=false,lastRing=-Infinity;
function ring(){
 if(!ringEnabled||bellAudio.state!=='running')return;
 const t=bellAudio.currentTime;
 for(const [hz,level] of [[880,.075],[1775,.016],[2650,.005]]){
  const tone=bellAudio.createOscillator(),gain=bellAudio.createGain();
  tone.frequency.value=hz;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(level,t+.012);
  gain.gain.exponentialRampToValueAtTime(.00001,t+.85);
  tone.connect(gain);gain.connect(bellAudio.destination);tone.start(t);tone.stop(t+.9)
 }
}
function initChat(){
 $('portrait').onclick=e=>{if(e.target===$('portrait'))$('portrait').close()};
 $('shortcut').hidden=matchMedia('(display-mode: standalone)').matches||!!navigator.standalone;
 $('install').onclick=async()=>{
  const prompt=installer;installer=null;$('install').hidden=true;
  try{await prompt.prompt()}catch{toast('Skús pridanie cez ponuku prehliadača.')}
 };
 $('bellCheck').onchange=()=>$('bell').click();
 $('bell').onclick=async()=>{
  const b=$('bell');b.disabled=true;
  try{
   if(!ringEnabled){
    bellAudio??=new (window.AudioContext||window.webkitAudioContext)();
    await bellAudio.resume();ringEnabled=true;ring();
    toast('Zvonček je zapnutý pre túto kartu na pozadí.')
   }else{ringEnabled=false;await bellAudio.suspend();toast('Zvonček je vypnutý.')}
  }catch{ringEnabled=false;toast('Zvuk sa nepodarilo spustiť.')}
  finally{b.disabled=false;$('bellCheck').checked=ringEnabled;b.setAttribute('aria-pressed',String(ringEnabled))}
 };
 setInterval(labelDays,60000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)labelDays()});
 $('log').onscroll=()=>{if(near()){$('down').hidden=true;markRead()}};
 $('down').onclick=()=>{bottom();markRead()};
 $('older').onclick=()=>{max+=60;loadLog()};
 $('emojiOpen').onclick=()=>chooseEmoji();
 $('emojiClose').onclick=()=>$('emojiPicker').close();
 $('msg').oninput=()=>{if(Date.now()-lastTyping>4200){lastTyping=Date.now();pulse(true)}};
 $('msg').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(pointer:fine)').matches){e.preventDefault();if(!$('send').querySelector('button.gold').disabled)$('send').requestSubmit()}};
 $('send').onsubmit=act(async()=>{
  const m=$('msg'),body=m.value.trim();if(!body)return;
  const b=$('send').querySelector('button.gold');if(m.readOnly)return;
  b.disabled=m.readOnly=true;
  try{const id=token();await put('tavern/'+id,{by:uid(),body,name:me.name,reply:quote,reactions:{},pin:false,at:stamp()});window.campPush?.publish('tavern',id);m.value='';cancelQuote();bottom();pulse()}
  finally{b.disabled=m.readOnly=false;m.focus()}
 });
 watch('tavern',rows=>{pins=rows;clear('pins',...pins.map(m=>E('div','⚑ '+m.name+' · '+m.body)))},'pin');
 loadLog()
}
function renderTickets(){
 const cards=tickets.slice().sort((a,b)=>ms(b.created)-ms(a.created)).map(t=>{
  const card=E('div','','box'),active=t.state==='open'&&ms(t.until)>Date.now();
  card.append(E('h3',t.name),E('p',t.title));
  if(active){
   const left=E('p');left.dataset.expiry=ms(t.until);card.append(left);
   card.append(btn('Predĺžiť o 24 h',()=>changeInvite(t,true)));
   if(!demo){
    let input=E('input');input.readOnly=true;input.value=makeLink(t);input.onclick=()=>input.select();
    card.append(input,btn('Kopírovať odkaz',async()=>{try{await navigator.clipboard.writeText(input.value);toast('Odkaz skopírovaný.')}catch{input.select();toast('Skopíruj označený odkaz.')}},'gold'))
   }else card.append(E('p','Ukážka • Živý odkaz vznikne až po prihlásení správcu.'));
   card.append(btn('Zrušiť pozvánku',()=>{if(confirm('Zneplatniť odkaz?'))return changeInvite(t,false)}))
  }else card.append(E('p',t.state==='open'?'Vypršala':t.state==='cancelled'?'Zrušená':(t.state==='yes'?'Prijatá':'Odmietnutá')+' · '+time(t.at)));
  return card
 });clear('tickets',...cards);countdowns();overview()
}
function managePeople(){
 clear('accounts',...party.map(m=>{
  const box=E('div','','box');box.append(person(m));const seen=E('p');seen.dataset.seen=m.id;box.append(seen);
  box.append(btn('Upraviť titul',async()=>{const title=prompt('Nový titul',m.title)?.trim();if(title)await put('party/'+m.id,{title:title.slice(0,60)},true)}));
  if(m.id!==uid()){
   const revoke=async recover=>{
    if(!confirm((recover?'Zrušiť starý prístup a vydať novú pozvánku pre ':'Odobrať prístup pre ')+m.name+'? Doterajšie správy zostanú v chate.'))return;
    if(!recover&&prompt('Na potvrdenie odobratia napíš meno '+m.name)!==m.name)return;
    const kind=['martin','andrej','veronika','koky'].find(k=>names[k]===m.name)||'host';
    const data={name:m.name,title:m.title,avatar:m.avatar,kind,until:demo?Date.now()+172800000:F.Timestamp.fromMillis(Date.now()+172800000),state:'open',created:stamp()};
    if(demo){memory.delete('party/'+m.id);memory.delete('presence/'+m.id);if(recover)memory.set('tickets/'+token(),data);notify()}
    else{const batch=F.writeBatch(db);batch.delete(ref('party/'+m.id));batch.delete(ref('presence/'+m.id));if(recover)batch.set(ref('tickets/'+token()),data);await batch.commit()}
    window.campPush?.sync(true);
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
  $('title').value={martin:'Pán nekonečných povinností',andrej:'Strážca urazenej cti',veronika:'Majsterka paralelných ankiet',koky:'Bakalár hodov na šťastie',host:'Hosť'}[k]
 };$('kind').onchange();
 $('ticket').onsubmit=act(async()=>{
  const name=$('person').value.trim(),title=$('title').value.trim(),kind=$('kind').value;
  const pending=tickets.filter(t=>t.state==='open'&&ms(t.until)>Date.now());
  if(!guardReady)throw Error('Počkaj na načítanie pozvánok.');
  if(!name||!title)throw Error('Vyplň meno aj titul.');
  if([...party,...pending].some(p=>p.name.toLowerCase()===name.toLowerCase()))throw Error('Toto meno už má člen alebo čakajúca pozvánka. Použi existujúci odkaz alebo obnov prístup.');
  if(party.length+pending.length>=5)throw Error('Päť miest je obsadených alebo rezervovaných. Zruš nepotrebnú pozvánku.');
  const expires=Date.now()+Number($('duration').value)*3600000;
  await put('tickets/'+token(),{kind,name,title,avatar:kind==='host'?'🐺':kind==='veronika'?'🦊':kind==='koky'?'🦉':kind,state:'open',created:stamp(),until:demo?expires:F.Timestamp.fromMillis(expires)});
  toast('Pozvánka pripravená pod formulárom.')
 });
 initGuard();
 $('askGroup').onclick=()=>{
  const text=$('news');
  if(text.value.trim()&&text.value!==notice&&!confirm('Nahradiť rozpísaný odkaz?'))return;
  text.value='Pri ohni sme sa už zišli. Chceme si spolu zahrať? Ak áno, akou formou, ako často a čo od hry každý očakáva? Napíšte do chatu, keď budete mať chuť.';
  text.dataset.draft='1';text.focus();toast('Otázka je pripravená. Zverejníš ju tlačidlom Uložiť odkaz.')
 };
 $('news').oninput=()=>{$('news').dataset.draft='1'};
 $('announce').onsubmit=act(async()=>{if($('news').value.trim())await put('board/main',{text:$('news').value.trim()});delete $('news').dataset.draft;toast('Odkaz uložený.')});

}
function counter(id,n){
 const el=$(id);el.hidden=!n;el.textContent=n>99?'99+':String(n||'')
}
function checkMedals(){
 if(!privateRecord)return;
 const key='medals-seen-'+uid(),earned=privateRecord.won.map((ok,i)=>ok?i:-1).filter(i=>i>=0);
 let seen=[];
 try{seen=JSON.parse(localStorage.getItem(key)||'[]')}catch{}
 const open=tab==='profile'&&$('medalHeading').parentElement.open;
 const fresh=!open&&earned.some(i=>!seen.includes(i));
 if(open)try{localStorage.setItem(key,JSON.stringify(earned))}catch{}
 for(const id of ['self','medalHeading'])$(id).classList.toggle('hasMedals',fresh)
}
function enter(){
 $('gate').hidden=true;$('app').hidden=false;
 document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>jump(b.dataset.tab));
 const greetings=['Prisadni si, postavu zatiaľ netreba.','Kocky oddychujú. Čo podnikneme?','Oheň horí, miesto pre teba je voľné.','Hrnček je tvoj. Čo máš nové?','Ak stretneš posla, opýtaj sa ho na Martina.'];
 document.querySelector('#welcome strong').textContent=greetings[Math.floor(Math.random()*greetings.length)];
 $('medalHeading').parentElement.ontoggle=checkMedals;
 $('self').onclick=()=>{jump('profile');$('profile').scrollIntoView({block:'start'})};
 const welcomeKey='saboteri-welcome-1-'+uid();
 if(!demo)try{welcomeHidden=localStorage.getItem(welcomeKey)==='hidden'}catch{}
 $('hideWelcome').onclick=()=>{
  welcomeHidden=true;$('welcome').hidden=true;
  if(!demo)try{localStorage.setItem(welcomeKey,'hidden')}catch{}
 };
 document.querySelectorAll('.ideaLink').forEach(button=>button.onclick=()=>{
  jump('ideas');$('ideas').scrollIntoView({block:'start'})
 });
 if(!demo)try{seen=Number(localStorage.getItem('drak-'+uid()))||0}catch{}
 // Leave the room when this browser changes Firebase accounts in another tab.
 if(!demo)A.onAuthStateChanged(auth,next=>{if(next?.uid!==uid()){ $('app').hidden=true;location.reload() }})
 if(admin)initAdmin();
 jump(admin&&location.hash==='#spravca'?'manage':'chat');
 watch('party',rows=>{
  party=rows.sort((a,b)=>ms(a.joined)-ms(b.joined));
  const self=who(uid());if(!self){if(!demo){$('app').hidden=true;location.replace('./index.html#vstup');location.reload()}return}
  me=self;roster();profile();renderLog();market.refresh();window.paintPlanner?.();window.checkCircle?.();if(admin&&tab==="manage"){managePeople();overview()}
 });
 watch('board',rows=>{worldBoard(rows);notice=rows.find(x=>x.id==='main')?.text||notice;$('notice').textContent=notice;if(document.activeElement!==$('news')&&!$('news').dataset.draft)$('news').value=notice});
 watch('presence',rows=>{presence=rows;roster();window.checkCircle?.()});pulse();setInterval(()=>pulse(),90000);setInterval(roster,5000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){pulse();markRead()}});
 initLife();market.init();initRewards();initPlanner();initWorld();initDice();initChat();
 openIdeas();
 window.campPush?.init().catch(()=>{});
 window.campPush?.sync();
 window.addEventListener('online',()=>window.campPush?.sync(true));
 if(location.hash==='#planovac'){history.replaceState(null,'',location.pathname+location.search);jump('planner');document.querySelector('.workspace').scrollIntoView()}
 if(location.hash==='#napady'){history.replaceState(null,'',location.pathname+location.search);jump('ideas');document.querySelector('.workspace').scrollIntoView()}
}
async function boot(){
 window.onhashchange=()=>location.reload();
 if(demo){preview();enter();return}
 await connect();
 $('login').disabled=false;$('login').onclick=act(()=>google());
 if(user){
  me=await read('party/'+uid());
  if(admin&&['Pán krčmy','Hostinský'].includes(me?.title)){
   await put('party/'+uid(),{title:'Strážca ohňa'},true);me.title='Strážca ohňa'
  }
  if(!me&&admin){
   await put('party/'+uid(),{name:'Michal',avatar:'host',title:'Strážca ohňa',joined:stamp()});
   me=await read('party/'+uid())
  }
  if(me){enter();return}
  if(!user.isAnonymous){$('switch').hidden=false;$('switch').onclick=act(async()=>{await A.signOut(auth);location.reload()})}
 }
 $('entry').textContent=user&&!user.isAnonymous?'Tento účet zatiaľ nie je členom. Otvor svoju osobnú pozvánku alebo vyber iný účet.':'Miesto pre pozvaných. Prvýkrát otvor osobný odkaz od Michala. Správca a členovia s prepojeným účtom môžu vstúpiť cez Google.'
}
boot().catch(e=>{fail(e);$('entry').textContent='Nepodarilo sa pripojiť k táboru. Skontroluj pripojenie a pravidlá Firebase.'})
