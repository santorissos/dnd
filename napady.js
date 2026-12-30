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
function renderIdeas(){
 if(!ideasReady)return;
 const filter=$('ideaFilter').value,state=$('ideaStatus').value;
 const rows=ideas.filter(i=>(filter==='all'||filter===i.category)&&(state==='all'||state===i.status))
  .sort((a,b)=>Number(a.status==='done')-Number(b.status==='done')||ms(b.at)-ms(a.at));
 const cards=rows.map(i=>{
  const card=E('article','','ideaCard'),top=E('div','','ideaTop'),actions=E('div','','ideaActions');
  const path='ideas/'+i.id,own=i.by===uid(),voted=i.votes[uid()]===true,count=Object.values(i.votes).filter(Boolean).length;
  top.append(E('strong',ideaTypes[i.category]),E('span',i.name+' · '+time(i.at)));
  if(admin){
   const select=E('select');
   select.setAttribute('aria-label','Stav návrhu od '+i.name);
   for(const [key,label] of Object.entries(ideaStates))select.add(new Option(label,key));
   select.value=i.status;
   select.onchange=act(async()=>{if(demo)await put(path,{status:select.value},true);else await F.updateDoc(ref(path),{status:select.value})});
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
   if(!confirm('Zmazať tento nápad aj s hlasmi?'))return;
   await remove(path);if(editingIdea===i.id)$('ideaCancel').click()
  },'plain'));
  card.append(top,E('p',i.body),actions);return card
 });
 if(!cards.length)cards.push(E('p',ideas.length?'Tomuto výberu nezodpovedá žiadny nápad.':'Zatiaľ je tu prázdno. Aj drak čaká na prvý nápad.'));
 clear('ideaList',...cards)
}
