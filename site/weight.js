// Gives the page some weight: the wheel and a swipe push it, and it moves like something heavy, with a top speed. That leaves each scene on screen long enough for its music to come in.
// Keys, the scroll bar and links are left alone, and so is everything for visitors who ask for less motion (main.js never starts this for them).
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=(dt,rate)=>1-Math.exp(-dt*rate);
/** one step of the movement. s: {pos,goal,v}, in pixels; H: screen height; cap: top speed in screens a second; held: a finger is on the glass */
export function move(s,dt,H,cap,held){
  const want=clamp((s.goal-s.pos)*(held?14:3.2),-cap*H,cap*H);s.v+=(want-s.v)*ease(dt,held?40:13);
  const next=s.pos+s.v*dt,past=(s.goal-s.pos)*(s.goal-next)<0;s.pos=past?s.goal:next;if(past)s.v=0;
  return!held&&Math.abs(s.goal-s.pos)<.5&&Math.abs(s.v)<12}
/** blocked(): the page may not scroll now. grip(): top speed wanted now, in screens a second */
export function weight({blocked,grip}){
  const s={pos:scrollY,goal:scrollY,v:0},W={live:false,s,hand:0,cap:2,slow:.016};let set=scrollY,held=false,ty=0,tx=0,tv=0,tt=0,mine=null,ghost=0,owed=0,caught=-1e9;
  const end=()=>document.documentElement.scrollHeight-innerHeight,rest=()=>{W.live=held=false;s.pos=s.goal=set=scrollY;s.v=0;mine=null};
  const start=()=>{if(!W.live){s.pos=s.goal=set=scrollY;s.v=0;W.live=true}};
  // never let the page fall far behind the hand, or it would keep rolling after the hand has stopped
  const push=(d,lead)=>{start();s.goal=clamp(s.goal+d,Math.max(0,s.pos-lead*innerHeight),Math.min(end(),s.pos+lead*innerHeight))};
  const lags=()=>W.slow>.04; // on a slow device the browser's own scrolling is smoother, so leave it to that
  addEventListener('wheel',e=>{if(e.ctrlKey||e.defaultPrevented||!e.cancelable||Math.abs(e.deltaX)>Math.abs(e.deltaY)||blocked()||!W.live&&lags())return;
    e.preventDefault();const d=e.deltaY*(e.deltaMode===1?33:e.deltaMode===2?innerHeight:1);owed+=d;push(d,Math.max(.35,W.cap*.45))},{passive:false});
  addEventListener('touchstart',e=>{mine=e.touches.length===1&&!blocked()&&!lags()&&(window.visualViewport?.scale??1)<1.01?undefined:null;if(e.touches.length!==1)return;
    ty=e.touches[0].clientY;tx=e.touches[0].clientX;tv=0;tt=e.timeStamp;if(mine===undefined&&W.live){if(Math.abs(s.v)>60)caught=performance.now();s.goal=s.pos;s.v=0}},{passive:true}); // a finger on the glass stops the page
  addEventListener('click',e=>{if(performance.now()-caught<450&&e.detail){caught=-1e9;e.preventDefault();e.stopPropagation()}},true); // and that touch presses nothing
  addEventListener('touchmove',e=>{if(mine===null||e.touches.length!==1)return;const t=e.touches[0],dy=ty-t.clientY,dx=tx-t.clientX;
    if(mine===undefined){if(!dy&&!dx)return;mine=Math.abs(dy)>=Math.abs(dx)&&!(scrollY<=0&&dy<0)?true:null;if(!mine)return} // sideways, or pulling down at the very top: the browser's
    if(!e.cancelable||blocked()){rest();return}e.preventDefault();held=true;const sec=Math.max(.004,(e.timeStamp-tt)/1e3);tv+=(dy/sec-tv)*.35;ty=t.clientY;tt=e.timeStamp;owed+=dy;push(dy*.9,1)},{passive:false});
  const lift=e=>{if(!held)return;held=false;mine=null;if(e.timeStamp-tt>90)tv=0;s.goal=s.pos;s.v=clamp(tv,-W.cap*innerHeight,W.cap*innerHeight);owed+=tv*.3;push(tv*.5,W.cap*.85)};
  addEventListener('touchend',lift,{passive:true});addEventListener('touchcancel',lift,{passive:true});
  W.shift=d=>{s.pos+=d;s.goal+=d;set=scrollY}; // the page was moved under us: carry on from there
  W.step=(dt,real)=>{W.slow+=(Math.min(real,.2)-W.slow)*.05;W.cap+=(grip()-W.cap)*ease(dt,5);
    const was=ghost;ghost+=(owed-ghost)*ease(dt,14);W.hand=(ghost-was)/Math.max(dt,.001); // how fast the hand itself is going, for the worm
    if(!W.live)return;if(blocked()||Math.abs(scrollY-set)>3){rest();return} // something else moved the page
    const done=move(s,dt,innerHeight,held?W.cap*1.6:W.cap,held);s.pos=clamp(s.pos,0,end());scrollTo({top:s.pos,behavior:'instant'});set=scrollY;if(done)W.live=false};
  return W}
