// The Listening Stone: what the visitor types runs as AbiLang, and sand flies up to write the answer on the wall.
import {AbiLang,Fah} from './abilang.js';
const $=s=>document.querySelector(s),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=k=>k*k*(3-2*k);
const TRY=[['Say hello','FLEX "Hello, stone."'],
  ['Count to five','COOK i = 1\nLOCKIN i <= 5\n  FLEX i\n  COOK i = i + 1\nGG'],
  ['Make a decision','COOK score = 85\nBET score >= 90\n  FLEX "you ate"\nNAH\n  FLEX "solid, no cap"\nFRFR'],
  ['Tell it your name','COOK name = CHAT("What is your name?")\nFLEX "I will remember " + name'],
  ['Make a mistake','FLEX secret']];
const MAX=4200,N=new Float32Array(MAX*10); // per grain: from x,y  to x,y  bend  delay  push x,y  speed x,y
const COL=new Uint8Array(MAX),SHADES=[['#ffd694','#f7b765','#ffe9c4'],['#ff7a55','#f04a2c','#ffa184']];
export function stone(calm){
  const cv=$('#grains'),x=cv.getContext('2d'),code=$('#code'),said=$('#said'),hint=$('#hint'),send=$('#speak .line button');
  let vm,run=null,asking=false,lines=[],count=0,t0=0,now=0,box=null,glow=null,W=0,H=0;
  // the flat part of the wall, in the picture's own units (half the screen height is 1)
  const region=()=>{const a=innerWidth/innerHeight-.05;return a>1?{l:-.88,r:.58,b:-.07,t:.54}:{l:Math.max(-.88,-a),r:Math.min(.52,a),b:-.07,t:.50}};
  const where=(i,k)=>{const j=i*10,e=ease(k),b=Math.sin(Math.PI*e)*N[j+4];return[N[j]+(N[j+2]-N[j])*e+b,N[j+1]+(N[j+3]-N[j+1])*e+Math.abs(b)*.4]};
  const prog=i=>calm?1:clamp((now-t0-N[i*10+5])/1.15);
  function write(next){
    lines=next;const R=region(),S=innerHeight/2,w=Math.round((R.r-R.l)*S),h=Math.round((R.t-R.b)*S),c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});c.width=w;c.height=h;
    let rows,size=Math.min(h*.36,w*.16),src=lines.slice(-8);
    const font=z=>g.font=`500 ${z}px Jost,"Century Gothic",sans-serif`;
    const wrap=()=>{rows=[];for(const l of src){let r='';for(const word of l.text.split(/(?<=\s)/)){let q=word;if(r&&g.measureText(r+q).width>w){rows.push([r,l.bad]);r=''}while(g.measureText(q).width>w&&q.length>1){let n=q.length-1;while(n>1&&g.measureText(q.slice(0,n)).width>w)n--;rows.push([q.slice(0,n),l.bad]);q=q.slice(n)}r+=q}rows.push([r,l.bad])}};
    for(;;){font(size);wrap();if(rows.length*size*1.18<=h)break;if(size>17)size*=.93;else if(src.length>1)src=src.slice(1);else{rows=rows.slice(0,Math.floor(h/size/1.18));break}}
    g.textBaseline='middle';g.textAlign='center';const top=(h-rows.length*size*1.18)/2;rows.forEach(([t],i)=>{g.fillStyle='#fff';g.fillText(t,w/2,top+(i+.54)*size*1.18)});
    const D=g.getImageData(0,0,w,h).data;let step=1.6,pts;
    do{step*=1.12;pts=[];for(let py=0;py<h;py+=step)for(let px=0;px<w;px+=step)if(D[((py|0)*w+(px|0))*4+3]>120)pts.push(px,py)}while(pts.length/2>MAX);
    // new places for every grain; the ones left over fall back to the ground
    const old=count,n=pts.length/2,put=[];for(let i=0;i<old;i++)put.push(where(i,prog(i)));
    for(let i=0;i<Math.max(old,n);i++){const j=i*10,a=i<old?put[i]:[(Math.random()-.5)*2.2-.1,-.36-Math.random()*.16];N[j]=a[0];N[j+1]=a[1];
      if(i<n){N[j+2]=R.l+pts[i*2]/S;N[j+3]=R.t-pts[i*2+1]/S;const row=clamp(Math.floor((pts[i*2+1]-top)/(size*1.18)),0,rows.length-1);COL[i]=rows[row]?.[1]?1:0;N[j+5]=.5*pts[i*2]/w+.12*row+Math.random()*.25}
      else{N[j+2]=a[0]+(Math.random()-.3)*.3;N[j+3]=-.36-Math.random()*.16;N[j+5]=Math.random()*.3}
      N[j+4]=(Math.random()-.25)*.5;N[j+6]=N[j+7]=N[j+8]=N[j+9]=0}
    live=n;count=Math.max(old,n);t0=now;box={step:step/S};
    glow=document.createElement('canvas');glow.width=w+80;glow.height=h+80;const q=glow.getContext('2d');q.font=g.font;q.textBaseline='middle';q.textAlign='center';rows.forEach(([t,bad],i)=>{q.shadowColor=bad?'#ff3a1c':'#ff9a3c';q.shadowBlur=26;q.shadowOffsetX=4000;q.fillText(t,w/2+40-4000,40+top+(i+.54)*size*1.18)});glow.at=[R.l-40/S,R.t+40/S];
    said.textContent=lines.map(l=>l.text).join('\n')}
  let live=0;
  function hear(src){
    const out=[];hint.textContent='';let step;
    try{
      if(asking)step=run.next(src);else step=(run=vm.run(src)).next();
      asking=false;
      while(!step.done){if('flex'in step.value){out.push({text:step.value.flex});if(out.length>400)out.splice(0,200);step=run.next()}
        else{out.push({text:step.value.chat||'...'});asking=true;break}}
    }catch(e){asking=false;out.push({text:e instanceof Fah?e.message:'FAH: The stone cracked. Try something smaller.',bad:true});if(!(e instanceof Fah))console.error(e)}
    code.placeholder=asking?'Type your answer, then press Enter':'FLEX "anything"';send.textContent=asking?'Answer':'Speak';if(asking)code.value='';
    if(out.length)write(out);else{write([]);hint.textContent='No answer needed. It remembered that.';said.textContent=hint.textContent}}
  $('#speak').onsubmit=e=>{e.preventDefault();if(asking||code.value.trim())hear(code.value)};
  code.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();$('#speak').requestSubmit()}};
  for(const[t,c]of TRY){const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>{asking=false;code.value=c;code.scrollTop=0;hear(c);if(asking)code.focus()};$('#tries').append(b)}
  addEventListener('resize',()=>{if(box){write(lines)}});
  return{
    open(){vm=new AbiLang();asking=false;count=live=0;now=t0=0;code.value=TRY[0][1];code.placeholder='FLEX "anything"';send.textContent='Speak';write([{text:'Say something.'}]);document.fonts?.ready.then(()=>write(lines))},
    /** view: {zoom, pan:[x,y], shift:[x,y]} turns picture units into screen positions */
    draw(dt,view,ptr){
      now+=dt;const dpr=Math.min(devicePixelRatio||1,1.5),w=Math.round(innerWidth*dpr),h=Math.round(innerHeight*dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
      const S=h/2,z=view.zoom,X=q=>((q+view.shift[0])*z+view.pan[0])*S+w/2,Y=q=>h/2-((q+view.shift[1])*z+view.pan[1])*S;x.clearRect(0,0,w,h);
      const done=calm?1:clamp((now-t0-.9)/1.1);if(glow&&live){x.globalAlpha=.75*done*(.9+(calm?0:.1*Math.sin(now*1.7)));x.drawImage(glow,X(glow.at[0]),Y(glow.at[1]),glow.width*dpr*z,glow.height*dpr*z)}
      x.globalAlpha=1;const px=((ptr.x*dpr-w/2)/S-view.pan[0])/z-view.shift[0],py=((h/2-ptr.y*dpr)/S-view.pan[1])/z-view.shift[1],r=Math.max(1.3,box.step*S*z*1.02),k=Math.exp(-dt*5);
      for(let c=0;c<6;c++){x.fillStyle=SHADES[c/3|0][c%3];for(let i=c%3;i<count;i+=3){if(COL[i]!==(c/3|0))continue;const p=prog(i),j=i*10;if(i>=live&&p>=1)continue;const a=where(i,p);
        if(!calm){let dx=a[0]+N[j+6]-px,dy=a[1]+N[j+7]-py;const d=dx*dx+dy*dy;if(d<.012){const f=(.012-d)*900*dt/Math.sqrt(d+1e-5);N[j+8]+=dx*f*6;N[j+9]+=dy*f*6}
          N[j+8]=(N[j+8]-N[j+6]*26*dt)*k;N[j+9]=(N[j+9]-N[j+7]*26*dt)*k;N[j+6]+=N[j+8]*dt;N[j+7]+=N[j+9]*dt}
        x.fillRect(X(a[0]+N[j+6]),Y(a[1]+N[j+7]),r,r)}}
      if(count>live&&now-t0>1.6)count=live},
    focus(){matchMedia('(pointer:fine)').matches?(code.focus({preventScroll:true}),code.select()):$('#back').focus({preventScroll:true})}}}
