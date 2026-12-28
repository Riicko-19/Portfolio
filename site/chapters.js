// The chapter openings: a full screen that stays still while you scroll. First the name from the film, then the project.
import {VEIL,INK,DUNES} from './elements.js';
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=k=>k*k*(3-2*k),SRC={veil:VEIL,ink:INK,dunes:DUNES};
// The Atreides opening is a cutscene: the ship leaves the water, a man watches, the fleet goes into the light. [scroll, scroll, second, second]
const LEAVE=[[0,.32,0,9.5],[.32,.47,10.6,18.4],[.47,1,27.2,31.6]];
export function chapters(calm,gl,prog,paint,cin){
  const list=[...document.querySelectorAll('.chapter')].map(el=>{
    const say=q=>{const n=el.querySelector(q),b=n.querySelector('b'),t=b.textContent;b.setAttribute('aria-label',t);b.setAttribute('role','text');b.textContent='';
      for(const w of t.split(' ')){const s=document.createElement('span');s.className='word';s.setAttribute('aria-hidden','true');for(const c of w){const i=document.createElement('i');i.textContent=c;s.append(i)}b.append(s,' ')}return{n,ls:[...b.querySelectorAll('i')],sm:n.querySelector('small')}};
    return{el,cv:el.querySelector('canvas'),kind:el.dataset.bg,film:say('.film'),proj:say('.proj'),beat:0,landed:false,fresh:true}});
  const P={};if(gl)list.forEach((c,i)=>setTimeout(()=>{try{if(SRC[c.kind])P[c.kind]??=prog(SRC[c.kind])}catch(e){console.error(e)}},250+i*500)); // prepared one at a time so the page never stutters
  let veil=null;if(gl&&list.some(c=>c.kind==='veil')){const load=async(src,unit)=>{const i=new Image();i.src=`img/${src}.webp`;await i.decode();const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);return t};
    Promise.all([load('sisters',2),load('sisters-depth',2)]).then(t=>{veil=t;list.forEach(c=>c.fresh=true)}).catch(()=>console.warn('The picture of the sisters is missing.'))}
  const S={on:false,scale:.62,slow:0,px:0,py:0};
  const show=(g,a,b,rise)=>{const N=g.ls.length;g.ls.forEach((l,i)=>{const d=i/N*.45,k=ease(clamp((a-d)/.55)),q=ease(clamp((b-d*.6)/.6)),z=k*(1-q);l.style.opacity=z.toFixed(3);l.style.transform=calm?'none':`translateY(${((1-k)*rise-q*rise*.7).toFixed(1)}px)`;l.style.filter=calm||z>.995?'none':`blur(${((1-z)*13).toFixed(1)}px)`});g.sm.style.opacity=(clamp((a-.6)/.4)*(1-clamp(b*2))).toFixed(3)};
  S.draw=(dt,T,ptr)=>{
    S.on=false;S.now=null;const ph=innerHeight;S.px+=((ptr.x/innerWidth*2-1)-S.px)*(1-Math.exp(-dt*2.6));S.py+=((1-ptr.y/ph*2)-S.py)*(1-Math.exp(-dt*2.6));let best=0,pick=null;
    for(const c of list){const r=c.el.getBoundingClientRect();if(r.bottom<=0||r.top>=ph)continue;
      const k=clamp(-r.top/Math.max(1,r.height-ph)),into=clamp(1-r.top/ph),out=clamp(r.bottom/ph),open=calm?1:Math.min(clamp((into-.12)/.80),clamp((out-.10)/.82));
      const seen=Math.min(into,out);if(seen>best){best=seen;pick=c}
      if(calm){show(c.film,1,0,0);show(c.proj,1,0,0)}else{const enter=clamp((into-.72)/.28)*.55+clamp(k/.16)*.45;show(c.film,enter,clamp((k-.36)/.14),46);show(c.proj,clamp((k-.48)/.22),0,60)}
      if(k>.60&&!c.landed){c.landed=true;c.beat=1}if(k<.45)c.landed=false;c.beat*=Math.exp(-dt*1.25);
      if(c.kind==='sea'){if(r.top<ph)cin.ask('caladan');if(!cin.ready('caladan')||calm&&!c.fresh)continue;c.fresh=false;const q=LEAVE.find(q=>k<=q[1]);cin.draw(c.cv,'caladan',calm?29:q[2]+(q[3]-q[2])*(k-q[0])/(q[1]-q[0]),T,innerWidth*S.scale,ph*S.scale,{ptr:[S.px,S.py],open:ease(open),bars:0,hold:true,soft:true});continue}
      const p=P[c.kind];if(!p||c.kind==='veil'&&!veil||calm&&!c.fresh)continue;c.fresh=false;
      if(c.kind==='veil'){gl.useProgram(p.p);gl.uniform1i(p.u.tA[0],0);gl.uniform1i(p.u.tD[0],1);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,veil[0]);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,veil[1])}
      paint(c.cv,p,{uT:calm?20:T%1200,uK:k,uOpen:ease(open),uBeat:calm?0:c.beat,uPtr:[S.px,S.py]},innerWidth*S.scale,ph*S.scale)}
    S.now=best>.45?{kind:pick.kind}:null;S.on=best>.5;S.dark=!!pick&&pick.el.getBoundingClientRect().top<40&&best>.12&&pick.el.getBoundingClientRect().bottom>ph*.42;
    if(best>.2&&!calm){S.slow+=(dt-S.slow)*.06;if(S.slow>.024)S.scale=Math.max(.32,S.scale*.985);else if(S.slow<.0176)S.scale=Math.min(1,S.scale*1.002)}};
  if(calm)addEventListener('resize',()=>list.forEach(c=>c.fresh=true));
  return S}
