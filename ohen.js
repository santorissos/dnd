// Oheň má súradnice v pôvodnom obrázku. Pri orezaní sa vrstva hýbe spolu s ním.
(()=>{
 const fields=[...document.querySelectorAll('canvas[data-fire]')];
 if(!fields.length)return;
 const W=138,H=170,layer=document.createElement('canvas');
 layer.width=W;layer.height=H;
 const ctx=layer.getContext('2d'),img=ctx.createImageData(W,H),pix=img.data;
 const {abs,sin,floor,min,max}=Math,clamp=x=>max(0,min(1,x));
 const rand=Float32Array.from({length:65536},()=>Math.random()-.5);
 function n(x,y){
  let a=floor(x),b=floor(y),h=(a+b*271)&65535;
  let u=x-a,v=y-b;u*=u*(3-2*u);v*=v*(3-2*v);
  return (1-v)*(rand[h]*(1-u)+rand[(h+1)&65535]*u)+v*(rand[(h+271)&65535]*(1-u)+rand[(h+272)&65535]*u)
 }
 // A rising turbulent field breaks the flame front into drifting tongues.
 function heat(t){
  let gust=Math.min(.21,(window.campState?.wind||0)*.006)+.11*sin(t*2.7)+.09*sin(t*1.6);
  for(let j=0,k=0;j<H;j++){
   let y=1-j/H,flow=-2.25*t+y*3.5;
   let wind=gust*y+.32*y*n(5+y*3,flow*.9);
   for(let i=0;i<W;i++,k+=4){
    let x=i/W*2-1;
    let q=n(x*3+t*.36,flow),r=n(x*6-q,flow*1.8+t*.6),s=n(x*13+2*r,flow*3.2);
    let z=x-wind+(.15+y*.26)*(q+.54*r+.21*s);
    let h=y+.15*q+.08*r;
    let core=max(.79-h-abs(z)*1.32,.56-h-abs(z-.34)*1.95,.49-h-abs(z+.39)*1.82);
    let v=core+.48*q+.36*r+.22*s+.086*n(z*29,flow*6);
    v=min(v,(y-.026-x*x*.17+.03*r)*7,5*(1-y));
    if(v<-.09){pix[k+3]=0;continue}
    pix[k]=255;pix[k+1]=45+clamp(v*2.2)*208;pix[k+2]=clamp((v-.18)*1.8)*188;
    pix[k+3]=255*clamp((v+.09)*5)*clamp((y+.03+.055*s+.05*r)*5.7)
   }
  }
  ctx.putImageData(img,0,0)
 }
 function glow(c,x,y,rx,ry,col){
  c.save();c.translate(x,y);c.scale(rx,ry);
  let g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,col);g.addColorStop(1,'rgba(255,73,0,0)');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 const sparks=Array.from({length:46},()=>[Math.random(),Math.random()-.5,Math.random(),Math.random()]);
 const drops=Array.from({length:390},()=>[Math.random(),Math.random(),Math.random()]);
 function atmosphere(c,t,w,h,state){
  const {sky,sun,wind,amount,season}=state;
  c.save();
  if(sun<.25&&['spring','autumn'].includes(season)&&!['rain','snow','fog','storm','cloud'].includes(sky)){
   for(const [a,b,z] of drops.slice(0,115)){
    c.fillStyle='rgba(200,232,255,'+(.55+.35*sin(t+z*28))+')';
    c.fillRect((.28+a*.42)*w,b*.14*h,z*2,z*2)
   }
  }
  const rain=sky==='rain'||sky==='storm',snow=sky==='snow';
  if(rain||snow){
   const count=Math.floor((sky==='storm'?325:125)+Math.min(60,amount*45));
   for(let i=0;i<count;i++){
    const [a,b,z]=drops[i],speed=snow?.044+z*.10:.8+z*.9;
    const y=((b+t*speed)%1)*h,x=((a+wind*t*.0015*speed+(snow?.034*sin(t*1.1+a*93+z*10):0)+1)%1)*w;
    if(snow){
     c.fillStyle='rgba(239,249,255,'+(.28+z*.65)+')';c.beginPath();c.arc(x,y,.8+z*2.7,0,6.284);c.fill()
    }else{
     c.strokeStyle='rgba(193,225,250,'+(.12+z*.36)+')';c.lineWidth=.6+z*1.25;
     c.beginPath();c.moveTo(x,y);c.lineTo(x-(2+Math.min(12,wind*.28))*z,y-9-24*z);c.stroke()
    }
   }
  }
  if(sky==='fog'||sky==='cloud'||sky==='storm'||sky==='part'){
   const mist=sky==='fog';
   for(let i=0;i<6;i++){
    let x=w*((i*.24+t*.016)%1.6-.3),y=h*((mist?.3:.04)+sin(t*.19+i*2)*(mist?.22:.07));
    glow(c,x,y,w*.52,h*.22,'rgba(188,209,221,'+(mist?.32:sky==='part'?.11:.18)+')')
   }
  }
  c.restore()
 }

 function draw(el,t){
  const c=el.getContext('2d'),w=el.width,h=el.height;
  const [a,b,size]=el.dataset.fire.split(',').map(Number),x=a*w,y=b*h,d=size*w;
  c.clearRect(0,0,w,h);
  const f=.84+.085*sin(7*t)+.06*sin(12.4*t)+.05*sin(17.1*t);
  c.globalCompositeOperation='lighter';
  glow(c,x,y,d*1.73,d*.46,'rgba(255,92,9,'+f*.23+')');
  glow(c,x,y-d*.32,d*.89,d*.95,'rgba(255,64,5,'+f*.33+')');
  glow(c,x,y-d*.18,d*.44,d*.45,'rgba(255,117,6,'+f*.52+')');
  c.globalCompositeOperation='source-over';
  const height=d*(1.18+f*.12);
  c.drawImage(layer,x-d/2,y-height,d,height);
  c.globalCompositeOperation='lighter';
  for(let [phase,off,v,r] of sparks){
   let p=(phase+t*(.26+v*.49))%1;
   let sx=x+d*(off*.66+p*(.19*sin(t*3+phase*40)+.16*sin(t*1.3)));
   let sy=y-d*(.08+p*(.68+1.6*r));
   let alpha=sin(p*3.14159)*(.69+.3*sin(t*9+phase*50));
   c.strokeStyle='rgba(255,158,56,'+alpha+')';c.lineWidth=.9+1.9*r;
   c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+sin(phase*33+t),sy+1+4*r);c.stroke()
  }
  c.globalCompositeOperation='source-over'
  if(window.campState)atmosphere(c,t,w,h,window.campState)
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const visible=new Set();let frame=0,last=-100,paused=reduced.matches;
 const controls=[...document.querySelectorAll('.pauseFire')];
 function tick(now){
  frame=0;
  if(document.hidden||!visible.size)return;
  if(now-last>=39||paused){last=now;let t=now*.001+17;heat(t);visible.forEach(el=>draw(el,t))}
  if(!paused)frame=requestAnimationFrame(tick)
 }
 function refresh(){
  cancelAnimationFrame(frame);frame=requestAnimationFrame(tick);
  controls.forEach(b=>{b.textContent=paused?'▶':'Ⅱ';b.title=paused?'Rozpohybovať oheň':'Pozastaviť oheň';b.setAttribute('aria-label',b.title)})
 }
 controls.forEach(b=>b.onclick=()=>{paused=!paused;refresh()});
 reduced.addEventListener?.('change',()=>{paused=reduced.matches;refresh()});
 document.addEventListener('visibilitychange',refresh);window.addEventListener('camp:paint',refresh);
 const observer=new IntersectionObserver(rows=>{for(let r of rows)r.isIntersecting?visible.add(r.target):visible.delete(r.target);refresh()});
 fields.forEach(el=>observer.observe(el));refresh()
})();
