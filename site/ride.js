// The ride: part of the story, so it starts by itself. Three spice blooms, about twenty seconds, or skip it.
// Either way it ends the same: the camera turns up to the evening sky, where the skills are.
const $=s=>document.querySelector(s),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=k=>k*k*(3-2*k);
export const BLOOMS=3,GAP=135,REACH=9.5,LOOKUP=2.8;
const EMPTY=new Float32Array(9);
export function ride(){
  const names=[...document.querySelectorAll('#found span')],hint=$('#hint'),skip=$('#hurry button');let S={on:false,go:0,x:0,lean:0,up:0,list:[]},key=0;
  addEventListener('keydown',e=>{if(S.on&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){key=e.key==='ArrowLeft'?-1:1;S.keys=true;e.preventDefault()}});addEventListener('keyup',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')key=0});
  for(const k of['pointermove','pointerdown'])$('#dc').addEventListener(k,()=>{if(S.on){S.keys=false;S.moved=true}},{passive:true});
  const place=(i,z)=>({i,z,x:S.x+(i%2?-1:1)*(22+6*((i*7)%3)),s:1});
  const look=()=>{if(S.over)return;S.over=true;hint.textContent='';$('#dive').classList.add('up')};
  skip.onclick=look;
  return{skip:look,get got(){return S.next??0},get arrived(){return S.up>=1},get up(){return S.up},get over(){return S.over},
    open(){S={on:true,x:0,lean:0,go:0,v:8,next:0,list:[],over:false,keys:false,up:0,wait:0,missed:false};names.forEach(n=>n.classList.remove('lit'));hint.textContent=matchMedia('(pointer:coarse)').matches?'Steer into the burning spice. Slide a finger left or right.':'Steer into the burning spice. Move the mouse, or use the arrow keys.'},
    close(){S.on=false},
    /** the same view once the page has taken over: standing still, sun going down */
    sky(set){return{uGo:S.go,uX:S.x,uLean:0,uFast:0,uB:EMPTY,uUp:1,uSet:set}},
    draw(dt,T,ptr){ // returns what the picture needs
      if(S.over&&S.wait<=0)S.up=Math.min(1,S.up+dt/LOOKUP);else if(S.over)S.wait-=dt;const u=ease(S.up);
      const b0=S.list.find(b=>!b.got),own=S.keys||key||S.moved,want=S.over?0:!own&&S.missed&&b0?clamp((b0.x-S.x)/14,-1,1):S.keys||key||!S.moved?key:clamp((ptr.x/innerWidth*2-1)*1.5,-1,1); // nobody steering: she finds the way herself
      S.lean+=(want-S.lean)*(1-Math.exp(-dt*2.6));S.v+=((S.over?16:30)-S.v)*(1-Math.exp(-dt*.8));S.go+=S.v*(1-u)*dt;S.x+=S.lean*(1-u)*dt*21;
      if(!S.over&&!S.list.length&&S.next<BLOOMS)S.list.push(place(S.next,S.go+GAP));
      for(const b of S.list){const d=b.z-S.go;if(!b.got&&d<60&&d>0&&(b.kind||Math.abs(b.x-S.x)<20))b.x+=(S.x-b.x)*dt*(b.kind?2.6:.7); // near misses are forgiven, and a second try always lands
        if(b.got)b.s=Math.max(0,b.s-dt*1.4);
        else if(d<16){if(Math.abs(b.x-S.x)<REACH||b.kind&&d<5){b.got=true;S.flash=1;names[b.i]?.classList.add('lit');S.next++;hint.textContent=S.next<BLOOMS?`${BLOOMS-S.next} more. Lean into it.`:'';if(S.next===BLOOMS){S.wait=.9;look()}}
          else if(d<4){b.z=S.go+GAP*.8;b.x=S.x+(b.x>S.x?16:-16);b.kind=S.missed=true;hint.textContent='It moved. Turn earlier, she is heavy.'}}}
      S.list=S.list.filter(b=>b.s>0&&b.z>S.go-4);S.flash=(S.flash||0)*Math.exp(-dt*2.5);
      const B=new Float32Array(9);S.list.slice(0,3).forEach((b,i)=>B.set([b.x,b.z,b.s*(1+S.flash)*(1-Math.min(1,S.up*3))],i*3));
      return{uGo:S.go,uX:S.x,uLean:S.lean*(1-u),uFast:(clamp(S.v/30,0,1)+S.flash*.6)*(1-u),uB:B,uUp:u,uSet:0}}}}
