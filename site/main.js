import {VS,SCENE,PLATE} from './shaders.js';
import {stone} from './stone.js';
import {archive} from './archive.js';
import {chapters} from './chapters.js';
import {films} from './films.js';
import {tower} from './tower.js';
import {ride} from './ride.js';
import {sky} from './sky.js';
import {cinema,player,length as reelLength} from './cinema.js';
import {sound} from './sound.js';
import {weight} from './weight.js';
import {full,place} from './full.js';
import {RIDE} from './elements.js';
const $=s=>document.querySelector(s),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>k*k*(3-2*k);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const G=document.createElement('canvas'),gl=G.getContext('webgl2',{alpha:true,antialias:false,powerPreference:'high-performance'});
function prog(fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,fs]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const a=gl.getActiveUniform(p,i);u[a.name]=[gl.getUniformLocation(p,a.name),a.type]}return{p,u}}
let scene;if(gl)scene=prog(SCENE);else document.body.classList.add('nogl');
// The Blender renders, one per panel. Until one has loaded (or if it cannot), the simpler live version stands in.
// Each pic keeps the camera it was rendered with, so live effects land in the right place.
const FLAT={uRo:[0,0,0],uTa:[0,0,1],uF:1,uDep:[5,5],uShield:0,uFrame:-1},ARENA={...FLAT,uAsp:2.409,uLift:1.5,uTone:[.45,.45,.45]};
const PICS={
  shield:{src:'door',dep:'door-depth',cam:{uRo:[0,1.45,3.5],uTa:[0,1.2,7.5],uF:1.75,uAsp:2.4,uDep:[1,11],uShield:1,uFrame:-1,uLift:1.12},move:()=>[0,0,0]},
  wide:{src:'wide',dep:'wide-depth',cam:{uRo:[0,1.2,-4.75],uTa:[0,3,12],uF:1.55,uAsp:2.4,uDep:[0,20],uShield:0,uFrame:-1,uLift:1.7},move:k=>[0,0,mix(-.15,.75,k)]},
  drop:{src:'drop',cam:{uRo:[0,.5,.6],uTa:[0,4.9,8],uF:.98,uAsp:.8,uDep:[0,20],uShield:0,uLift:1.0},frame:k=>17*clamp((k-.12)*1.6),move:()=>[0,0,0]},
  face:{src:'face',dep:'face-depth',cam:{uRo:[1.2,1.55,1.2],uTa:[0,1.35,7.5],uF:1.7,uAsp:1.6,uDep:[0,20],uShield:0,uFrame:-1,uLift:1.45},move:k=>[mix(.16,-.16,k),0,0]},
  oath:{src:'closeup',cam:{uRo:[0,0,0],uTa:[0,0,1],uF:1,uAsp:2,uDep:[5,5],uShield:0,uFrame:-1,uLift:1.05},move:k=>{const g=ease(clamp((k-.2)/.5));return innerWidth>760?[1.0*g,.55*g,mix(.45,1.7,g)]:[mix(1.5,1.7,g),.5*g,mix(.45,1.5,g)]}},
  guard:{src:'fight',cam:{uRo:[0,0,0],uTa:[0,0,1],uF:1,uAsp:2,uDep:[5,5],uShield:0,uFrame:-1,uLift:1.9},move:k=>[mix(-.45,-.1,k),.68,mix(.45,.6,k)]},
  far:{src:'far',dep:'far-depth',cam:{uRo:[0,0,0],uTa:[0,0,1],uF:2.3,uAsp:2.4,uDep:[0,80],uShield:0,uFrame:-1,uLift:1.25,uTone:[.62,.42,.25]},move:k=>[mix(-.8,.8,k),0,0]},
  carve:{src:'carve',dep:'carve-depth',cam:{uRo:[0,0,0],uTa:[0,0,1],uF:1.35,uAsp:1.9,uDep:[0,40],uShield:0,uFrame:-1,uLift:1.7,uTone:[.62,.42,.25]},move:k=>[mix(-.3,.3,k),0,0]},
  low:{src:'low',dep:'low-depth',cam:{uRo:[0,0,0],uTa:[0,0,1],uF:1.25,uAsp:1.35,uDep:[0,40],uShield:0,uFrame:-1,uLift:1.5,uTone:[.62,.42,.25]},move:k=>[mix(.12,-.12,k),0,0]},
  listen:{src:'listen',dep:'listen-depth',cam:{uRo:[0,0,0],uTa:[0,0,1],uF:1.75,uAsp:2.4,uDep:[0,40],uShield:0,uFrame:-1,uLift:1.3,uTone:[.62,.42,.25],uDust:[1,.72,.42]},move:()=>[0,0,0]},
  enter:{src:'enter',dep:'enter-depth',cam:{uRo:[0,0,0],uTa:[0,0,1],uF:1.1,uAsp:2.4,uDep:[0,40],uShield:0,uFrame:-1,uLift:1.25,uTone:[.58,.30,.27]},move:k=>[mix(-.25,.25,k),0,0]},
  keeper:{src:'keeper',dep:'keeper-depth',cam:{uRo:[0,0,0],uTa:[0,0,1],uF:1.35,uAsp:1.35,uDep:[0,40],uShield:0,uFrame:-1,uLift:1.38,uTone:[.58,.30,.27]},move:k=>[mix(-.12,.12,k),0,0]},
  wind:{src:'wind',dep:'wind-depth',cam:{uRo:[0,0,0],uTa:[0,0,1],uF:1.5,uAsp:0.82,uDep:[0,40],uShield:0,uFrame:-1,uLift:1.28,uTone:[.58,.30,.27]},move:k=>[mix(-.12,.12,k),0,0]},
  hall:{src:'hall',dep:'hall-depth',cam:{uRo:[0,0,0],uTa:[0,0,1],uF:1.75,uAsp:2.4,uDep:[0,40],uShield:0,uFrame:-1,uLift:1.35,uTone:[.58,.30,.27],uDust:[1,.78,.5]},move:()=>[0,0,0]},
  voice:{src:'voice',cam:{...FLAT,uAsp:2.4,uLift:1.75,uTone:[.62,.42,.25]},move:k=>[0,mix(0,.55,k),mix(.1,1.6,k)]},
  square:{src:'arena',cam:{...ARENA},move:k=>[mix(-.12,.12,k),0,mix(.1,.45,k)]},
  crowd:{src:'arena',cam:{...ARENA,uZoom:2.5,uPan:[-3.05,-1.35],uLift:1.9},move:k=>[mix(-.12,.12,k),0,0]},
  lone:{src:'arena',cam:{...ARENA,uZoom:4.6,uPan:[-3.2,1.55],uLift:1.35},move:k=>[0,0,mix(0,.35,k)]},
  tower:{src:'arena',cam:{...ARENA,uZoom:1.25,uPan:[-.2,.32],uDust:[.8,.8,.8]},move:()=>[0,0,0]},
  chani:{src:'chani',cam:{...FLAT,uAsp:1.35,uLift:1.75,uTone:[.70,.40,.20]},move:k=>[mix(-.04,.04,k),0,mix(.05,.35,k)]},
  maw:{src:'maw',cam:{...FLAT,uAsp:1,uLift:1.35,uTone:[.62,.36,.19]},move:k=>[0,0,mix(.1,1.5,k)]},
  reins:{src:'rise-ink',cam:{...FLAT,uAsp:16/9,uZoom:3.1,uPan:[.32,2.02],uLift:1.35,uTone:[.70,.40,.20]},move:k=>[0,0,mix(0,.25,k)]},
  back:{src:'back',cam:{...FLAT,uAsp:2.4,uLift:1.45,uTone:[.66,.38,.20],uDust:[1,.75,.45]},move:k=>[mix(-.1,.1,k),0,mix(0,.35,k)]}};
let plate=null,rideP=null,wormTex=null,noRide=!gl;const readyRide=()=>{if(!rideP&&!noRide)try{rideP=prog(RIDE);gl.useProgram(rideP.p);gl.uniform1i(rideP.u.tA[0],0)}catch(e){noRide=true;console.error(e)}return!!rideP};
const need=n=>{const c=PICS[n];if(!gl||!c||c.asked)return;c.asked=true;Promise.all([grab(c.src),c.dep?grab(c.dep):null]).then(t=>c.tex=t).catch(()=>console.warn(`Render "${c.src}" is missing, using the live version.`))},grabbed={};let grab;
if(gl){const load=src=>new Promise((ok,no)=>{const i=new Image(),t=gl.createTexture();i.onload=()=>{gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);ok(t)};i.onerror=no;i.src=`img/${src}.webp`});
  plate=prog(PLATE);gl.useProgram(plate.p);gl.uniform1i(plate.u.tA[0],0);gl.uniform1i(plate.u.tD[0],1);
  load('worm-back').then(t=>wormTex=t).catch(()=>{});setTimeout(readyRide,3200);
  grab=src=>grabbed[src]??=load(src)}
const pic=(name,k,extra)=>{const c=PICS[name];gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,c.tex[0]);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,c.tex[1]??c.tex[0]);
  return{uTone:[.36,.52,.54],uDust:[.75,.92,1],uLamp:[0,0,0],uPan:[0,0],uZoom:1,uBreach:0,uHit:none,uInk:1,...c.cam,uMove:c.move(k),...(c.frame&&{uFrame:c.frame(k)}),...(c.shield&&{uShield:c.shield(k)}),...(c.pan&&{uPan:c.pan(k)}),...extra}};
const look={x:0,y:0};
// Every picture is drawn on one hidden canvas and copied to where it belongs.
function paint(cv,pr,set,w,h){
  if(!gl)return;w=Math.max(2,Math.round(w));h=Math.max(2,Math.round(h));
  if(G.width<w||G.height<h){G.width=Math.max(G.width,w);G.height=Math.max(G.height,h)}
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  gl.viewport(0,0,w,h);gl.useProgram(pr.p);
  for(const k in set){const u=pr.u[k]??pr.u[k+'[0]'];if(!u)continue;const v=set[k];u[1]===gl.FLOAT?gl.uniform1f(u[0],v):u[1]===gl.FLOAT_VEC2?gl.uniform2fv(u[0],v):u[1]===gl.FLOAT_VEC4?gl.uniform4fv(u[0],v):gl.uniform3fv(u[0],v)}
  gl.uniform2f(pr.u.uR[0],w,h);gl.drawArrays(gl.TRIANGLES,0,3);
  const x=cv.getContext('2d');x.clearRect(0,0,w,h);x.drawImage(G,0,G.height-h,w,h,0,0,w,h)}

const none=new Float32Array(12).fill(-99);
const SHOTS={
  wide:k=>({uRo:[0,1.2,mix(-6,-3.5,k)],uTa:[0,3.0,12],uF:1.55,uDrop:0,uShield:0}),
  drop:k=>({uRo:[0,.5,.6],uTa:[0,4.9,8],uF:.98,uDrop:clamp(k*1.15),uShield:0}),
  face:k=>({uRo:[mix(1.5,.9,k),1.55,1.2],uTa:[0,1.35,7.5],uF:1.7,uDrop:1,uShield:0}),
  guard:k=>({uRo:[mix(-1.5,-1.1,k),.45,5.3],uTa:[.05,1.25,7.5],uF:1.45,uDrop:0,uShield:clamp(k*3-1)}),
  oath:k=>({uRo:[-.3,1.62,mix(6.2,6.7,k)],uTa:[0,1.68,7.5],uF:1.9,uDrop:0,uShield:0}),
  shield:()=>({uRo:[0,1.45,3.5],uTa:[0,1.2,7.5],uF:1.75,uDrop:0,uShield:1})};
const panels=[...document.querySelectorAll('.panel')].map(el=>({el,cv:el.querySelector('canvas'),shot:el.dataset.shot,say:el.dataset.say,on:false,last:-9}));
const io=new IntersectionObserver(es=>es.forEach(e=>panels.find(p=>p.el===e.target).on=e.isIntersecting),{rootMargin:'80px'});panels.forEach(p=>io.observe(p.el));
// pictures are fetched when their panel is three screens away
const near_=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){need(panels.find(p=>p.el===e.target).shot);near_.unobserve(e.target)}}),{rootMargin:'300% 0px'});panels.forEach(p=>near_.observe(p.el));

// The Navigator: a cut-out picture that leans towards the pointer; the light in his visor answers what happens
const nav=$('#nav'),say=$('#say'),mute=$('#mute');let sayUntil=0,sayRank=0;const navc=$('#navc');let lean=0,glow=.35,duck=0,hideHim=false,up=0,shown=false,hid=1,clear=0,wait=0;
function pose(t,look,heat,talk){lean+=(look-lean)*.06;const w=Math.min(heat/2.4,1);duck+=((hideHim?1.05:0)-duck)*.2;glow+=((.3+.5*talk+.5*w)-glow)*.12;
  navc.style.transform=calm?'none':`translateY(${(4+Math.sin(t*.8)*3+duck*navc.offsetHeight).toFixed(2)}px) rotate(${(lean*3.2+w*Math.sin(t*31)*.9).toFixed(2)}deg)`;
  navc.style.setProperty('--glow',(glow+(calm?0:.08*Math.sin(t*(1.3+w*9)))).toFixed(3))}

function speak(t,secs=5,rank=0){const now=performance.now();if(now<sayUntil&&rank<sayRank)return false;say.textContent=t;if(!shown)say.classList.add('tuck');say.classList.add('on');wait=0;clear=.25;sayUntil=now+secs*1e3;sayRank=rank;return true}
// Keep clear of anything people need to read or press. His words belong to him: the box stays where it opened, beside him, and fades when he ducks or something comes past.
// It takes another place only while it is out of sight, and a line waits three seconds at most for its turn.
const busyBits=[...document.querySelectorAll('.cap,.speech span,.enter,.title,.tag')];
function makeRoom(dt){
  const near=[];for(const e of busyBits){const r=e.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight&&(!e.matches('.speech span')||+e.style.getPropertyValue('--o')>.02))near.push(r)}
  const th=$('#thump').getBoundingClientRect(),hd=$('header').getBoundingClientRect(),n=nav.getBoundingClientRect(),pad=12;
  const hit=(l,t,r,b,L)=>L.some(q=>q.left<r&&q.right>l&&q.top<b&&q.bottom>t);
  const nl=n.left+navc.offsetLeft,nt=n.top+navc.offsetTop;hideHim=hit(nl,nt-6,nl+navc.offsetWidth,innerHeight,near);
  if(calm)navc.style.visibility=hideHim?'hidden':'visible';
  hid=shown?0:hid+dt;if(!say.classList.contains('on')){shown=false;return}
  const l=n.left+say.offsetLeft,t=n.top+say.offsetTop,w=say.offsetWidth,h=say.offsetHeight,all=[...near,th,hd],free=u=>!hit(l-4,t-u-pad,l+w+4,t-u+h+pad,all);
  const away=hideHim||duck>.3;if(shown){if(!away&&free(up))return;shown=false;clear=0;say.classList.add('tuck');return}
  let spot=-1;if(!away)for(let u=Math.max(0,t+h+10-innerHeight);u<navc.offsetHeight*.8;u+=12)if(free(u)){spot=u;break}
  clear=spot<0?0:clear+dt;if(clear>.25&&hid>.25){up=spot;say.style.setProperty('--up',-up+'px');say.classList.remove('tuck');shown=true}else if(wait<3){wait+=dt;sayUntil+=dt*1e3}}
mute.onclick=()=>{const q=nav.classList.toggle('off');mute.setAttribute('aria-pressed',q);mute.textContent=q?'Call the Navigator':'Quiet the Navigator'};
const ptr={x:0,y:0};for(const k of['pointermove','pointerdown'])addEventListener(k,e=>{ptr.x=e.clientX;ptr.y=e.clientY},{passive:true});

// Uneven steps: steady scrolling wakes the worm, uneven scrolling does not.
let heat=0,vel=0,avg=0,lastY=scrollY,told=0,eaten=calm,busy=false,keys=0;
addEventListener('keydown',()=>keys=performance.now());
const WARN=[[.9,'Softer. You walk like a drum.'],[1.9,'Break your step. It is listening.']];
function walk(dt){
  const real=(scrollY-lastY)/dt,raw=ground?.live?ground.hand:real;lastY=scrollY; // the worm listens to the visitor's hand, not to the heavy page
  vel+=(raw-vel)*(1-Math.exp(-dt*9));avg+=(vel-avg)*(1-Math.exp(-dt*2.2));
  const v=Math.abs(vel),moving=v>160,steady=moving&&vel*avg>0&&Math.abs(v-Math.abs(avg))<Math.max(Math.abs(avg),v)*.55;
  if(calm||performance.now()-keys<1500){heat=0;return}
  if(story.on||reel.on||heaven.on||taking){heat=Math.max(0,heat-dt*1.1);return} // the openings are safe ground
  heat=clamp(heat+dt*(steady?ground?.live?clamp(Math.abs(real)/Math.max(v,1),.3,1):1:moving?-.25:-1.1),0,3.2);
  if(told<2&&heat>WARN[told][0]){speak(WARN[told][1],3.5,2+told);told++}
  if(heat<.05)told=0;
  if(heat>=3){if(!eaten)swallow();else heat=1.9}}
// The worm rises over the page, and Chani stops it. Once per visit.
const MAW=new Image();addEventListener('scroll',()=>{MAW.src='img/worm-mouth.webp';$('#chani img').src='img/chani-ink.webp'},{once:true,passive:true});
function swallow(){
  eaten=busy=true;const y=scrollY,cv=$('#worm'),x=cv.getContext('2d'),her=$('#chani'),t0=performance.now();cv.width=innerWidth;cv.height=innerHeight;cv.style.display='block';her.hidden=false;document.body.classList.add('held');speak('Too late.',1.2,9);snd.hit('roar');setTimeout(()=>snd.hit('surge'),4900);
  const W=cv.width,H=cv.height,G=[...Array(90)].map((_,i)=>({x:Math.random(),r:.03+.10*Math.random(),d:Math.random(),v:.5+Math.random()}));
  (function f(now){const t=(now-t0)/1e3;x.clearRect(0,0,W,H);
    const rise=ease(clamp(t/1.5)),hold=clamp((t-1.5)/.3),sink=ease(clamp((t-4.9)/1.3)),q=(1-hold*.85)*rise*(1-sink),S=Math.max(W,H)*mix(.55,1.75,rise)*(1-.25*sink),cx=W/2+Math.sin(t*37)*9*q,cy=mix(H*1.55,H*.52,rise)+H*1.5*sink+Math.sin(t*29)*9*q;
    x.fillStyle=`rgba(38,20,9,${(.62*rise*(1-sink)).toFixed(3)})`;x.fillRect(0,0,W,H);
    if(MAW.naturalWidth){x.save();x.translate(cx,cy);x.rotate(.05*Math.sin(t*.9)+.10*sink);x.drawImage(MAW,-S/2,-S/2,S,S);x.restore()}else{x.fillStyle='#2b190d';x.beginPath();x.arc(cx,cy,S*.42,0,7);x.fill()}
    for(const g of G){const u=(t*.45*g.v+g.d)%1,r=g.r*Math.max(W,H)*(.6+u),a=.42*rise*(1-sink*.6)*Math.sin(u*3.14)*(1-hold*.45),gx=W*(g.x<.5?g.x*.8-.05:1.05-(1-g.x)*.8),gy=H*(1.08-u*.75),gr=x.createRadialGradient(gx,gy,0,gx,gy,r);gr.addColorStop(0,`rgba(203,145,88,${a.toFixed(3)})`);gr.addColorStop(1,'rgba(203,145,88,0)');x.fillStyle=gr;x.fillRect(gx-r,gy-r,2*r,2*r)}
    her.classList.toggle('on',t>1.7&&t<5.6);her.classList.toggle('two',t>3.3);
    if(t<6.3)requestAnimationFrame(f);else{cv.style.display='none';her.hidden=true;her.classList.remove('on','two');document.body.classList.remove('held');scrollTo({top:y,behavior:'instant'});lastY=scrollY;vel=avg=heat=told=0;busy=false;speak('She will not always be here. Break your step.',5,3)}
  })(t0)}

// The dive
const dive=$('#dive'),dc=$('#dc'),tip=$('#tip'),hint=$('#hint'),sand=stone(calm),hall=archive(calm),eye=tower(calm),rider=ride(),heaven=sky(calm,paint),cin=cinema(calm,gl,prog,paint),screen_=player(calm,cin);let gate=$('#gate'),enter=$('.enter');
const D={name:'shield',card:0,on:false,p:0,dir:0,scale:.75,hits:Float32Array.from(none),hi:0,breach:0,inside:0,tx:0,ty:1.3,px:0,py:0,sp:0,blocked:0,seen:false,cool:0};
const toUV=(x,y)=>[(2*x-innerWidth)/innerHeight,(innerHeight-2*y)/innerHeight];
document.querySelectorAll('.enter').forEach(b=>b.onclick=()=>{if(b.dataset.dive==='ride'){ridden();if(calm||!readyRide()){land();return}}enter=b;gate=b.closest('.panel,.hold');D.name=b.dataset.dive;D.card=0;D.on=true;D.dir=1;D.p=calm?1:0;D.breach=D.inside=D.blocked=D.sp=0;D.hits.set(none);D.tx=-1.1;D.ty=-.5;D.moved=false;dive.hidden=false;dive.className=D.name;document.body.classList.add('held');lastY=scrollY;
  for(const c of dive.querySelectorAll('.card'))c.classList.toggle('now',c.dataset.for===D.name);$('#show').textContent='Show the project';
  if(D.name==='stone'){dive.setAttribute('aria-label','AbiLang');hint.textContent='';sand.open();sand.focus()}
  else if(D.name==='archive'){dive.setAttribute('aria-label','Seraph');hall.open();$('#light').focus({preventScroll:true})}
  else if(D.name==='tower'){dive.setAttribute('aria-label','SHAR');eye.open();eye.focus()}
  else if(D.name==='cinema'){dive.setAttribute('aria-label',b.getAttribute('aria-label')??'Scene');hint.textContent='';screen_.open(b.dataset.reel);$('#play').focus({preventScroll:true})}
  else if(D.name==='ride'){dive.setAttribute('aria-label','The ride');rider.open();heaven.again();dive.focus({preventScroll:true})}
  else{dive.setAttribute('aria-label','Sentinel');hint.textContent='Try to reach him.';$('#back').focus({preventScroll:true})}});
const leave=()=>{if(!D.on)return;if(D.name==='ride'){rider.skip();return}D.dir=-1;if(calm)D.p=0;dive.className=D.name;tip.style.opacity=0};
$('#back').onclick=leave;$('#show').onclick=()=>{if(D.name!=='shield')$('#show').textContent=dive.classList.toggle('in')?'Hide the project':'Show the project';else D.inside=9};
addEventListener('keydown',e=>{if(!D.on)return;if(e.key==='Escape')leave();if(e.key==='Tab'){const f=[...dive.querySelectorAll('button,a,textarea')].filter(n=>n.offsetParent&&getComputedStyle(n).visibility!=='hidden'),i=f.indexOf(document.activeElement);e.preventDefault();f[(i+(e.shiftKey?-1:1)+f.length)%f.length].focus()}});
dc.addEventListener('pointermove',()=>D.moved=true);
// The ride is part of the story: scrolling down to its page starts it, once a visit. It can always be skipped, and both ways end under the sky.
const hooks=$('[data-dive=ride]'),hookPanel=hooks.closest('.panel');let rode=false,wasBelow=null,taking=false,settled=false; // the ride is part of the story: it starts by itself on every visit, once. settled: the browser has finished putting a refreshed page back where it was
{const settle=()=>{settled=true};if(document.readyState==='complete')settle();else addEventListener('load',()=>setTimeout(settle,400));for(const e of['wheel','touchmove','pointerdown','keydown'])addEventListener(e,settle,{once:true,passive:true,capture:true})} // a visitor who is already moving does not have to wait for that
function ridden(){rode=true;hooks.textContent='Ride again'}
function hookVisitor(){const r=hookPanel.getBoundingClientRect(),at=r.top+r.height/2-innerHeight/2,came=wasBelow!==null&&wasBelow>0&&at<=0;wasBelow=at;
  if(!came||!settled||rode||taking||calm||noRide)return;taking=true;need('back');document.body.classList.add('held');scrollTo({top:scrollY+at,behavior:'instant'});lastY=scrollY;wasBelow=0;speak('She is holding out the hooks. Take them.',2,8);
  setTimeout(()=>{taking=false;hooks.click();if(!D.on)document.body.classList.remove('held')},900)}
/** the ride is over: the page takes the same view and carries on from there */
function land(){D.on=false;D.dir=0;D.p=0;rider.close();snd.stir();dive.hidden=true;dive.className='';document.body.classList.remove('held');scrollTo({top:heaven.rest(),behavior:'instant'});lastY=scrollY;wasBelow=-1;vel=avg=heat=told=0;$('#sky').classList.add('lit');$('#sky h2').focus({preventScroll:true})}
const E={x:0,y:-.075,rx:.44,ry:.57}; // where the shield sits on screen
function shield(dt,T){
  const[mx,my]=toUV(ptr.x,ptr.y);const sp=Math.hypot(mx-D.px,my-D.py)/dt;D.px=mx;D.py=my;D.sp+=(sp-D.sp)*(1-Math.exp(-dt*14));
  if(!D.moved)return;tip.style.opacity=D.breach>.5?0:1;D.cool-=dt;
  const q=(x,y)=>Math.hypot((x-E.x)/E.rx,(y-E.y)/E.ry),was=q(D.tx,D.ty),k=1-Math.exp(-dt*18);
  let nx=mix(D.tx,mx,k),ny=mix(D.ty,my,k),now=q(nx,ny);
  if(was>=1&&now<1&&(D.sp>.5||Math.hypot(mx-D.tx,my-D.ty)>.1)){const s=1.02/now;nx=E.x+(nx-E.x)*s;ny=E.y+(ny-E.y)*s;
    if(D.cool<=0){D.hits.set([nx,ny,T],D.hi*3);D.hi=(D.hi+1)%4;D.cool=.16;D.blocked++;if(D.blocked===2)hint.textContent='Too fast. The shield stops anything quick.';if(D.blocked===7)hint.textContent='Slower. Let it barely move.'}}
  D.tx=nx;D.ty=ny;if(q(nx,ny)<.93)D.inside+=dt;else if(D.inside<1)D.inside=0;
  tip.style.transform=`translate(${(nx*innerHeight+innerWidth)/2}px,${(innerHeight-ny*innerHeight)/2}px)`}

const oath=$('#oath'),words=[...oath.querySelectorAll('span')];
// Sound: one switch in the header, one inside the scenes, and the M key
const snd=sound(),sndB=[...document.querySelectorAll('.snd')];
const flip=async()=>{const on=await snd.toggle();for(const b of sndB){b.dataset.on=on;b.querySelector('span').textContent=on?'Turn sound off':'Turn sound on'}};
sndB.forEach(b=>{b.onclick=e=>{e.stopPropagation();flip()};b.addEventListener('pointerenter',snd.warm,{once:true})});addEventListener('keydown',e=>{if(e.key.toLowerCase()==='m'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&!e.target.closest?.('textarea,input'))flip()});
// The disc: what is playing, and a way to stop only the music
const disc=$('#disc');disc.onclick=()=>{snd.music.mute=!snd.music.mute;turn()};
function turn(){const M=snd.music,n=M.name||(snd.track==='opening'?'Kiss the Ring':''),show=snd.on&&M.between&&(!!n||M.mute||M.hush),t=M.mute?'Play the music':n||disc.dataset.t;disc.classList.toggle('on',show);disc.classList.toggle('still',M.mute);disc.classList.toggle('dive',D.on);disc.dataset.at=D.on?D.name:'';
  if(show&&disc.dataset.t!==t){disc.dataset.t=t;disc.lastElementChild.textContent=t;disc.setAttribute('aria-label',M.mute?t:`Stop the music. Playing: ${t}`)}}
const heard={i:-1,burst:-1,hits:0,breach:false,found:0,p:0,said:'',seen:''};
function listen(best){
  const P=reel.pro,f=reel.now,q={heat,taking,in:D.on?D.name:'',card:dive.classList.contains('in'),score:snd.music.scene()};
  if(P.on&&P.i!==heard.i){heard.i=P.i;if(P.i>=0)snd.hit(P.i?'deep':'flame')}if(P.burst>=0&&heard.burst<0){heard.burst=P.burst;snd.hit('surge');snd.hit('roar')}
  if(busy)q.worm=true;
  else if(D.on){q.heat=0;if(D.name==='cinema'){const s=cin.find(screen_.name,screen_.t);if(!screen_.end)q.reel=[screen_.name,s.i,s.t];else{q.panels=['lone'];q.ended=true}q.full=true;q.k=screen_.t/screen_.len;q.paused=!screen_.play&&!screen_.end}else q.dive=D.name;
    if(D.name==='shield'){if(D.blocked!==heard.hits&&D.blocked)snd.hit('zap');heard.hits=D.blocked;const b=D.inside>.35;if(b&&!heard.breach)snd.hit('spice');heard.breach=b}
    if(D.name==='ride'){const n=rider.got;if(n>heard.found)snd.hit('spice');if(rider.up>0&&!heard.up)snd.hit('whoosh');heard.found=n;heard.up=rider.up>0;q.up=rider.up;q.got=n}
    q.burn=D.dir>0&&D.p>.25&&D.p<1&&D.name!=='cinema'}
  else if(P.on)q.intro=true;
  else if(heaven.on)q.panels=['sky'];
  else if(f){q.burn=f.burn;if(f.reel){const s=cin.find(f.reel,f.sec);q.reel=[f.reel,s.i,s.t];q.k=f.sec/reelLength(f.reel)}else q[f.name]=true}
  else if(story.now)q.chapter=story.now.kind;
  else if(best)q.panels=best;
  snd.update(q)}
new MutationObserver(()=>{const t=$('#said').textContent;if(t&&t!==heard.said)snd.hit('stone');heard.said=t}).observe($('#said'),{childList:true,characterData:true,subtree:true});
new MutationObserver(()=>{if($('#watch').className==='said'){snd.hit('zap');snd.hit('good')}}).observe($('#watch'),{attributes:true,attributeFilter:['class']});
new MutationObserver(L=>{for(const m of L){const c=m.target.classList;if(c.contains('kept'))snd.hit('good');else if(c.contains('ash'))snd.hit('flame')}}).observe($('#pages'),{attributes:true,attributeFilter:['class'],subtree:true});
$('#again').addEventListener('click',()=>snd.hit('pages'));$('#show').addEventListener('click',()=>snd.hit('page'));$('#next').addEventListener('click',()=>snd.hit('page'));document.querySelectorAll('.enter').forEach(b=>b.addEventListener('click',()=>snd.hit('whoosh')));
const story=chapters(calm,gl,prog,paint,cin),reel=films(calm,gl,prog,paint,cin);
let prev=performance.now(),slow=0,spoke=null;
let near=null;
// How fast the page may move, in screens a second: slowest while a scene's song is loading or has just begun, a little quicker after that, and quicker still without sound.
const ground=calm?null:weight({blocked:()=>D.on||busy||taking||reel.pro.on||document.body.classList.contains('held'),grip:()=>!snd.on||snd.music.mute?1.9:snd.music.fresh?.5:1.2});
full();const mark=place([...document.querySelectorAll('main>section,main>div')],d=>ground?.shift(d));
const view=()=>readyRide()&&(wormTex??PICS.back.tex)?(gl.activeTexture(gl.TEXTURE0),gl.bindTexture(gl.TEXTURE_2D,wormTex??PICS.back.tex[0]),{p:rideP,u:s=>rider.sky(s)}):null;
function frame(now){
  const gone=(now-prev)/1e3,dt=clamp(gone,.001,.1),T=now/1e3;prev=now;mark();ground?.step(dt,gone);
  if(D.on){
    D.p=clamp(D.p+D.dir*dt/1.5);
    if(D.dir<0&&D.p===0){D.on=false;snd.stir();dive.hidden=true;document.body.classList.remove('held');lastY=scrollY;enter.focus({preventScroll:true});if(D.name==='archive')hall.close();if(D.name==='tower')eye.close();if(D.name==='cinema'){screen_.close();dive.style.opacity=''}speak(D.name==='cinema'?(screen_.end?'You stayed until the light came up. Few do.':'It will play again whenever you ask.'):D.name==='tower'?'You looked before you spoke. That is rarer than it sounds.':D.name==='archive'?'You asked where it was written. Keep doing that.':D.name==='stone'?'It will keep your words. Stone is patient.':D.seen?'Patience got you in. Hurrying never would.':'He will still be there if you come back.',5,2)}
    else{
      const r=gate.getBoundingClientRect(),g=ease(clamp(D.p/.62)),w=mix(r.width,innerWidth,g),h=mix(r.height,innerHeight,g);
      Object.assign(dc.style,{left:mix(r.left,0,g)+'px',top:mix(r.top,0,g)+'px',width:w+'px',height:h+'px'});
      const open=D.p===1;if(open&&D.dir>0){dive.classList.add('open');if(D.name==='shield')shield(dt,T);if(D.name==='shield'&&D.inside>.35){D.seen=true;dive.classList.add('in');hint.textContent=''}}
      D.breach+=((D.inside>.35&&D.dir>0?1:0)-D.breach)*(1-Math.exp(-dt*1.9));
      if(open){slow+=(dt-slow)*.06;if(slow>.024)D.scale=Math.max(.4,D.scale*.985);else if(slow<.0175)D.scale=Math.min(1,D.scale*1.003)}
      const s=SHOTS.shield(),b=D.breach,c=calm?+(b>.5):ease(b),wide=innerWidth>760?1:0;
      const wob=calm?0:1-ease(clamp((1-D.p)*4));look.x+=((ptr.x/innerWidth-.5)*.16*wob-look.x)*(1-Math.exp(-dt*3));look.y+=(-(ptr.y/innerHeight-.5)*.08*wob-look.y)*(1-Math.exp(-dt*3));
      if(D.name==='cinema'){dive.style.opacity=ease(clamp(D.p/.5)).toFixed(3);screen_.draw(dt,T,ptr,dc,w*D.scale,h*D.scale,D.p>.35&&D.dir>0)}
      else if(D.name==='archive'){
        const lit=dive.classList.contains('bright')?0:1;D.lit=mix(D.lit??0,open?lit:0,1-Math.exp(-dt*4));const l=open?hall.draw(dt):{x:0,y:0};
        if(PICS.hall.tex)paint(dc,plate,pic('hall',0,{uMove:[look.x*1.4,look.y,0],uT:calm?1:T,uInk:1-clamp((D.p-.25)/.75),uLamp:[...toUV(l.x,l.y),D.lit],uHit:none}),w*D.scale,h*D.scale)}
      else if(D.name==='tower'){
        const z=mix(1.25,1.62,g),pan=[-.115*2.409*1.08*z*.62,mix(.32,.60,g)];
        if(PICS.tower.tex)paint(dc,plate,pic('tower',0,{uZoom:z,uPan:pan,uT:calm?1:T,uInk:1-clamp((D.p-.25)/.75),uHit:none}),w*D.scale,h*D.scale);
        if(open)eye.draw(dt)}
      else if(D.name==='ride'){
        const u=rider.draw(open?dt:0,T,ptr);if(rider.up>0)document.body.classList.add('dark');if(rider.arrived){land();heaven.draw(0,T,view());requestAnimationFrame(frame);return}
        if(wormTex??PICS.back.tex){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,wormTex??PICS.back.tex[0]);paint(dc,rideP,{...u,uPtr:[0,0],uT:calm?1:T%1200,uK:0,uOpen:1,uBeat:0,uInk:1-clamp((D.p-.25)/.75)},w*D.scale*.85,h*D.scale*.85)}}
      else if(D.name==='stone'){
        D.card+=((dive.classList.contains('in')?1:0)-D.card)*(calm?1:1-Math.exp(-dt*3.5));const mv=[look.x*1.8,look.y*1.4,0],pan=[-.44*wide*D.card,0],zm=1-.06*wide*D.card;
        if(PICS.listen.tex)paint(dc,plate,pic('listen',0,{uMove:mv,uZoom:zm,uPan:pan,uT:calm?1:T,uInk:1-clamp((D.p-.25)/.75),uHit:none}),w*D.scale,h*D.scale);
        if(open)sand.draw(dt,{zoom:zm,pan,shift:[-mv[0]*1.75/14,-mv[1]*1.75/14]},ptr)}
      else if(PICS.shield.tex)paint(dc,plate,pic('shield',0,{uMove:[look.x*(1-c),look.y*(1-c),0],uZoom:1+1.3*c,uPan:[-c*(.42*wide+look.x*.6),c*((wide?-.02:.26)-look.y*.6)],uBreach:b,uT:T,uInk:1-clamp((D.p-.25)/.75),uHit:D.hits}),w*D.scale,h*D.scale);
      else paint(dc,scene,{...s,uRo:[.0+b*.35*wide,1.45,3.5+b*.7],uTa:[b*.75*wide,1.2,7.5],uShield:1-b*.55,uBreach:b,uT:T,uInk:1-clamp((D.p-.25)/.75),uHit:D.hits},w*D.scale,h*D.scale)}
  }else if(!busy){
    hookVisitor();story.draw(dt,T,ptr);reel.draw(dt,T,ptr);heaven.draw(dt,T,heaven.near()?view():null);document.body.classList.toggle('dark',story.dark||reel.dark||heaven.dark);document.body.classList.toggle('lit',reel.cover);walk(dt);const tr=clamp((heat-.7)/2.3),c=innerHeight/2;
    document.documentElement.style.setProperty('--qx',tr?(Math.sin(T*61)*5*tr).toFixed(1)+'px':'0px');document.documentElement.style.setProperty('--qy',tr?(Math.sin(T*47)*6*tr).toFixed(1)+'px':'0px');
    document.documentElement.style.setProperty('--beat',tr>.5?'.7s':tr>0?'1.3s':'2.4s');
    let best=null,bd=1e9;near=null;
    for(const p of panels){if(!p.on)continue;const r=p.el.getBoundingClientRect(),mid=r.top+r.height/2;
      if(Math.abs(mid-c)<bd){bd=Math.abs(mid-c);best=p}
      p.el.style.setProperty('--r',tr>.25?(Math.sin(T*23+mid*.001)*tr*.7).toFixed(2)+'deg':'0deg');
      if(T-p.last<1/14)continue;p.last=T; // drawn at 14 frames a second, like animated ink
      const k=clamp((innerHeight-r.top)/(innerHeight+r.height)),w=p.el.offsetWidth,h=p.el.offsetHeight;
      const kk=calm?.8:ease(k);if(PICS[p.shot].tex)paint(p.cv,plate,pic(p.shot,kk,{uT:calm?1:T}),w,h);
      else if(SHOTS[p.shot])paint(p.cv,scene,{uBreach:0,uT:calm?1:T,uInk:1,uHit:none,...SHOTS[p.shot](calm?.8:ease(k))},w,h)}
    if(best&&bd<innerHeight*.75)near=panels.filter(p=>p.on&&Math.abs(bd-Math.abs((r=>r.top+r.height/2)(p.el.getBoundingClientRect())-c))<60).map(p=>p.shot);
    {const r=oath.getBoundingClientRect(),k=calm?1:clamp((innerHeight-r.top)/(innerHeight+r.height));words.forEach((w,i)=>w.style.setProperty('--o',ease(clamp((k-.40-i*.09)/.05)).toFixed(3)))}
    if(!story.on&&!reel.on&&!heaven.on&&!taking&&best&&best!==spoke&&best.say&&heat<.5&&bd<innerHeight*.4&&speak(best.say,5.5,1))spoke=best}
  if(!D.on&&!nav.classList.contains('off')){makeRoom(dt);pose(T,clamp((ptr.x-120)/900,-1,1),heat,performance.now()<sayUntil?1:0)}
  if(performance.now()>sayUntil){say.classList.remove('on');sayRank=0}
  if(snd.on){listen(near);turn()}else if(disc.classList.contains('on'))turn();
  requestAnimationFrame(frame)}
const greet=()=>setTimeout(()=>speak('I have seen this page before. Walk with me. But never in a straight rhythm.',7,3),3200);reel.pro.on?reel.pro.done=greet:greet();
requestAnimationFrame(frame);
