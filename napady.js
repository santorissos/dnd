'use strict';
const ideaTypes={game:'Hra',web:'Web'};
const ideaStates={new:'Nový',planned:'V pláne',done:'Hotovo'};
let ideas=[],stopIdeas,editingIdea='',ideasReady=false;
function openIdeas(){
 if(stopIdeas)return;
 const form=$('ideaForm'),body=$('ideaBody'),category=$('ideaCategory');
 function resetIdea(){
  editingIdea='';form.reset();$('ideaSave').textContent='Pridať nápad';$('ideaCancel').hidden=true
 }
 $('ideaCancel').onclick=resetIdea;
 form.onsubmit=act(async()=>{
  const text=body.value.trim();
  if(!text){body.focus();toast('Napíš najprv svoj nápad.');return}
  const data={body:text,category:category.value};
  body.readOnly=true;category.disabled=$('ideaCancel').disabled=true;
  try{
   if(editingIdea){
    if(demo)await put('ideas/'+editingIdea,data,true);
    else await F.updateDoc(ref('ideas/'+editingIdea),data)
   }else {const id=token();await put('ideas/'+id,{...data,by:uid(),name:me.name,at:stamp(),status:'new',votes:{}});window.campPush?.publish('ideas',id);}
   $('ideaFilter').value='all';$('ideaStatus').value='all';resetIdea();renderIdeas();toast('Nápad je na nástenke.')
  }finally{body.readOnly=false;category.disabled=$('ideaCancel').disabled=false}
 });
 $('ideaFilter').onchange=$('ideaStatus').onchange=renderIdeas;
 const receive=rows=>{ideas=rows;ideasReady=true;renderIdeas()};
 if(demo)stopIdeas=watch('ideas',receive);
 else stopIdeas=F.onSnapshot(F.collection(db,'ideas'),snap=>receive(snap.docs.map(unpack)),e=>{
  stopIdeas=null;ideasReady=false;ideas=[];clear('ideaList',E('p','Nástenku sa nepodarilo načítať. Otvor kartu znova.'));fail(e)
 })
}
const discussionState=new Map();
function discussion(idea,path){
 const state=discussionState.get(idea.id)||{open:false,text:''};
 discussionState.set(idea.id,state);
 const notes=Object.entries(idea.notes||{}).sort((a,b)=>ms(a[1].at)-ms(b[1].at));
 const wrap=E('details','','discussion'),summary=E('summary','Diskusia · '+notes.length);
 wrap.open=state.open;wrap.ontoggle=()=>{if(wrap.isConnected)state.open=wrap.open};
 wrap.append(summary);
 for(const [key,n] of notes){
  const line=E('div','','ideaNote');line.append(E('strong',n.name),E('time',' · '+time(n.at)),E('p',n.text));
  if(n.by===uid()||admin)line.append(btn('Zmazať',async()=>{
   if(!confirm('Zmazať tento komentár?'))return;
   if(demo){const copy={...idea.notes};delete copy[key];await put(path,{notes:copy},true)}
   else await F.updateDoc(ref(path),{['notes.'+key]:F.deleteField(),removed:key})
  },'plain'));
  wrap.append(line)
 }
 const form=E('form'),area=E('textarea'),send=E('button','Pridať komentár');
 area.placeholder='Čo si o tom myslíš?';area.rows=2;area.maxLength=600;area.required=true;area.value=state.text;area.setAttribute('aria-label','Komentár');area.dataset.thread=idea.id;
 area.oninput=()=>state.text=area.value;
 send.type='submit';form.append(area,send);wrap.append(form);
 form.onsubmit=act(async()=>{
  const text=area.value.trim();if(!text)return;
  if(notes.length>=150){toast('Táto diskusia už má 150 komentárov. Otvor nový nápad.');return}
  const key=token(),n={by:uid(),name:me.name,text,at:stamp()};
  const patch={lastNote:key,commentAt:stamp(),commentBy:uid()};
  state.open=true;state.text='';area.readOnly=true;
  try{
   if(demo)await put(path,{...patch,notes:{...idea.notes,[key]:n}},true);
   else await F.updateDoc(ref(path),{...patch,['notes.'+key]:n});
   window.campPush?.publish('comment',idea.id)
  }catch(e){state.text=text;renderIdeas();throw e}
 });
 return wrap
}
let seenIdeas=null;
function ideaActivity(visible){
 const key='seen-ideas-'+uid();
 if(!seenIdeas)try{seenIdeas=JSON.parse(localStorage.getItem(key))||{}}catch{seenIdeas={}}
 let count=0,dirty=false;
 for(const i of ideas){
  const times=[[i.by,i.at],[i.commentBy,i.commentAt],[i.statusBy,i.statusAt]];
  const latest=Math.max(0,...times.filter(([by,t])=>by!==uid()&&t).map(([,t])=>ms(t)));
  if(latest>(seenIdeas[i.id]||0)){
   if(tab==='ideas'&&!document.hidden&&visible.includes(i)){seenIdeas[i.id]=latest;dirty=true}
   else count++
  }
 }
 if(dirty)try{localStorage.setItem(key,JSON.stringify(seenIdeas))}catch{}
 counter('needIdeas',count)
}

function renderIdeas(){
 if(!ideasReady)return;
 const filter=$('ideaFilter').value,state=$('ideaStatus').value;
 const rows=ideas.filter(i=>(filter==='all'||filter===i.category)&&(state==='all'||state===i.status))
  .sort((a,b)=>Number(a.status==='done')-Number(b.status==='done')||ms(b.at)-ms(a.at));
 ideaActivity(rows);
 const prev=document.activeElement,focusId=prev?.dataset?.thread,pos=prev?.selectionStart;
 const cards=rows.map(i=>{
  const card=E('article','','ideaCard'),top=E('div','','ideaTop'),actions=E('div','','ideaActions');
  const path='ideas/'+i.id,own=i.by===uid(),voted=i.votes[uid()]===true,count=Object.values(i.votes).filter(Boolean).length;
  top.append(E('strong',ideaTypes[i.category]),E('span',i.name+' · '+time(i.at)));
  if(admin){
   const select=E('select');
   select.setAttribute('aria-label','Stav návrhu od '+i.name);
   for(const [key,label] of Object.entries(ideaStates))select.add(new Option(label,key));
   select.value=i.status;
   select.onchange=act(async()=>{
    await put(path,{status:select.value,statusAt:stamp(),statusBy:uid()},true);
    window.campPush?.publish('status',i.id)
   });
   top.append(select)
  }else top.append(E('b',ideaStates[i.status]));
  const vote=btn((voted?'✓ Podporujem':'Podporiť')+' · '+count,()=>put(path,{votes:{...(demo?i.votes:{}),[uid()]:!voted}},true));
  vote.setAttribute('aria-pressed',String(voted));actions.append(vote);
  if(own&&i.status==='new'&&!count)actions.append(btn('Upraviť',()=>{
   if($('ideaBody').value.trim()&&!confirm('Nahradiť rozpísaný text týmto návrhom?'))return;
   editingIdea=i.id;$('ideaCategory').value=i.category;$('ideaBody').value=i.body;
   $('ideaSave').textContent='Uložiť zmeny';$('ideaCancel').hidden=false;$('ideaBody').focus()
  },'plain'));
  if(own||admin)actions.append(btn('Zmazať',async()=>{
   if(!confirm('Zmazať tento nápad aj s hlasmi a diskusiou?'))return;
   await remove(path);if(editingIdea===i.id)$('ideaCancel').click()
  },'plain'));
  card.append(top,E('p',i.body),actions,discussion(i,path));return card
 });
 if(!cards.length)cards.push(E('p',ideas.length?'Tomuto výberu nezodpovedá žiadny nápad.':'Zatiaľ je tu prázdno. Aj drak čaká na prvý nápad.'));
 clear('ideaList',...cards);
 if(focusId){
  const area=Array.from($('ideaList').querySelectorAll('textarea')).find(a=>a.dataset.thread===focusId);
  if(area){area.focus({preventScroll:true});area.setSelectionRange(pos,pos)}
 }
}

document.addEventListener('visibilitychange',()=>{if(!document.hidden&&tab==='ideas')renderIdeas()});
