// The opening: a voice tells the prophecy in the dark, one vision at a time, until the light breaks and the name appears.
// at: where the picture is centred. sun: where the ember light sits in it, and how wide it spreads (small number, wide light).
const LINES=[
  {pic:'figure',asp:16/9,at:[.50,.49],zoom:[1.5,1.3],sun:[[.58,.41],6.5],secs:4.0,say:'The desert keeps a story.',small:''},
  {pic:'voice',asp:2.4,at:[.50,.60],zoom:[1.05,1.22],sun:[[.50,.62],3.2],secs:3.3,say:'One will come who writes a language of his own.',small:'AbiLang'},
  {pic:'fight',asp:2,at:[.49,.62],zoom:[1.12,1.30],sun:[[.50,.66],4.2],secs:3.3,say:'Who shuts danger in a room, and watches it.',small:'Sentinel'},
  {pic:'arena',asp:2.409,at:[.56,.42],zoom:[1.5,1.2],sun:[[.58,.45],3.4],secs:3.3,say:'Who teaches machines to see.',small:'SHAR, with a team of four'},
  {pic:'ship',asp:1.437,at:[.5,.30],zoom:[1.25,1.10],sun:[[.5,.12],2.6],secs:3.5,say:'Whose people stood fourth in all of India.',small:'Seraph, Cardano IBW Hackathon 2025',gain:1.8},
  {pic:'worm-rise',asp:16/9,at:[.42,.62],zoom:[1.05,1.35],sun:[[.40,.66],3.4],secs:3.0,say:'Even the old ones have heard him walking.',small:''},
  {pic:'figure',asp:16/9,at:[.50,.51],zoom:[1.3,1.1],sun:[[.58,.41],3.8],secs:3.2,say:'Now he has a name.',small:'',last:true}];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=k=>k*k*(3-2*k),mix=(a,b,k)=>a+(b-a)*k;
export function prologue(calm,load){
  const box=document.querySelector('#pro'),line=box.querySelector('p'),small=box.querySelector('small'),P={on:!calm&&scrollY<80&&!location.hash,i:-1,t0:0,burst:-1};
  let quietUntil=0;const tex={};if(!P.on){box.remove();document.documentElement.classList.remove('pre');return P}
  document.body.classList.add('pro');for(const l of LINES)tex[l.pic]??=(tex[l.pic]={t:null},load(l.pic).then(t=>tex[l.pic].t=t).catch(()=>tex[l.pic].bad=true),tex[l.pic]);
  const set=(i,T)=>{P.i=i;P.t0=T;line.style.opacity=small.style.opacity=0;const l=LINES[i];line.textContent=l.say;small.textContent=l.small};
  const end=T=>{if(!P.on)return;P.on=false;P.burst=T;box.classList.add('gone');document.body.classList.remove('pro');document.documentElement.classList.remove('pre');setTimeout(()=>box.remove(),900);P.done?.()};
  const next=()=>{const n=performance.now();if(!P.on||n<quietUntil||P.i<0)return;quietUntil=n+650;const T=n/1e3;P.i+1<LINES.length?set(P.i+1,T):end(T)};
  box.querySelector('button').onclick=()=>end(performance.now()/1e3);
  addEventListener('wheel',next,{passive:true});box.addEventListener('pointerdown',e=>{if(!e.target.closest('button')&&!document.documentElement.classList.contains('asks'))next()});
  addEventListener('keydown',e=>{if(!P.on)return;if(e.key==='Escape')end(performance.now()/1e3);else if([' ','ArrowDown','PageDown','Enter'].includes(e.key)&&!e.target.closest?.('button')){e.preventDefault();next()}});
  // what to paint this frame, or null while the first picture is still loading
  P.draw=(T,narrow)=>{
    if(P.i<0){if(tex.figure.t)set(0,T+.4);else if(tex.figure.bad)end(T);return null}
    const l=LINES[P.i],t=T-P.t0,k=clamp(t/l.secs);if(t>=l.secs){P.i+1<LINES.length?set(P.i+1,T):end(T);return P.on?P.draw(T,narrow):null}
    const show=ease(clamp((t-.35)/.7))*(1-ease(clamp((t-l.secs+.45)/.45))),pic=ease(clamp(t/.9))*(l.last?1:1-ease(clamp((t-l.secs+.35)/.35)));
    line.style.opacity=show.toFixed(3);line.style.filter=show>.98?'none':`blur(${((1-show)*9).toFixed(1)}px)`;line.style.letterSpacing=(.01+.012*k).toFixed(4)+'em';small.style.opacity=(ease(clamp((t-1.1)/.6))*(1-ease(clamp((t-l.secs+.45)/.45)))).toFixed(3);
    if(!tex[l.pic].t)return null;const a=l.asp,z=mix(l.zoom[0],l.zoom[1],k);
    return{tex:tex[l.pic].t,set:{uAsp:a,uFocus:l.at,uZoom:z,uPan:[0,0],uPush:0,uNight:1,uSunAt:l.sun[0],uSunK:l.sun[1]*(l.last?mix(1,.55,ease(k)):1),uSun:l.pic==='figure'?mix(.15,l.last?1.25:.95,ease(k)):1.15,uGain:l.gain??1.15,uDim:1-pic,uInk:0,uBars:narrow?0:1,uEmber:0,uSand:.0,uShake:l.last?k*.9:.25,uHor:.2}}};
  P.at=i=>set(i,performance.now()/1e3);return P}
