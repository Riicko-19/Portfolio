// After the ride: the evening sky, with everything I work with. The sun goes down as you read or scroll, then the last page.
const $=s=>document.querySelector(s),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=k=>k*k*(3-2*k);
export function sky(calm,paint){
  const el=$('#sky'),cv=el.querySelector('canvas'),S={on:false,dark:false,scale:.85,slow:0,set:0,fresh:true},words=el.querySelector('.skills');let low=0,up=0;
  addEventListener('resize',()=>S.fresh=true);
  /** where the page should rest when the ride ends */
  S.rest=()=>el.getBoundingClientRect().top+scrollY+(el.offsetHeight-innerHeight)*(calm?0:.22);
  S.near=()=>{const r=el.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight};
  S.again=()=>{low=0;S.set=0};
  S.draw=(dt,T,view)=>{const r=el.getBoundingClientRect(),H=innerHeight;S.on=r.top<H*.5&&r.bottom>H*.5;S.dark=r.top<=30&&r.bottom>70;if(r.bottom<=0||r.top>=H)return;
    const k=calm?.4:clamp(-r.top/Math.max(1,r.height-H));el.classList.toggle('lit',calm||k>.03&&r.bottom>H*.97); // the words come up together, and are gone before the page moves on
    if(!calm){const over=Math.max(0,words.offsetTop+words.offsetHeight+22-H),to=Math.round(over*ease(clamp((k-.30)/.42)));if(to!==up){up=to;words.style.setProperty('--up',up+'px');words.classList.toggle('long',up>0)}} // on a short screen the list slides up with the scroll, so its last lines are seen too
    low+=((k>.05?.30:0)-low)*(1-Math.exp(-dt*.10));const want=clamp(low+ease(clamp((k-.22)/.74))*.95);S.set+=(want-S.set)*(1-Math.exp(-dt*3)); // by itself for a while, then with the scroll
    if(!view||calm&&!S.fresh)return;S.fresh=false;
    paint(cv,view.p,{...view.u(calm?.12:S.set),uPtr:[0,0],uT:calm?1:T%1200,uK:0,uOpen:1,uBeat:0,uInk:calm?0:1-ease(clamp((1-r.top/H-.55)/.45))},innerWidth*S.scale,H*S.scale);
    if(!calm){S.slow+=(dt-S.slow)*.06;if(S.slow>.024)S.scale=Math.max(.45,S.scale*.985);else if(S.slow<.0176)S.scale=Math.min(1,S.scale*1.002)}};
  return S}
