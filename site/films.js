// The cover, the movie scenes between chapters, and the ending. Each begins as an inked panel, burns into film, and folds back.
import {FILM} from './shaders.js';
import {prologue} from './prologue.js';
import {REELS,length,caption} from './cinema.js';
// The portrait on the last page: a landscape picture, figure on the left, dark on the right.
const ME='img/me.webp';
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>k*k*(3-2*k),$=s=>document.querySelector(s);
const BASE={uTone:[.62,.42,.25],uDust:[.93,.72,.45],uLift:1.2,uGain:1,uSand:0,uWind:1,uHor:.2,uEmber:0,uFire:[0,0],uRay:0,uShake:0,uHeat:0,uBars:1,uClothC:[0,0],uClothR:[0,0],uDim:0,uNight:0,uSun:1,uSunK:1,uSunAt:[.5,.2],uSplit:-99,uName:0,uGone:0};
// zoom, pan and push describe the camera's path from the start of the scene (first number) to its end
const SCENES={
  cover:{asp:16/9,focus:[.515,.30],phone:[.505,.30],zoom:[1.04,1.32],pan:[[0,0],[0,.02]],push:[0,.22],u:{uTone:[.86,.46,.12],uDust:[1,.80,.36],uLift:1.12,uSand:.85,uWind:1.2,uHor:.16,uHeat:1,uBars:0,uClothC:[.435,.135],uClothR:[.052,.085]}},
  end:{asp:1.5,focus:[.5,.5],phone:[.245,.5],zoom:[1.10,1.02],pan:[[-.010,0],[.010,0]],push:[0,.05],u:{uTone:[.66,.40,.22],uDust:[.95,.66,.40],uLift:1.45,uSand:.30,uHor:.14,uBars:0}}};
async function portrait(){
  const i=new Image();i.src=ME;await i.decode();const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]},W=2100,H=1400,[c,x]=mk(W,H),[d,y]=mk(4,4);
  y.fillRect(0,0,4,4);x.imageSmoothingQuality='high';const slim=innerWidth<=760; // on phones the figure is smaller and higher, clear of the words
  if(slim){x.fillStyle='#020307';x.fillRect(0,0,W,H);x.drawImage(i,0,-H*.035,W*.80,H*.80)}else x.drawImage(i,0,0,W,H);
  if(slim){const g=x.createLinearGradient(0,H*.47,0,H*.62);g.addColorStop(0,'#02030700');g.addColorStop(1,'#020307f0');x.fillStyle=g;x.fillRect(0,0,W,H)}
  return[c,d]}
export function films(calm,gl,prog,paint,cin){
  let film=null;const S={on:false,dark:false,cover:false,scale:.9,slow:0,px:0,py:0};
  const list=[...document.querySelectorAll('.movie')].map(el=>({el,cv:el.querySelector('canvas'),hold:el.querySelector('.hold'),name:el.dataset.film,c:SCENES[el.dataset.film]??{u:{}},reel:REELS[el.dataset.film]?el.dataset.film:null,lines:[...el.querySelectorAll('.sub')],tex:null,asked:false,fresh:true,t0:-1}));
  const tex=(src,unit=2)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
    for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);return t};
  const load=async src=>{const i=new Image();i.src=`img/${src}.webp`;await i.decode();return tex(i)};
  // The name, as pictures the wind can take apart: in English, then in Kannada. They take turns in the same place, five seconds each.
  let title=null,other=null;const KN='ಅಭಿಜಿತ್',KF='"Anek Kannada","Noto Sans Kannada","Nirmala UI",sans-serif',EACH=5;
  async function write(){
    await Promise.all([document.fonts.load('300 100px Jost'),document.fonts.load('300 100px "Anek Kannada"',KN)]).catch(()=>{});
    const w=Math.min(2560,Math.round(innerWidth*1.5)),h=Math.round(w*innerHeight/innerWidth),wide=innerWidth>760,low=clamp((w/h-1.78)/.3),y=h*(wide?mix(.39,.325,low):.36); // low: a wide, short window, where the walker's head comes up closer to the words
    const sheet=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';return[c,x]};
    const fit=(x,t,font,gap,size)=>{const set=()=>{x.font=`300 ${size}px ${font}`;x.letterSpacing=(size*gap).toFixed(1)+'px'};set();size=Math.min(size,size*w*.80/x.measureText(t).width);set();return size};
    const [c,x]=sheet(),name='Abijith',f=fit(x,name,'Jost,sans-serif',wide?.16:.07,h*mix(.34,.245,low)),A=x.measureText('A'),mid=y+(A.actualBoundingBoxDescent-A.actualBoundingBoxAscent)/2;x.fillText(name,w/2+f*(wide?.08:.035),y);
    const [d,q]=sheet(),g=fit(q,KN,KF,.05,f*(wide?.92:1.1)),K=q.measureText(KN),at=mid+(K.actualBoundingBoxAscent-K.actualBoundingBoxDescent)/2;q.fillText(KN,w/2+g*.025,at);
    // the line about me keeps one place, clear of both names
    list[0].el.style.setProperty('--under',((Math.max(y+x.measureText(name).actualBoundingBoxDescent,at+K.actualBoundingBoxDescent)+f*.16)/h*100).toFixed(2)+'%');
    for(const t of[title,other])if(t)gl.deleteTexture(t);title=tex(c);other=tex(d);list.forEach(m=>m.fresh=true)}
  if(gl){film=prog(FILM);gl.useProgram(film.p);for(const[n,i]of[['tA',0],['tD',1],['tT',3]])gl.uniform1i(film.u[n][0],i);write();let t;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(write,200)})}
  const grey=gl&&(()=>{const c=document.createElement('canvas');c.width=c.height=2;const x=c.getContext('2d');x.fillStyle='#595959';x.fillRect(0,0,2,2);return tex(c)})();
  const pro=film?prologue(calm,load):{on:false,burst:-1};if(!film)document.querySelector('#pro')?.remove(),document.documentElement.classList.remove('pre');S.pro=pro;let split=-1.2;
  S.draw=(dt,T,ptr)=>{
    S.on=S.dark=S.cover=false;S.now=null;if(!film)return;
    if(pro.on){const m=list[0],q=pro.draw(T,innerWidth<=760);S.on=S.dark=true;if(!pro.on||!q){if(pro.on){const x=m.cv.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,m.cv.width,m.cv.height)}return}
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,q.tex);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,grey);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,title??grey);paint(m.cv,film,{...BASE,...q.set,uPtr:[0,0],uT:T%1200,uK:0},innerWidth*S.scale,innerHeight*S.scale);return}
    const ph=innerHeight,pw=innerWidth,small=pw<=760;S.px+=((ptr.x/pw*2-1)-S.px)*(1-Math.exp(-dt*2.4));S.py+=((1-ptr.y/ph*2)-S.py)*(1-Math.exp(-dt*2.4));let busy=false;
    for(const m of list){const r=m.el.getBoundingClientRect();
      if(!m.asked&&r.top<ph*2.5&&r.bottom>-ph*1.5){m.asked=true;if(m.reel)cin.ask(m.reel);else(last=>last?portrait().then(([a,b])=>[tex(a),tex(b)]):Promise.all([load(m.name),load(m.name+'-depth')]))(m.name==='end').then(t=>{m.tex=t;m.fresh=true}).catch(()=>{m.el.classList.add('plain');console.warn(`Picture "${m.name}" is missing.`)})}
      if(m.reel&&!m.tex&&cin.ready(m.reel)){m.tex=[];m.fresh=true}if(r.bottom<=0||r.top>=ph||!m.tex)continue;const c=m.c,first=m.name==='cover',last=m.name==='end';
      const k=calm?(last?1:.42):clamp(-r.top/Math.max(1,r.height-ph)),seen=Math.min(clamp(1-r.top/ph),clamp(r.bottom/ph));
      if(m.t0<0&&(!first||title))m.t0=T;const age=calm?9:T-m.t0,turn=first?calm?T/EACH:Math.max(0,age-1)/EACH:0,kn=first&&Math.floor(turn)%2===1,beat=turn%1*EACH;if(calm&&first&&m.kn!==kn){m.kn=kn;m.fresh=true}
      const br=first&&pro.burst>=0?T-pro.burst:99; // the light breaking after the prophecy
      const a=last?1:first?br<99?1:ease(clamp((age-.25)/1.7)):calm?1:ease(clamp((k-.07)/.17)),b=last||calm?0:ease(clamp((k-.80)/.16)),grow=first?1:calm?1:ease(clamp(k/.20)),shut=last||calm?0:ease(clamp((k-.84)/.16)),g=Math.min(grow,1-shut);
      m.cv.style.clipPath=g>.999?'none':`inset(${((1-g)*15).toFixed(2)}% ${((1-g)*7.65).toFixed(2)}%)`;
      const sec=m.reel?length(m.reel)*(calm?.45:clamp((k-.06)/.84)):0;if(m.reel){const q=cin.say(m.reel,sec),l=m.lines[0];caption(l,q);l.style.opacity=(calm?1:q.show*Math.min(a,1-b)).toFixed(3)}else m.lines.forEach((l,i)=>{const n=m.lines.length,s=.25+i*.54/n,e=s+.54/n;l.style.opacity=calm?1:(clamp((k-s)/.05)*clamp((e-k)/.05)).toFixed(3)});
      if(first)m.el.style.setProperty('--tag',(ease(clamp((age-2.4)/1))*(1-clamp((k-.12)*5))).toFixed(3));if(last){m.el.classList.toggle('told',k>.42);const lim=small?1:.30,w=pw/ph,face=small?0:-w*.40,go=calm?face:S.moved&&T-S.moved<4&&!small?clamp((ptr.x*2-pw)/ph,-w-.3,w*-.06):face+(small?.10:.20)*Math.sin(T*.45);split+=((k<.12?w+.6:go)-split)*(1-Math.exp(-dt*2.2));if(calm)split=go} // the pen: drawn on its left, real on its right
      if(seen>.45)S.now={name:m.name,reel:m.reel,sec,burn:!first&&!last&&!calm&&(a>.02&&a<.98||b>.02&&b<.98)};if(seen>.5&&r.top<ph*.5){S.on=true}const over=r.top<=(first?30:2)&&r.bottom>70&&g>.93;if(over)first?S.cover=true:S.dark=true;
      if(seen>.2)busy=true;if(calm&&!m.fresh)continue;m.fresh=false;if(m.reel){cin.draw(m.cv,m.reel,sec,T,pw*S.scale,ph*S.scale,{ptr:calm?[0,0]:[S.px,S.py],ink:Math.max(1-a,b),bars:small?0:Math.min(a,1-b),hold:true,soft:true});continue}
      const e=ease(k),lerp2=(p)=>[mix(p[0][0],p[1][0],e),mix(p[0][1],p[1][1],e)];
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,m.tex[0]);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,m.tex[1]);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,(kn?other:title)??m.tex[1]);
      paint(m.cv,film,{...BASE,...c.u,uAsp:c.asp,uFocus:(f=>c.to?[mix(f[0],c.to[0],e),mix(f[1],c.to[1],e)]:f)(small?c.phone:c.focus),uZoom:mix(c.zoom[0],c.zoom[1],e),uPan:lerp2(c.pan),uPush:mix(c.push[0],c.push[1],e),uPtr:calm?[0,0]:[S.px,S.py],uT:calm?20:T%1200,uK:k,uInk:Math.max(1-a,b),uBars:c.u.uBars===0||small?0:Math.min(a,1-b),
        ...(first&&{uName:!title?0:calm?1:clamp((age-1)/1.7)*clamp(beat/1.7),uGone:Math.max(clamp((k-.10)/.55),calm?0:clamp((beat-(EACH-1.25))/1.25))}),...(br<5&&(q=>({uZoom:mix(c.zoom[0],2.2,q),uFocus:[mix(c.focus[0],.515,q),mix(c.focus[1],.255,q)],uShake:2.2*Math.exp(-br*2.2),uNight:1-ease(clamp(br/1.15)),uSunAt:[.555,.205],uSunK:mix(8,.12,ease(clamp(br/.8))),uSun:1.25+2.4*ease(clamp(br/.8))}))(1-(1-Math.pow(1-clamp(br/2.6),3)))),...(last&&{uSplit:split,uInk:0,...(small&&{uDim:.10*clamp((k-.3)*4)})})},pw*S.scale,ph*S.scale)}
    if(busy&&!calm){S.slow+=(dt-S.slow)*.06;if(S.slow>.024)S.scale=Math.max(.45,S.scale*.985);else if(S.slow<.0176)S.scale=Math.min(1,S.scale*1.002)}};
  let lx=0;addEventListener('pointermove',e=>{if(Math.abs(e.clientX-lx)>2){lx=e.clientX;S.moved=performance.now()/1e3}},{passive:true});
  if(calm)addEventListener('resize',()=>list.forEach(m=>m.fresh=true));
  return S}
