'use strict';
const $=id=>document.getElementById(id), demo=location.hash==='#ukazka'||location.protocol==='file:';
const names={martin:'Martin',andrej:'Andrej',host:'Michal'};
const pictures=['host','andrej','martin','🐺','🐉','🦉','🦊','🐻','🧙','🧝','🛡️'];
const roles=['hráč','hráč','pozorovateľ','odmietnuté'];
const answers={
 martin:['Idem do toho!','Baví ma to, len nemám čas.','Budem len sledovať.','Teraz vynechám.'],
 andrej:['Idem hrať. Vec uzatváram.','Idem, ale stále som zdutý.','Zatiaľ len dohliadnem na poriadok.','Tentoraz vynechám.'],
 host:['Idem hrať!','Pridám sa, keď budem stíhať.','Budem len sledovať.','Teraz vynechám.']
};
let A,F,auth,db,user,admin=false;
const token=()=>Array.from(crypto.getRandomValues(new Uint8Array(24)),v=>v.toString(16).padStart(2,'0')).join('');
const stamp=()=>demo?Date.now():F.serverTimestamp(),ms=x=>x?.toMillis?.()??x??Date.now();
const err=e=>({'permission-denied':'Prístup zamietnutý. Skontroluj členstvo a pravidlá Firestore.','auth/unauthorized-domain':'Pridaj santorissos.github.io do povolených domén Firebase Authentication.','auth/popup-blocked':'Povoľ vyskakovacie okná pre Google.','auth/credential-already-in-use':'Tento Google účet už má profil. Požiadaj správcu o pomoc.','auth/popup-closed-by-user':'Prihlásenie bolo zrušené.'}[e.code]||e.code||e.message||'Pripojenie zlyhalo.');
function fail(e){console.error(e);$('error').hidden=false;$('error').textContent=err(e)}
async function connect(){
 const V='https://www.gstatic.com/firebasejs/10.12.2/';
 const {initializeApp}=await import(V+'firebase-app.js');
 A=await import(V+'firebase-auth.js');F=await import(V+'firebase-firestore.js');
const app = initializeApp({
  apiKey:"AIzaSyChdY2lfrSUFz5hnXCsJuq30qMRXhmZVI8",
  authDomain:"dndwm-8a9a2.firebaseapp.com",
  projectId:"dndwm-8a9a2",
  appId:"1:1086717178693:web:4e9bb49e871c08ac72c42c"
});
 auth=A.getAuth(app);db=F.getFirestore(app);await auth.authStateReady();
 user=auth.currentUser;
 if(user?.emailVerified){
  try{await F.getDocFromServer(F.doc(db,'access/owner'));admin=true}
  catch(e){if(e.code!=='permission-denied')throw e}
 }
}
const ref=p=>F.doc(db,p);
async function google(link=false){
 const provider=new A.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});
 if(link)await A.linkWithPopup(user,provider);else await A.signInWithPopup(auth,provider);
 location.reload()
}
const unpack=d=>d.exists()?{...d.data(),id:d.id}:null;
const read=async p=>unpack(await F.getDocFromServer(ref(p)));
function makeLink(t){
 const route=['martin','andrej'].includes(t.kind)?t.kind:'pozvanka';
 return new URL(route+'.html#pozvanka='+t.id,location.href).href
}
async function redeem(key,choice){
 const id=user.uid;
 await F.runTransaction(db,async tx=>{
  const dest=ref('tickets/'+key), profile=ref('party/'+id);
  const t=unpack(await tx.get(dest));
  if(!t||t.state!=='open'||ms(t.until)<=Date.now())throw Error('Pozvánka už neplatí. Požiadaj Michala o novú.');
  if((await tx.get(profile)).exists())throw Error('Už si členom družiny. Prejdi do krčmy.');
  tx.update(dest,{by:id,state:choice===3?'no':'yes',choice,at:stamp()});
  if(choice!==3)tx.set(profile,{name:t.name,title:t.title,avatar:t.avatar,joined:stamp(),ticket:key})
 })
}
