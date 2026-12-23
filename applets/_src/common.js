/* Shared helpers for the Mathematical Statistics applets. build.py inlines this file into each page. */
const $=id=>document.getElementById(id);
const C={orange:'#EA6820',teal:'#0F7B7F',amber:'#C9781E',rasp:'#B23A55',ink:'#1C2426',muted:'#5A6564',line:'#D9DEDC',bar:'#A9CFCD',soft:'#E1F1F0'};
const Q=new URLSearchParams(location.search);
const qnum=(k,d,lo,hi)=>{const v=parseFloat(Q.get(k));return isFinite(v)?Math.min(hi,Math.max(lo,v)):d;};

/* ---------- random numbers (seeded, so a link can reproduce a run) ---------- */
let seed=Math.round(qnum('seed',1+Math.floor(Math.random()*9999),1,999999)),rngState=0;
function reseed(s){seed=s;rngState=(s*2654435761)>>>0;}
reseed(seed);
function runif(){rngState=(rngState+0x6D2B79F5)|0;let t=Math.imul(rngState^rngState>>>15,1|rngState);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
function rnorm(m=0,s=1){let u;do u=runif();while(u===0);return m+s*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*runif());}
function rexp(rate=1){return-Math.log(1-runif())/rate;}
function rgamma(a,scale=1){ // Marsaglia-Tsang
  if(a<1){let u;do u=runif();while(u===0);return rgamma(a+1,scale)*Math.pow(u,1/a);}
  const d=a-1/3,c=1/Math.sqrt(9*d);
  for(;;){let x,v;do{x=rnorm();v=1+c*x;}while(v<=0);v=v*v*v;const u=runif();if(Math.log(u)<.5*x*x+d-d*v+d*Math.log(v))return d*v*scale;}
}

/* ---------- distributions ---------- */
function lgam(x){const g=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,.1208650973866179e-2,-.5395239384953e-5];let y=x,t=x+5.5;t-=(x+.5)*Math.log(t);let s=1.000000000190015;for(const c of g)s+=c/++y;return-t+Math.log(2.5066282746310005*s/x);}
const dnorm=(x,m=0,s=1)=>Math.exp(-.5*((x-m)/s)**2)/(s*Math.sqrt(2*Math.PI));
function pnorm(x,m=0,s=1){ // upper tail by continued fraction, series near 0
  const z=(x-m)/s,a=Math.abs(z);let p;
  if(a<3){let t=a,sum=a;for(let i=1;i<200;i++){t*=a*a/(2*i+1);sum+=t;if(t<1e-17*sum)break;}p=.5+sum*dnorm(a);}
  else{let f=0;for(let i=60;i>0;i--)f=i/(a+f);p=1-dnorm(a)/(a+f);}
  return z<0?1-p:p;}
const dgamma=(x,a,sc)=>x<=0?0:Math.exp((a-1)*Math.log(x/sc)-x/sc-lgam(a))/sc;
const lchoose=(n,k)=>lgam(n+1)-lgam(k+1)-lgam(n-k+1);
const dbinom=(k,n,p)=>p<=0?+(k===0):p>=1?+(k===n):Math.exp(lchoose(n,k)+k*Math.log(p)+(n-k)*Math.log(1-p));
const dnbinom=(k,r,mu)=>Math.exp(lgam(k+r)-lgam(r)-lgam(k+1)+r*Math.log(r/(r+mu))+k*Math.log(mu/(r+mu)));

/* ---------- summaries ---------- */
const sum=a=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i];return s;};
const mean=a=>sum(a)/a.length;
const ss=a=>{const m=mean(a);let s=0;for(let i=0;i<a.length;i++)s+=(a[i]-m)**2;return s;};
const sorted=a=>Float64Array.from(a).sort();
const median=a=>{const s=sorted(a),n=s.length;return n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2;};

/* ---------- number formatting ---------- */
function fmt(v,d=3){
  if(v===null||v===undefined||Number.isNaN(v))return'–';
  if(!isFinite(v))return v>0?'∞':'−∞';
  const a=Math.abs(v);let s;
  if(a!==0&&(a<1e-4||a>=1e7)){const[m,e]=v.toExponential(2).split('e');s=m+'×10'+[...String(+e)].map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]||'⁻').join('');}
  else if(a>=1000)s=v.toLocaleString('en-US',{maximumFractionDigits:a>=1e4?0:1});
  else s=v.toFixed(a>=100?Math.min(d,1):a>=10?Math.min(d,2):d);
  return s.replace('-','−');}
const hat=s=>`<span class="hat">${s}</span>`;
function ticks(lo,hi,n=6){const raw=(hi-lo)/n,p=10**Math.floor(Math.log10(raw)),r=raw/p,st=(r<1.5?1:r<3.5?2:r<7.5?5:10)*p,o=[];for(let k=Math.ceil(lo/st-1e-9);k*st<=hi+st*1e-9;k++)o.push(+(k*st).toPrecision(12));return o;}
function tick(v){if(v===0)return'0';const a=Math.abs(v);if(a<1e-3||a>=1e7)return fmt(v).replace(/\.00×/,'×');return(+v.toPrecision(6)).toLocaleString('en-US',{maximumFractionDigits:6}).replace('-','−');}

/* ---------- canvas ---------- */
const big=()=>document.body.classList.contains('present')?1.25:1;
const mono=(s=13)=>Math.round(s*big())+'px "IBM Plex Mono",ui-monospace,Menlo,monospace';
const sans=(s=15,w='')=>w+' '+Math.round(s*big())+'px "Source Sans 3","Segoe UI",system-ui,sans-serif';
const boards=[];
function board(id,height,draw){
  const cv=$(id),ctx=cv.getContext('2d'),b={cv,ctx,W:0,H:0};
  b.draw=()=>{if(!b.W)return;ctx.clearRect(0,0,b.W,b.H);draw(b);};
  b.resize=()=>{const w=cv.clientWidth;if(w<20)return;const h=typeof height==='function'?height(w):height,d=window.devicePixelRatio||1;cv.style.height=h+'px';cv.width=Math.round(w*d);cv.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);b.W=w;b.H=h;b.draw();};
  new ResizeObserver(()=>{if(cv.clientWidth!==b.W)b.resize();}).observe(cv);
  boards.push(b);return b;}
class Pane{
  constructor(b,x,y,w,h,xr,yr){Object.assign(this,{b,c:b.ctx,x,y,w,h,xr,yr});}
  X(v){return this.x+(v-this.xr[0])/(this.xr[1]-this.xr[0])*this.w;}
  Y(v){return this.y+this.h-(v-this.yr[0])/(this.yr[1]-this.yr[0])*this.h;}
  inv(px){return this.xr[0]+(px-this.x)/this.w*(this.xr[1]-this.xr[0]);}
  invY(py){return this.yr[0]+(this.y+this.h-py)/this.h*(this.yr[1]-this.yr[0]);}
  clip(f){const c=this.c;c.save();c.beginPath();c.rect(this.x-1,this.y-4,this.w+2,this.h+4);c.clip();f();c.restore();}
  axis(label){const c=this.c,y=this.y+this.h;c.strokeStyle=C.muted;c.lineWidth=1;seg(c,this.x,y,this.x+this.w,y);
    c.fillStyle=C.muted;c.font=mono();c.textAlign='center';c.textBaseline='top';
    let last=-1e9;for(const t of ticks(this.xr[0],this.xr[1],Math.max(3,this.w/(80*big())))){const X=this.X(t),s=tick(t),w=c.measureText(s).width;seg(c,X,y,X,y+5);if(X-w/2>last+6){c.fillText(s,X,y+9);last=X+w/2;}}
    if(label){c.font=sans(14);c.fillText(label,this.x+this.w/2,y+9+16*big());}}
  yaxis(n=4){const c=this.c;c.font=mono(12);c.textAlign='right';c.textBaseline='middle';for(const t of ticks(this.yr[0],this.yr[1],n)){const Y=this.Y(t);c.strokeStyle=C.line;c.lineWidth=1;seg(c,this.x,Y,this.x+this.w,Y);c.fillStyle=C.muted;c.fillText(tick(t),this.x-7,Y);}}
  curve(f,col,lw=2.5,dash=[]){const c=this.c;this.clip(()=>{c.strokeStyle=col;c.lineWidth=lw;c.setLineDash(dash);c.beginPath();let on=false;for(let i=0;i<=this.w;i+=1){const v=f(this.inv(this.x+i));if(!isFinite(v)){on=false;continue;}const Y=Math.min(this.Y(v),this.y+this.h+1e4);on?c.lineTo(this.x+i,Y):c.moveTo(this.x+i,Y);on=true;}c.stroke();c.setLineDash([]);});}
  area(f,col){const c=this.c;this.clip(()=>{c.fillStyle=col;c.beginPath();c.moveTo(this.x,this.y+this.h);for(let i=0;i<=this.w;i++)c.lineTo(this.x+i,this.Y(f(this.inv(this.x+i))));c.lineTo(this.x+this.w,this.y+this.h);c.fill();});}
  vline(v,col,lw=2,dash=[]){if(v<this.xr[0]||v>this.xr[1])return;const c=this.c;c.strokeStyle=col;c.lineWidth=lw;c.setLineDash(dash);seg(c,this.X(v),this.y,this.X(v),this.y+this.h);c.setLineDash([]);}
  title(t,y=this.y-9*big()){const c=this.c;c.fillStyle=C.ink;let z=15;do c.font=sans(z,'600');while(c.measureText(t).width>this.b.W-this.x-4&&--z>10);c.textAlign='left';c.textBaseline='alphabetic';c.fillText(t,this.x,y);}
}
function seg(c,x1,y1,x2,y2){c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
function dot(c,x,y,r,fill,stroke='#fff'){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=1.5;c.strokeStyle=stroke;c.stroke();}}
function tri(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(x-r,y+1.6*r);c.lineTo(x+r,y+1.6*r);c.fill();}
/* text with a white backing, kept inside [lo,hi] */
function tagText(c,s,x,y,col,lo,hi,align='center'){c.font=sans(14,'600');c.textBaseline='middle';const w=c.measureText(s).width;let l=align==='left'?x:align==='right'?x-w:x-w/2;l=Math.max(lo,Math.min(hi-w,l));c.fillStyle='rgba(255,255,255,.88)';c.fillRect(l-3,y-10*big(),w+6,20*big());c.fillStyle=col;c.textAlign='left';c.fillText(s,l,y);}
/* pointer dragging: hit(x,y) returns a handle or null; move(handle,x,y) */
function draggable(b,hit,move){
  const pos=e=>{const r=b.cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top];};let h=null;
  b.cv.addEventListener('pointerdown',e=>{h=hit(...pos(e));if(h!==null){b.cv.setPointerCapture(e.pointerId);b.cv.style.touchAction='none';b.cv.style.cursor='grabbing';move(h,...pos(e));e.preventDefault();}});
  b.cv.addEventListener('pointermove',e=>{if(h!==null)move(h,...pos(e));else b.cv.style.cursor=hit(...pos(e))!==null?'grab':'default';});
  for(const t of['pointerup','pointercancel'])b.cv.addEventListener(t,()=>{h=null;b.cv.style.touchAction='';});
  b.cv.addEventListener('touchstart',e=>{const r=b.cv.getBoundingClientRect(),t=e.touches[0];if(hit(t.clientX-r.left,t.clientY-r.top)!==null)e.preventDefault();},{passive:false});}

/* ---------- guided steps with a prediction before each demo ---------- */
function guide(steps){
  let i=0;const done=steps.map(()=>null),el=$('guide');
  function render(){
    const s=steps[i],a=done[i];
    el.innerHTML=`<p class="series">Step ${i+1} of ${steps.length}</p><h2>${s.title}</h2><p>${s.text}</p><p class="tag">Think first</p><p>${s.ask}</p><div class="opts">${s.opts.map((o,j)=>`<button data-j="${j}" ${a!==null?'disabled':''} class="${a===null?'':j===s.ans?'ok':j===a?'no':''}">${o}</button>`).join('')}</div><div aria-live="polite">${a===null?'':`<div class="fb"><b>${a===s.ans?'Yes.':'Not quite.'}</b> ${s.why}</div>`}</div><div class="nav"><button id="gB" ${i?'':'disabled'}>Back</button><button id="gN" class="pri" ${i<steps.length-1?'':'disabled'}>Next</button></div>`;
    el.querySelectorAll('.opts button').forEach(b=>b.onclick=()=>{done[i]=+b.dataset.j;render();if(s.after)s.after();});
    $('gB').onclick=()=>go(i-1);$('gN').onclick=()=>go(i+1);}
  function go(k){i=k;render();steps[i].setup();}
  render();return{go,start:()=>steps[0].setup()};}

/* ---------- page furniture ---------- */
function page(state,rcode){ // state() -> object for the link; rcode() -> R snippet
  $('seedLab').textContent=seed;
  $('present').onclick=()=>{const on=document.body.classList.toggle('present');$('present').setAttribute('aria-pressed',on);boards.forEach(b=>b.resize());};
  $('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();
  document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)&&e.target.type!=='checkbox'&&e.target.type!=='range')return;if(e.key==='p'||e.key==='P')$('present').click();if(e.key==='f'||e.key==='F')$('full').click();});
  const copy=(txt,b)=>{const t=b.textContent,ok=()=>{b.textContent='Copied';setTimeout(()=>b.textContent=t,1400);};
    const old=()=>{const a=document.createElement('textarea');a.value=txt;document.body.append(a);a.select();document.execCommand('copy');a.remove();ok();};
    navigator.clipboard?navigator.clipboard.writeText(txt).then(ok,old):old();};
  $('link').onclick=()=>copy(location.href.split(/[?#]/)[0]+'?'+new URLSearchParams({...state(),seed}),$('link'));
  $('rcopy').onclick=()=>copy($('rcode').textContent,$('rcopy'));
  page.r=()=>{$('rcode').textContent=rcode();$('seedLab').textContent=seed;};page.r();
  document.fonts&&document.fonts.ready.then(()=>boards.forEach(b=>b.draw()));}
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
