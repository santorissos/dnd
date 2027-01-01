'use strict';
function initPlanner(){
 const zone='Europe/Bratislava',fmt=options=>new Intl.DateTimeFormat('sk-SK',{timeZone:zone,...options});
 const hour=fmt({hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 const label=fmt({weekday:'short',day:'numeric',month:'numeric',year:'numeric'});
 const monthLabel=fmt({month:'long',year:'numeric'});
 const dateOf=t=>campDate.format(ms(t));
 const local=t=>dateOf(t)+'T'+hour.format(ms(t));
 const clock=t=>label.format(ms(t))+' · '+hour.format(ms(t));
 const isoDay=t=>new Date(t).toISOString().slice(0,10);
 const today=()=>dateOf(Date.now());
 const monthOf=d=>d.slice(0,7);
 const plus=(d,n)=>isoDay(Date.parse(d)+n*86400000);
 const answers=[['yes','Môžem'],['no','Nemôžem']];
 let month=monthOf(today()),selected='',mode='future',rows=[],ready=false,stop=null,from='',error='';
 const form=$('meetForm'),slots=$('meetSlots');
 function parse(value){
  const utc=Date.parse(value+'Z');
  if(!Number.isFinite(utc))throw Error('Skontroluj dátum a čas.');
  const valid=[utc-7200000,utc-3600000].filter(t=>local(t)===value);
  if(valid.length!==1)throw Error('Pri zmene času táto hodina chýba alebo sa opakuje. Vyber iný čas.');
  return valid[0]
 }
 function subscribe(){
  if(demo&&stop)return;
  const start=parse(month+'-01T00:00');
  if(stop&&from<=start)return;
  stop?.();from=start;ready=false;
  function receive(list){rows=list;ready=true;error='';render()}
  if(demo)stop=watch('meetings',receive);
  else{
   const q=F.query(F.collection(db,'meetings'),F.where('last','>=',F.Timestamp.fromMillis(start)));
   stop=F.onSnapshot(q,s=>receive(s.docs.map(unpack)),()=>{
    error='Kalendár sa nepodarilo načítať. Skontroluj pripojenie a pravidlá Firestore.';stop=null;render()
   })
  }
 }
 function updateSlots(){
  $('moreMeet').disabled=slots.children.length>=6;
  Array.from(slots.children).forEach((row,i)=>{
   row.querySelector('button').disabled=slots.children.length===1;
   row.querySelector('button').setAttribute('aria-label','Odobrať termín '+(i+1));
   row.querySelector('input').setAttribute('aria-label','Dátum '+(i+1));
   row.querySelector('input[type=time]').setAttribute('aria-label','Čas '+(i+1))
  })
 }
 function addSlot(date,time='19:00'){
  if(slots.children.length>=6)return;
  const row=E('div','','planSlot'),d=E('input'),h=E('input'),del=E('button','×');
  d.type='date';d.min=today();d.value=date;h.type='time';h.value=time;d.required=h.required=true;
  del.type='button';del.onclick=()=>{row.remove();updateSlots()};
  row.append(d,h,del);slots.append(row);updateSlots()
 }
 function toggle(on){
  form.hidden=!on;$('newMeet').setAttribute('aria-expanded',String(on));
  if(on){
   if(!slots.childElementCount)addSlot(selected&&selected>=today()?selected:month>monthOf(today())?month+'-01':plus(today(),1));
   $('meetTitle').focus()
  }
 }
 $('newMeet').onclick=()=>toggle(form.hidden);
 $('closeMeet').onclick=()=>toggle(false);
 $('moreMeet').onclick=()=>{
  const [d,h]=slots.lastElementChild.querySelectorAll('input');
  addSlot(d.value?plus(d.value,1):plus(today(),1),h.value||'19:00')
 };
 form.onsubmit=async e=>{
  e.preventDefault();const submit=form.querySelector('[type=submit]');
  if(submit.disabled)return;
  $('meetError').hidden=true;submit.disabled=true;
  try{
   const title=$('meetTitle').value.trim(),place=$('meetPlace').value.trim(),minutes=Number($('meetDuration').value);
   if(!title)throw Error('Doplň názov stretnutia.');
   const times=Array.from(slots.children,r=>parse(r.firstChild.value+'T'+r.children[1].value)).sort((a,b)=>a-b);
   if(times[0]<=Date.now())throw Error('Vyber budúci termín.');
   if(new Set(times).size!==times.length)throw Error('Rovnaký termín je v návrhu dvakrát.');
   const dates=times.map(t=>demo?t:F.Timestamp.fromMillis(t));
   const data={title,place,minutes,dates,last:dates.at(-1),by:uid(),chosen:-1,votes:{},created:stamp()};
   const id=token();
   await put('meetings/'+id,data);window.campPush?.publish('proposal',id);
   month=monthOf(dateOf(times[0]));mode='month';selected='';form.reset();slots.replaceChildren();toggle(false);subscribe();render();
   toast('Návrh je v plánovači. Označ aj svoje termíny.')
  }catch(err){
   $('meetError').textContent=err.code?'Návrh sa nepodarilo uložiť. Skontroluj pripojenie a pravidlá.':err.message;
   $('meetError').hidden=false
  }finally{submit.disabled=false}
 };
 async function change(row,index,vote){
  const path='meetings/'+row.id;
  function update(old){
   if(!old||old.chosen!==row.chosen)throw Error('Návrh sa medzičasom zmenil.');
   if(!vote)return {chosen:index,changedAt:stamp(),changedBy:uid()};
   const v=[...(old.votes[uid()]||old.dates.map(()=>''))];
   v[index]=v[index]===vote?'':vote;
   return {votes:{...old.votes,[uid()]:v}}
  }
  if(demo)return put(path,update(memory.get(path)),true);
  await F.runTransaction(db,async tx=>{
   const r=ref(path),patch=update((await tx.get(r)).data());
   if(vote)tx.update(r,new F.FieldPath('votes',uid()),patch.votes[uid()]);
   else tx.update(r,patch)
  });
  if(!vote)window.campPush?.publish(index===-1?'reopened':'confirmed',row.id)
 }
 function unanswered(r,id){
  return !r.dates.some((d,i)=>ms(d)>Date.now()&&r.votes[id]?.[i])
 }
 async function remind(row){
  const remaining=party.filter(p=>p.id!==uid()&&unanswered(row,p.id));
  if(!remaining.length||!confirm('Pripomenúť hlasovanie hráčom bez odpovede? '+remaining.map(p=>p.name).join(', ')+' · Najviac raz za 24 hodín.'))return;
  await put('meetings/'+row.id,{nudgeAt:stamp(),nudgeBy:uid()},true);
  if(demo)toast('Ukážka · pripomienka zaznamenaná bez odoslania.');
  else await window.campPush?.publish('nudge',row.id)
 }
 function download(row){
  const safe=s=>s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[,;]/g,'\\$&');
  const utc=t=>new Date(t).toISOString().slice(0,19).replace(/[-:]/g,'')+'Z';
  const start=ms(row.dates[row.chosen]);
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Draci Saboteri//Planovac//SK','CALSCALE:GREGORIAN','BEGIN:VEVENT',
   'UID:'+row.id+'@draci-saboteri','DTSTAMP:'+utc(Date.now()),'DTSTART:'+utc(start),'DTEND:'+utc(start+row.minutes*60000),
   'SUMMARY:'+safe(row.title),'LOCATION:'+safe(row.place),'END:VEVENT','END:VCALENDAR'];
  const enc=new TextEncoder();
  const body=lines.map(line=>{
   let out='',length=0;
   for(const c of line){const n=enc.encode(c).length;if(length+n>75){out+='\r\n ';length=1}out+=c;length+=n}
   return out
  }).join('\r\n')+'\r\n';
  const a=E('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/calendar;charset=utf-8'}));
  a.download='Draci-Saboteri-'+dateOf(start)+'.ics';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 const visible=(r,i)=>r.chosen<0||r.chosen===i;
 const datesOf=r=>r.dates.filter((_,i)=>visible(r,i)).map(ms);
 const confirmed=r=>r.chosen>=0;
 function chooseDay(d){
  selected=d;month=monthOf(d);mode='day';subscribe();render();
  $('scheduleTitle').scrollIntoView({block:'nearest'})
 }
 function shift(n){
  const d=new Date(month+'-01T12:00Z');d.setUTCMonth(d.getUTCMonth()+n);
  month=monthOf(isoDay(d));mode='month';selected='';subscribe();render()
 }
 $('prevMonth').onclick=()=>shift(-1);$('nextMonth').onclick=()=>shift(1);
 $('calToday').onclick=()=>chooseDay(today());
 $('allPlans').onclick=()=>{selected='';month=monthOf(today());mode='future';render()};
 function calendar(){
  const first=month+'-01',base=Date.parse(first);
  const title=monthLabel.format(base);$('monthName').textContent=title[0].toUpperCase()+title.slice(1);
  const nodes=['Po','Ut','St','Št','Pi','So','Ne'].map(x=>E('span',x));
  for(let i=0;i<(new Date(base).getUTCDay()+6)%7;i++)nodes.push(E('span'));
  for(let i=0;monthOf(plus(first,i))===month;i++){
   const d=plus(first,i),items=rows.filter(r=>datesOf(r).some(t=>dateOf(t)===d));
   const day=E('button',String(i+1));
   day.onclick=()=>chooseDay(d);day.setAttribute('aria-pressed',String(selected===d));
   day.setAttribute('aria-label',label.format(Date.parse(d))+' · počet stretnutí '+items.length);
   if(d===today())day.setAttribute('aria-current','date');
   const marks=E('span');if(items.some(r=>!confirmed(r)))marks.append(E('i','●'));if(items.some(confirmed))marks.append(E('i','◆','fixedMark'));
   day.append(marks);nodes.push(day)
  }
  clear('monthGrid',...nodes)
 }
 function card(r){
  const fixed=confirmed(r),own=admin||r.by===uid();
  const box=E('article','','meetCard'+(fixed?' booked':''));
  const names=i=>party.filter(p=>r.votes[p.id]?.[i]==='yes');
  const end=t=>t+r.minutes*60000,now=Date.now();
  const done=datesOf(r).every(t=>end(t)<=now);
  box.append(E('small',done?'UKONČENÉ':fixed?'◆ POTVRDENÉ':'● HLASOVANIE'),E('h3',r.title));
  box.append(E('p',[who(r.by)?.name||'Bývalý člen',r.minutes+' min',r.place].filter(Boolean).join(' · ')));
  const best=Math.max(0,...r.dates.map((t,i)=>ms(t)>now?names(i).length:0));
  r.dates.forEach((v,i)=>{
   if(!visible(r,i))return;
   const t=ms(v),can=t>now,slot=E('div','','meetWhen'+(selected===dateOf(t)?' marked':''));
   const stamp=clock(t)+' – '+(dateOf(end(t))!==dateOf(t)?clock(end(t)):hour.format(end(t)));
   slot.append(E('strong',stamp));
   const count=names(i).length;
   slot.append(E('p',(can&&!fixed&&best>0&&count===best&&r.dates.length>1?'★ Najviac hlasov · ':'')+'Môže '+count+' z '+party.length,'yesCount'));
   const choices=E('div','','planActions rsvp');
   for(const [key,text] of answers){
    if(can){
     const b=btn(text,()=>change(r,i,key));b.setAttribute('aria-pressed',String(r.votes[uid()]?.[i]===key));b.dataset.answer=key;choices.append(b)
    }
   }
   if(can)slot.append(choices);
   const people=E('div','','rsvpNames');
   for(const [k,text] of [...answers,['','Bez odpovede']]){
    const voters=party.filter(p=>(r.votes[p.id]?.[i]||'')===k);
    if(voters.length)people.append(E('div',text+' · '+voters.map(p=>p.name).join(', '),k))
   }
   slot.append(people);
   if(own&&!fixed&&can)slot.append(btn('Potvrdiť tento termín',()=>{if(confirm('Potvrdiť '+clock(t)+' pre celú družinu?'))return change(r,i)},'bookMeet'));
   if(fixed&&!done)slot.append(btn('Uložiť do kalendára (.ics)',()=>download(r),'gold'));
   box.append(slot)
  });
  if(own){
   const actions=E('div','','planActions');
   if(!fixed&&ms(r.last)>now){
    const missing=party.filter(p=>p.id!==uid()&&unanswered(r,p.id));
    if(missing.length){
     const until=r.nudgeAt?ms(r.nudgeAt)+86400000:0;
     const n=btn(until>now?'Pripomenúť znova od '+clock(until):'Pripomenúť nehlasujúcim ('+missing.length+')',()=>remind(r),'nudge');
     n.disabled=until>now;actions.append(n)
    }
   }
   if(fixed&&!done)actions.append(btn('Znovu hlasovať',()=>{if(confirm('Vrátiť návrh do hlasovania? Uložené kópie v osobných kalendároch sa nezmenia.'))return change(r,-1)},'plain'));
   actions.append(btn(done?'Odstrániť z histórie':'Zrušiť stretnutie',async()=>{
    if(!confirm('Odstrániť „'+r.title+'“ aj s hlasmi? Stiahnuté kópie sa nezmenia.'))return;
    if(demo||done)return remove('meetings/'+r.id);
    const batch=F.writeBatch(db);
    batch.set(ref('cancelled/'+r.id),{at:stamp(),by:uid()});
    batch.delete(ref('meetings/'+r.id));await batch.commit();
    window.campPush?.publish('cancelled',r.id)
   },'plain cancelMeet'));box.append(actions)
  }
  return box
 }
 function render(){
  const now=Date.now(),next=rows.filter(confirmed).filter(r=>ms(r.dates[r.chosen])+r.minutes*60000>now).sort((a,b)=>ms(a.dates[a.chosen])-ms(b.dates[b.chosen]))[0];
  counter('needPlans',rows.filter(r=>!confirmed(r)&&ms(r.last)>now&&unanswered(r,uid())).length);
  const hint=$('nextMeeting');
  hint.hidden=tab!=='chat'||!next;
  if(next){
   const start=ms(next.dates[next.chosen]);
   hint.textContent='◆ '+clock(start)+' · '+next.title;
   hint.onclick=()=>{jump('planner');chooseDay(dateOf(start));$('scheduleTitle').scrollIntoView()}
  }
  if(tab!=='planner')return;
  calendar();
  $('allPlans').hidden=mode==='future';
  $('scheduleTitle').textContent=selected?label.format(Date.parse(selected)):mode==='future'?'Najbližšie stretnutia':'Stretnutia v mesiaci';
  if(error||!ready){clear('schedule',E('p',error||'Načítavam stretnutia…'));return}
  const relevant=(r,t)=>selected?dateOf(t)===selected:mode==='month'?monthOf(dateOf(t))===month:t+r.minutes*60000>now;
  const first=r=>datesOf(r).find(t=>relevant(r,t));
  const list=rows.filter(r=>first(r)!==undefined).sort((a,b)=>first(a)-first(b));
  if(!list.length){
   const empty=E('div','','emptyPlan');
   empty.append(E('p',selected?'Na tento deň zatiaľ nič nemáme.':'Zatiaľ nemáme dohodnuté žiadne stretnutie.'));
   if(!selected||selected>=today())empty.append(btn('Navrhnúť termín',()=>{
    if(selected&&slots.children.length===1)slots.firstChild.firstChild.value=selected;
    toggle(true)
   }));
   clear('schedule',empty)
  }else clear('schedule',...list.map(card))
 }
 window.paintPlanner=render;subscribe();
 setInterval(()=>{if(!document.hidden)render()},60000)
}
