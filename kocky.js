'use strict';
const dice3D=(()=>{
 const dot=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0),sub=(a,b)=>a.map((n,i)=>n-b[i]);
 const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
 const unit=a=>{const len=Math.hypot(...a);return a.map(n=>n/len)};
 const avg=arr=>[0,1,2].map(i=>arr.reduce((s,p)=>s+p[i],0)/arr.length);
 const turn=(p,basis)=>basis.map(axis=>dot(p,axis));
 const {cos,sin,PI}=Math;
 function points(n){
  let g=(1+Math.sqrt(5))/2,v=[];
  if(n===10){
   const h=1.2*(1-cos(PI/5))/(1+cos(PI/5));
   for(let i=0;i<10;i++)v.push([cos(i*PI/5),sin(i*PI/5),i%2?h:-h]);
   return [...v,[0,0,1.2],[0,0,-1.2]]
  }
  for(const a of [-1,1]){
   if(n===8)v.push([a,0,0],[0,a,0],[0,0,a]);
   for(const b of [-1,1]){
    if(n===4)v.push([a,b,a*b]);
    if(n===6||n===12)v.push([a,b,1],[a,b,-1]);
    if(n===12||n===20){
     let x=a*(n===12?1/g:1),y=b*g;
     v.push([0,x,y],[y,0,x],[x,y,0])
    }
   }
  }
  return v
 }
 function shape(n,result){
  const vs=points(n),r=Math.max(...vs.map(v=>Math.hypot(...v))),faces=new Map();
  for(let i=0;i<vs.length;i++)for(let j=i+1;j<vs.length;j++)for(let k=j+1;k<vs.length;k++){
   let norm=unit(cross(sub(vs[j],vs[i]),sub(vs[k],vs[i])));
   if(!Number.isFinite(norm[0]))continue;
   if(dot(norm,vs[i])<0)norm=norm.map(v=>-v);
   const d=vs.map(v=>dot(norm,sub(v,vs[i])));
   if(d.some(v=>v>1e-6))continue;
   const indices=d.flatMap((v,l)=>Math.abs(v)<1e-6?[l]:[]);
   if(faces.has(indices.join()))continue;
   const pts=indices.map(l=>vs[l].map(v=>v/r)),center=avg(pts);
   const u=unit(sub(pts[0],center)),v=cross(norm,u);
   const angle=p=>Math.atan2(dot(v,sub(p,center)),dot(u,sub(p,center)));
   pts.sort((a,b)=>angle(a)-angle(b));
   faces.set(indices.join(),{pts,center,norm})
  }
  const arr=[...faces.values()];
  if(arr.length!==n)throw Error('Chyba modelu kocky');
  const f=arr[result-1],z=f.norm,y=unit(sub(f.pts[0],f.center)),x=cross(y,z);
  return arr.map((face,i)=>({num:i+1,pts:face.pts.map(p=>turn(p,[x,y,z])),norm:turn(face.norm,[x,y,z]),center:turn(face.center,[x,y,z])}))
 }
 // The same engraved illustrations are used for inventory and rolling dice.
 const marks={
  ember:'M12 1C13 6 6 8 8 13Q5 12 5 8C-1 16 6 23 12 23C22 23 24 11 16 6Q17 10 14 12C16 7 15 4 12 1ZM12 14Q6 21 12 22Q18 20 12 14Z',
  ice:'M11 1H13V5L16 3L17 5L13 8V10L15 9L16 5L18 5L18 8L22 6L23 8L19 10L22 11L21 13L16 11L14 12L16 14L21 13L22 15L19 16L23 18L22 20L18 18V21H16L15 17L13 15V23H11V15L9 17L8 21H6V18L2 20L1 18L5 16L2 15L3 13L8 14L10 12L8 11L3 13L2 11L5 10L1 8L2 6L6 8V5H8L9 9L11 10V8L7 5L8 3L11 5Z',
  amethyst:'M12 1L18 6L16 18L12 23L7 17L6 6ZM12 3L8 7L11 9L16 6ZM12 11V20L14.5 17L16 8ZM1 9L5 11L7 19L3 17ZM23 8L19 11L17 20L22 16Z',
  moss:'M22 1Q22 21 8 20L3 24L1 22L5 17Q1 8 12 5Q19 4 22 1ZM6 18Q10 10 19 6L12 13L17 12L11 15Z',
  ruby:'M12 22L2 12C-3 5 6-2 12 6C18-2 27 5 22 12ZM4 10L9 14L7 8ZM9 8L12 17L15 8ZM17 8L15 14L20 10Z',
  honey:'M9 7L12 4L15 7L16 10C25 1 27 16 17 14L15 19L12 23L9 19L7 14C-3 16-1 1 8 10ZM9 11L9 13H15V11ZM9 15L10 17H14L15 15ZM10 5L7 1L9 1L12 4L15 1L17 1L14 5Z'
 };
 const engravings=Object.fromEntries(Object.entries(marks).map(([k,d])=>[k,new Path2D(d)]));
 function emblem(k){
  const c=document.createElement('canvas');c.width=96;c.height=96;
  const b=c.getContext('2d');b.scale(4,4);b.fillStyle='#ffedbe';b.fill(engravings[k],'evenodd');return c
 }
 function paint(faces,t,canvas=$('diceCanvas'),hues=window.dieHues,motif=window.dieMotif){
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,640,420);
  const a=PI*4*(1-t)**2,b=PI*3*(1-t)**2,c=PI*1.25*(1-t)**2;
  const bounce=Math.abs(sin(PI*3*t))*(1-t)**1.55;
  const cx=320-120*(1-t)**2,cy=216-85*bounce;
  function rot([x,y,z]){
   const X=x*cos(a)+z*sin(a),Z=z*cos(a)-x*sin(a),Y=y*cos(b)-Z*sin(b);
   return [X*cos(c)-Y*sin(c),Y*cos(c)+X*sin(c),Z*cos(b)+y*sin(b)]
  }
  const project=([x,y,z])=>[cx+148*x/(1-z*.19),cy-148*y/(1-z*.19)];
  const shadow=ctx.createRadialGradient(cx,0,1,cx,0,165);
  shadow.addColorStop(0,'#000b');shadow.addColorStop(1,'#0000');
  ctx.save();ctx.translate(0,364);ctx.scale(1,.17);ctx.fillStyle=shadow;ctx.fillRect(0,-180,640,360);ctx.restore();
  for(const face of faces){
   const norm=rot(face.norm),center=rot(face.center);
   const facing=norm[2]-.19*dot(norm,center);
   if(facing<=0)continue;
   const pts=face.pts.map(p=>project(rot(p))),[x,y]=project(center);
   ctx.beginPath();pts.forEach(([a,b],i)=>i?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.closePath();
   const light=dot(norm,[-.35,.55,.72]);
   const gradient=ctx.createLinearGradient(x-60,y-80,x+50,y+80);
   gradient.addColorStop(0,`hsl(${hues?.[0]??173} 62% `+(27+light*25)+'%)');
   gradient.addColorStop(1,`hsl(${hues?.[1]??200} 70% `+(12+light*13)+'%)');
   ctx.fillStyle=gradient;ctx.fill();ctx.strokeStyle='#edba68';ctx.lineJoin='round';ctx.lineWidth=4;ctx.stroke();
   if(facing<.12)continue;
   const radius=Math.min(...pts.map(p=>Math.hypot(p[0]-x,p[1]-y)));
   ctx.save();ctx.clip();ctx.translate(x,y);ctx.scale(Math.min(1,facing*1.7),1);
   const mark=engravings[motif];
   const room=Math.min(...pts.map(([px,py],i)=>{
    const [qx,qy]=pts[(i+1)%pts.length];
    return Math.abs((qx-px)*(y-py)-(qy-py)*(x-px))/Math.max(1,Math.hypot(qx-px,qy-py))
   }));
   if(mark){
    ctx.save();ctx.translate(0,-room*.48);ctx.scale(room*.026,room*.026);ctx.translate(-12,-12);
    ctx.fillStyle='#ffe3a2';ctx.shadowColor='#170f1d';ctx.shadowBlur=4;ctx.fill(mark,'evenodd');ctx.restore()
   }
   ctx.font='bold '+(mark?Math.min(86,room*(face.num>9?.89:1.04)):Math.min(96,radius*.84))+'px Georgia, serif';ctx.fillStyle='#ffedbe';ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor='#12212b';ctx.shadowBlur=6;ctx.fillText(face.num,0,mark?room*.34:1);ctx.restore()
  }
 }
 return {shape,paint,emblem}
})();
function initDice(){
 const dialog=$('diceBox'),roll=$('rollDie'),info=$('rollInfo');
 let sides=20,busy=false,frame=0;
 function choose(n){
  sides=n;
  for(const b of $('dieTypes').children)b.setAttribute('aria-pressed',String(b.value===String(n)));
  roll.textContent='Hodiť D'+n;info.textContent='Výsledok uvidí celá družina v chate.';
  dice3D.paint(dice3D.shape(n,n),1)
 }
 for(const n of [4,6,8,10,12,20]){
  const b=btn('D'+n,()=>choose(n));b.value=n;$('dieTypes').append(b)
 }
 $('diceOpen').onclick=()=>{if(!busy){dialog.showModal();choose(sides)}};
 $('diceClose').onclick=()=>dialog.close();
 dialog.onclose=()=>cancelAnimationFrame(frame);
 roll.onclick=async()=>{
  if(busy)return;
  busy=true;roll.disabled=true;
  for(const b of $('dieTypes').children)b.disabled=true;
  const rand=new Uint32Array(1);
  do{crypto.getRandomValues(rand)}while(rand[0]>=Math.floor(4294967296/sides)*sides);
  const value=1+rand[0]%sides,body='D'+sides+' · '+value,id=token();
  try{
   const faces=dice3D.shape(sides,value),start=performance.now(),duration=motion.matches?0:1450;
   info.textContent='Kocka sa kotúľa…';
   function draw(now){
    const t=duration?Math.min(1,Math.max(0,(now-start)/duration)):1;
    dice3D.paint(faces,t);
    if(t<1)frame=requestAnimationFrame(draw)
   }
   draw(start);
   await new Promise(r=>setTimeout(r,duration));
   info.textContent=body+' · Ukladám…';
   await put('tavern/'+id,{by:uid(),name:me.name,body,roll:{sides,value},reply:'',pin:false,reactions:{},at:stamp()});
   window.campPush?.publish('tavern',id);
   info.textContent=body+' · '+(value===sides?'Maximum!':value===1?'Drak sa uškŕňa.':'Hod je v chate.');
   if(tab==='chat')bottom()
  }catch(e){info.textContent='Hod sa nepodarilo uložiť.';if(!dialog.open)fail(e)}
  finally{busy=false;roll.disabled=false;for(const b of $('dieTypes').children)b.disabled=false}
 }
}
