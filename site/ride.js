// The ride: steer the worm through five spice blooms. Each one shows what I work with. Nothing here can be failed.
const $=s=>document.querySelector(s),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export const FOUND=[['Languages','Python, SQL, JavaScript, Java'],['Language models','LangChain, multi-agent systems, retrieval (RAG)'],['Machine learning','PyTorch, transformers, transfer learning, scikit-learn'],['Backend and data','FastAPI, PostgreSQL, Pandas, Node.js'],['Keeping it running','Docker, GitHub Actions, Linux, AWS']];
const GAP=135,REACH=9.5;
export function ride(calm){
  const box=$('#found'),hint=$('#hint'),off=$('#off');let S,key=0;
  addEventListener('keydown',e=>{if(S?.on&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){key=e.key==='ArrowLeft'?-1:1;S.keys=true;e.preventDefault()}});addEventListener('keyup',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight')key=0});
  addEventListener('pointermove',()=>{if(S?.on){S.keys=false;S.moved=true}},{passive:true});
  const give=i=>{const p=document.createElement('p'),b=document.createElement('b');b.textContent=FOUND[i][0];p.append(b,FOUND[i][1]);box.append(p)};
  const place=(i,z)=>({i,z,x:S.x+(i%2?-1:1)*(22+6*((i*7)%3)),s:1});
  const done=()=>{S.over=true;hint.textContent='She will set you down at the last page.';off.hidden=false};
  return{get aim(){const b=S?.list[0];return b?b.x-S.x:0},
    open(){box.textContent='';off.hidden=true;S={on:true,x:0,lean:0,go:0,v:8,next:0,list:[],over:false,keys:false};if(calm){FOUND.forEach((_,i)=>give(i));done()}else hint.textContent='Steer into the burning spice. Move across the screen, or use the arrow keys.'},
    close(){S.on=false},
    draw(dt,T,ptr){ // returns what the picture needs
      const want=S.keys||key||!S.moved?key:clamp((ptr.x/innerWidth*2-1)*1.5,-1,1);S.lean+=(want-S.lean)*(1-Math.exp(-dt*2.6));S.v+=((S.over?20:30)-S.v)*(1-Math.exp(-dt*.8));
      if(!calm){S.go+=S.v*dt;S.x+=S.lean*dt*21}
      if(!S.over&&!S.list.length&&S.next<FOUND.length)S.list.push(place(S.next,S.go+GAP));
      for(const b of S.list){const d=b.z-S.go;if(!b.got&&d<60&&d>0&&Math.abs(b.x-S.x)<20)b.x+=(S.x-b.x)*dt*.7; // near misses are forgiven
       
        if(b.got)b.s=Math.max(0,b.s-dt*1.4);
        else if(d<16){if(Math.abs(b.x-S.x)<REACH){b.got=true;S.flash=1;give(b.i);S.next++;hint.textContent=S.next<FOUND.length?`${FOUND.length-S.next} more. Lean into it.`:'';if(S.next===FOUND.length)done()}else if(d<4){b.z=S.go+GAP*.8;b.x=S.x+(b.x>S.x?20:-20);hint.textContent='It moved. Turn earlier, she is heavy.'}}}
      S.list=S.list.filter(b=>b.s>0&&b.z>S.go-4);S.flash=(S.flash||0)*Math.exp(-dt*2.5);
      const B=new Float32Array(9);S.list.slice(0,3).forEach((b,i)=>B.set([b.x,b.z,b.s*(1+S.flash)],i*3));
      return{uGo:S.go,uX:S.x,uLean:calm?0:S.lean,uFast:calm?0:clamp(S.v/30,0,1)+S.flash*.6,uB:B}}}}
