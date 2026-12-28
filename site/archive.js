// The Hall of Witnesses: find the line that changed, then test claims against the source.
// The check is Seraph's own rule: a quote must be 20 characters or more and stand word for word in the source.
const $=s=>document.querySelector(s),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=k=>k*k*(3-2*k);
const norm=t=>t.toLowerCase().replace(/\s+/g,' ').trim();
export const verify=(quote,source)=>{const q=norm(quote);return q.length>=20&&norm(source).includes(q)};
// Invented notices, written for this page. They are not real regulations.
const NOTICES=[
  {name:'Notice 14: Keeping records',at:0,old:'Every record must be kept for five years.',lines:['Every record must be kept for eight years.','Each page must name the person who wrote it.','A damaged page must be copied within ten days.','No page may leave the hall without a signature.','Copies must be checked against the original.'],found:'Five years became eight.',
   claims:['Every record must be kept for eight years.','A damaged page must be copied within ten days.','A lost page must be paid for by the keeper.']},
  {name:'Notice 22: Reporting faults',at:2,old:'Faults must be reported within thirty days.',lines:['A report must say what broke and when.','Reports are read by two people, never one.','Faults must be reported within three days.','The cause must be written down before any repair.','Closed reports are kept with the open ones.'],found:'Thirty days became three.',
   claims:['Reports are read by two people, never one.','Faults must be reported within thirty days.','Faults must be reported within three days.']},
  {name:'Notice 31: Who may enter',at:3,old:'Visitors may read any page without asking.',lines:['Each visit is written in the door book.','Lamps must be carried, never set down.','The door is locked one hour after sunset.','Visitors may read any page after asking.','Keepers may refuse a visit and must say why.'],found:'Without asking became after asking.',
   claims:['Each visit is written in the door book.','Visitors must be searched at the door.','Keepers may refuse a visit and must say why.']}];
export function archive(calm){
  const cv=$('#grains'),x=cv.getContext('2d'),A=$('#pageA'),B=$('#pageB'),hint=$('#hint'),again=$('#again'),light=$('#light');
  let n=-1,doc,stage='',left=0,threads=[],ash=[],lamp={x:0,y:0},aim={x:0,y:0},seen=false,held=0,over=null,now=0,made=0,timer=0;
  const fill=(el,title,items,kind)=>{el.className='sheet '+kind;el.replaceChildren();const h=document.createElement('h3');h.textContent=title;el.append(h);
    for(const t of items){const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=()=>pick(b);b.onfocus=()=>{if(b.matches(':focus-visible')){const r=b.getBoundingClientRect();aim={x:r.left+r.width/2,y:r.top+r.height/2};seen=true}};el.append(b)}};
  const lines=el=>[...el.querySelectorAll('button')];
  function start(){clearTimeout(timer);n=(n+1)%NOTICES.length;doc=NOTICES[n];stage='compare';threads=[];ash=[];held=0;over=null;again.hidden=true;
    fill(A,'Yesterday',doc.lines.map((l,i)=>i===doc.at?doc.old:l),'then');fill(B,'Today',doc.lines,'today');hint.textContent=`${doc.name}. One line changed overnight. Hold your lamp on it.`}
  function check(){const typing=$('#pages').contains(document.activeElement)&&document.activeElement.matches(':focus-visible');stage='claims';threads=[];made=0;fill(A,'The source',doc.lines,'then');
    const c=[...doc.claims];for(let i=c.length;i-->1;){const j=Math.random()*(i+1)|0;[c[i],c[j]]=[c[j],c[i]]}
    left=c.length;fill(B,'Claims about it',c.map(q=>`“${q}”`),'claims');lines(B).forEach((b,i)=>b.dataset.q=c[i]);hint.textContent='Three claims, each with a quote. Hold your lamp on one to test it.';if(typing)lines(B)[0].focus()}
  function pick(b){
    if(b.dataset.done)return;const i=lines(b.parentElement).indexOf(b);
    if(stage==='compare'){
      if(i!==doc.at){hint.textContent='That line is the same on both pages. Keep looking.';return}
      stage='found';const a=lines(A)[i],c=lines(B)[i];for(const e of[a,c]){e.classList.add('hit');e.dataset.done=1}threads.push({a,b:c,t:now,c:'#ff6a4d'});hint.textContent=doc.found+' Now see what people say about it.';timer=setTimeout(check,3600)}
    else if(stage==='claims'&&b.parentElement===B){
      b.dataset.done=1;left--;const q=b.dataset.q,ok=verify(q,doc.lines.join('\n'));
      if(ok){const s=lines(A).find(l=>norm(l.textContent).includes(norm(q)));b.classList.add('kept');s.classList.add('kept');threads.push({a:s,b,t:now,c:'#ffd07a'});hint.textContent='The thread holds. Those words are in the source.'}
      else{made++;burn(b);b.classList.add('ash');b.setAttribute('aria-label',b.textContent+' Rejected.');hint.textContent=norm(q)===norm(doc.old)?'Ash. That was true yesterday, but it is not in the source now.':'Ash. Those words are nowhere in the source.'}
      if(!left){stage='done';timer=setTimeout(()=>{hint.textContent='Two claims had a source. One did not.';again.hidden=false},2600)}}}
  function burn(b){if(calm)return;const r=b.getBoundingClientRect();for(let i=0;i<620;i++)ash.push({x:r.left+Math.random()*r.width,y:r.top+Math.random()*r.height,vx:(Math.random()-.35)*34,vy:-12-Math.random()*62,t:now+Math.random()*.5,l:1.3+Math.random()*1.7,s:1+Math.random()*2.4,w:Math.random()*6})}
  again.onclick=()=>{start();lines(B)[0].focus({preventScroll:true})};
  light.onclick=()=>{const on=$('#dive').classList.toggle('bright');light.setAttribute('aria-pressed',on);light.textContent=on?'Use the lamp':'Light the whole hall'};
  $('#dive').addEventListener('pointermove',e=>{if($('#dive').classList.contains('archive')){aim={x:e.clientX,y:e.clientY};seen=true}});
  $('#dive').addEventListener('pointerdown',e=>{if($('#dive').classList.contains('archive')){aim={x:e.clientX,y:e.clientY};seen=true}});
  return{
    open(){seen=false;aim={x:innerWidth/2+70,y:innerHeight*.42};lamp={...aim};$('#dive').classList.remove('bright');light.textContent='Light the whole hall';light.setAttribute('aria-pressed',false);start()},
    close(){clearTimeout(timer);again.hidden=true},
    /** draws threads, ash and the lamp ring; gives back the lamp position for the picture */
    draw(dt){
      now+=dt;const k=calm?1:1-Math.exp(-dt*13);lamp.x+=(aim.x-lamp.x)*k;lamp.y+=(aim.y-lamp.y)*k;const away=$('#dive').classList.contains('in');
      const dpr=Math.min(devicePixelRatio||1,1.5),w=Math.round(innerWidth*dpr),h=Math.round(innerHeight*dpr);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,innerWidth,innerHeight);
      [A,B].forEach((p,i)=>{if(!calm)p.style.transform=`rotate(${(Math.sin(now*.7+i*2)*.55).toFixed(3)}deg)`;const r=p.getBoundingClientRect();p.style.setProperty('--lx',(lamp.x-r.left).toFixed(1)+'px');p.style.setProperty('--ly',(lamp.y-r.top).toFixed(1)+'px')});
      if(away)return lamp;
      // resting the lamp on a line picks it
      let hit=null;if(seen&&(stage==='compare'||stage==='claims'))for(const b of[...(stage==='compare'?lines(A):[]),...lines(B)]){if(b.dataset.done)continue;const r=b.getBoundingClientRect();if(aim.x>r.left&&aim.x<r.right&&aim.y>r.top&&aim.y<r.bottom){hit=b;break}}
      if(hit!==over){over=hit;held=0}else if(hit&&held>=0){held+=dt;if(held>1.05){held=-1;pick(hit)}}
      for(const t of threads){const a=t.a.getBoundingClientRect(),b=t.b.getBoundingClientRect(),side=b.left>a.right-20,x0=side?a.right:a.right-14,y0=a.top+a.height/2,x1=side?b.left:b.right-14,y1=b.top+b.height/2,g=calm?1:clamp((now-t.t)/.55),s=calm?0:(1-ease(clamp((now-t.t-.35)/.7)))*70+Math.sin((now-t.t)*38)*3*Math.exp(-(now-t.t)*2.6);
        x.strokeStyle=t.c;x.lineWidth=1.8;x.shadowColor=t.c;x.shadowBlur=9;x.beginPath();const e=ease(g);for(let i=0;i<=24;i++){const q=i/24*e;x.lineTo(x1+(x0-x1)*q+(side?0:Math.sin(Math.PI*q)*12),y1+(y0-y1)*q+Math.sin(Math.PI*q)*s)}x.stroke();x.shadowBlur=0;x.fillStyle=t.c;for(const[u,v]of g===1?[[x0,y0],[x1,y1]]:[[x1,y1]]){x.beginPath();x.arc(u,v,4,0,7);x.fill()}}
      ash=ash.filter(p=>now<p.t+p.l);for(const p of ash){const q=(now-p.t)/p.l;if(q>0){p.x+=(p.vx+Math.sin(now*3+p.w)*22)*dt;p.y+=p.vy*dt}x.globalAlpha=q<0?1:1-q;x.fillStyle=q<.22?'#ff8a3c':q<.4?'#a8492a':'#8d8177';x.fillRect(p.x,p.y,p.s,p.s)}x.globalAlpha=1;
      if(hit&&held>.12){x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.arc(lamp.x,lamp.y,17,-Math.PI/2,-Math.PI/2+Math.PI*2*clamp(held/1.05));x.stroke()}
      return lamp}}}
