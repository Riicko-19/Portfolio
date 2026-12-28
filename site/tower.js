// The Far Tower: something happens far below. Say what it was, then see what the tower thinks.
// The tower's answers here are written by hand for the game. They are not output from the real model.
const $=s=>document.querySelector(s),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=k=>k*k*(3-2*k),mix=(a,b,k)=>a+(b-a)*k;
export const KINDS={theft:'A theft',fight:'A fight',fall:'Someone fell',fine:'Nothing wrong'};
const go=(t,...pts)=>{for(let i=0;i<pts.length-1;i++){const[a,x,y]=pts[i],[b,u,v]=pts[i+1];if(t<=b){const k=clamp((t-a)/(b-a));return{x:mix(x,u,k),y:mix(y,v,k),run:t>=a?Math.hypot(u-x,v-y)/(b-a):0,dir:Math.sign(u-x)||1}}}const l=pts.at(-1);return{x:l[1],y:l[2],run:0,dir:1}};
const passer=(t,y,s=1,o=0)=>({...go(t,[0,-s*1.05+o,y],[9,s*.75+o,y+.12])});
export const ROUNDS=[
  {is:'theft',tower:[['theft',58],['fight',21],['fine',9]],told:'One brushed past, took the bag and ran.',people:t=>{const took=t>3.4;const a=go(t,[0,.65,.10],[3.3,.05,.05],[3.7,-.02,.05],[6.6,-1.05,.55],[9,-1.05,.55]),b=go(t,[0,-.75,-.05],[3.3,-.06,0],[4.1,-.04,0],[7.6,-.72,.40],[9,-.75,.42]);return[{...a,bag:took},{...b,bag:!took},passer(t,-.55),go(t,[0,.8,.6],[9,.35,.62])]}},
  {is:'fine',tower:[['fight',41],['fine',33],['theft',12]],told:'Two friends ran to each other and hugged. The tower saw a fight.',people:t=>{const a=go(t,[0,-.85,.15],[2.2,-.45,.12],[3.4,-.045,.08],[6.2,-.045,.08],[9,.65,.30]),b=go(t,[0,.85,-.10],[2.2,.45,0],[3.4,.045,.08],[6.2,.045,.08],[9,.76,.30]);const h=t>3.4&&t<6.2;return[{...a,hug:h,hop:h?Math.abs(Math.sin(t*5))*.3:0},{...b,hug:h,dir:h?-1:b.dir},passer(t,.62,-1),passer(t,-.6)]}},
  {is:'fall',tower:[['theft',39],['fight',30],['fine',15]],told:'One person fell and two ran to help. The tower missed it completely.',people:t=>{const a=go(t,[0,-.70,.10],[3,0,.12],[9,0,.12]),f=clamp((t-3)/.35);return[{...a,lie:f},go(t,[0,.70,-.45],[3.6,.32,-.42],[5,.09,.08],[9,.09,.08]),go(t,[0,-.90,.62],[3.8,-.45,.6],[5.4,-.10,.16],[9,-.10,.16]),passer(t,-.62,-1)]}},
  {is:'fight',tower:[['fight',63],['theft',17],['fall',8]],told:'Shoving, then blows. This one the tower got.',people:t=>{const m=clamp((t-2.4)/.4),j=Math.sin(t*7.3)*Math.sin(t*3.1);const a=go(t,[0,-.55,.05],[2.5,-.075,.05],[9,-.075,.05]),b=go(t,[0,.55,.12],[2.5,.075,.05],[9,.075,.05]);a.x+=m*(j*.055+.05*Math.sin(t*1.1));b.x+=m*(j*.05+.05*Math.sin(t*1.1)+Math.max(0,Math.sin(t*5.2))*.04);b.y+=m*.05*Math.sin(t*2.3);return[{...a,hit:m*Math.max(0,Math.sin(t*9)),dir:1,run:Math.max(a.run,m*.15)},{...b,hit:m*Math.max(0,Math.sin(t*8+2)),dir:-1,run:Math.max(b.run,m*.15)},go(t,[0,-.8,-.5],[4,-.35,-.35],[9,-.33,-.33]),go(t,[0,.9,.55],[4.5,.42,.40],[9,.40,.38])]}}];
const LONG=9;
export function tower(calm){
  const cv=$('#grains'),x=cv.getContext('2d'),low=document.createElement('canvas'),q=low.getContext('2d'),box=$('#watch'),picks=$('#picks'),out=$('#seen'),next=$('#next'),hint=$('#hint');let n=0,t=0,said=false,you=0,won=0,near=0,now=0;
  const btn=Object.entries(KINDS).map(([k,l])=>{const b=document.createElement('button');b.type='button';b.textContent=l;b.dataset.k=k;b.onclick=()=>guess(k);picks.append(b);return b});
  function round(){t=0;said=false;out.replaceChildren();next.hidden=true;btn.forEach(b=>{b.disabled=false;b.className=''});hint.textContent=`Scene ${n+1} of ${ROUNDS.length}. Watch the people. What happened?`}
  function guess(k){if(said)return;said=true;const r=ROUNDS[n],ok=k===r.is;if(ok)you++;if(r.tower[0][0]===r.is)won++;if(r.tower.some(a=>a[0]===r.is))near++;
    btn.forEach(b=>{b.disabled=true;if(b.dataset.k===r.is)b.classList.add('yes');else if(b.dataset.k===k)b.classList.add('no')});
    const h=document.createElement('p');h.textContent='The tower’s top three';out.append(h);r.tower.forEach(([l,p],i)=>{const d=document.createElement('div');d.className='bar'+(l===r.is?' yes':'');d.innerHTML='<span></span><i></i><b></b>';d.children[0].textContent=KINDS[l];d.children[2].textContent=p+'%';d.children[1].style.setProperty('--w',p+'%');d.children[1].style.animationDelay=i*.18+'s';out.append(d)});
    hint.textContent=(ok?'Yes. ':'Not quite. ')+r.told;next.textContent=n<ROUNDS.length-1?'Next scene':'See the score';next.hidden=false;next.focus({preventScroll:true})}
  next.onclick=()=>{if(n<ROUNDS.length-1){n++;round();btn[0].focus({preventScroll:true})}else if(next.dataset.end){delete next.dataset.end;start();btn[0].focus({preventScroll:true})}else{next.dataset.end=1;out.replaceChildren();hint.textContent=`You named ${you} of ${ROUNDS.length}. The tower named ${won}, and had the answer in its top three ${near} times.`;next.textContent='Watch again';btn.forEach(b=>b.className='')}};
  function start(){n=you=won=near=0;delete next.dataset.end;round()}
  function person(p,s){ // a few grains tall, on purpose
    const c=q,w=s*.30,step=Math.sin(now*(p.run>.3?17:9)+p.x*3)*clamp(p.run*5);c.save();c.translate(p.sx,p.sy-(p.hop||0)*s*.12);
    c.fillStyle='rgba(8,8,10,.36)';c.beginPath();c.ellipse(-s*.42,s*.03,s*.52,s*.09,-.12,0,7);c.fill();
    if(p.lie){c.rotate(-p.lie*1.45)}c.fillStyle='#0c0c0e';c.strokeStyle='#0c0c0e';c.lineWidth=s*.12;c.lineCap='round';
    c.beginPath();c.moveTo(0,-s*.42);c.lineTo(step*s*.17,0);c.moveTo(0,-s*.42);c.lineTo(-step*s*.17,0);c.stroke();
    c.beginPath();c.moveTo(-w*.5,-s*.38);c.lineTo(-w*.42,-s*.80);c.lineTo(w*.42,-s*.80);c.lineTo(w*.5,-s*.38);c.fill();c.beginPath();c.arc(0,-s*.92,s*.105,0,7);c.fill();
    c.lineWidth=s*.09;c.beginPath();c.moveTo(0,-s*.74);const d=p.dir;if(p.hit>.05)c.lineTo(d*s*(.2+.3*p.hit),-s*.74);else if(p.hug)c.lineTo(d*s*.30,-s*.66);else c.lineTo(d*step*s*.16,-s*.44);c.stroke();
    if(p.bag){c.fillStyle='#fff';c.fillRect(p.dir*s*.12-s*.09,-s*.50,s*.2,s*.2)}c.restore()}
  return{open(){start()},focus(){btn[0].focus({preventScroll:true})},close(){},
    /** cam turns a place in the picture (0 to 1) into a place on the screen */
    draw(dt,cam){
      now+=dt;t+=calm?dt*.6:dt;if(t>LONG+.8)t=0;const f=2.4,w=Math.round(innerWidth/f),h=Math.round(innerHeight/f);if(low.width!==w||low.height!==h){low.width=w;low.height=h}if(cv.width!==innerWidth||cv.height!==innerHeight){cv.width=innerWidth;cv.height=innerHeight}
      x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);q.clearRect(0,0,w,h);if($('#dive').classList.contains('in'))return;
      const ps=ROUNDS[n].people(Math.min(t,LONG)).map(p=>{const[sx,sy]=cam(.535+p.x*.125,.655+p.y*.125);return{...p,sx:sx/f,sy:sy/f,s:(1+p.y*.22)}}).sort((a,b)=>a.sy-b.sy),s=clamp(innerHeight*.052,30,54)/f;q.globalAlpha=ease(clamp(t/.4))*ease(clamp((LONG+.8-t)/.5));for(const p of ps)person(p,s*p.s);
      x.imageSmoothingEnabled=true;x.globalAlpha=.94;x.drawImage(low,0,0,w,h,0,0,innerWidth,innerHeight);x.globalAlpha=1;
      // old glass: the eye of the tower
      const cx=innerWidth/2,cy=innerHeight*.47,R=Math.min(innerWidth*.52,innerHeight*.56),g=x.createRadialGradient(cx,cy,R*.72,cx,cy,R*1.55);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.45,'rgba(3,4,5,.62)');g.addColorStop(1,'rgba(3,4,5,.94)');x.fillStyle=g;x.fillRect(0,0,innerWidth,innerHeight);
      if(!calm){x.fillStyle='rgba(255,255,255,.035)';x.fillRect(0,(now*70)%innerHeight,innerWidth,2)}}}}
