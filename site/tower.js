// The Far Tower: three cameras. The clip plays, nobody is asked anything, and when it ends the answer comes up.
// The clips are re-enactments made in Blender (blender/shar_*.py). The scores are SHAR's own recorded answers for three real test videos
// of the same kind, taken from the project's results. They were not computed on these clips, and the page says so.
const $=s=>document.querySelector(s),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
export const KINDS=['Abuse','Arrest','Arson','Assault','Burglary','Explosion','Fighting','Nothing unusual','Road accident','Robbery','Shooting','Shoplifting','Stealing','Vandalism'];
// key: the moment of the clip (seconds) to rest on under the answer. from: the real test video and its length.
export const CLIPS=[
  {src:'platform',cam:'Platform 2',clock:[17,42,6],key:6.3,from:'Stealing081',secs:41.9,top:[['Stealing',78.9],['Shooting',6.2],['Vandalism',5.9]]},
  {src:'street',cam:'Bank Street',clock:[23,18,41],key:5.9,from:'Robbery044',secs:15.5,top:[['Robbery',92.7],['Nothing unusual',2.5],['Burglary',1.5]]},
  {src:'court',cam:'East court',clock:[15,7,22],key:5.8,from:'Fighting003',secs:103.4,top:[['Fighting',76.3],['Assault',8.6],['Nothing unusual',3.9]]}];
const PLAIN='The clip is a re-enactment made in Blender.';
export function tower(calm){
  const box=$('#watch'),v=$('#feed video'),fx=$('#feed canvas'),x=fx.getContext('2d'),clock=$('#clock'),bar=$('#feed .bar i'),answer=$('#answer'),list=$('#kinds'),note=$('#source'),next=$('#next'),stop=$('#hold'),state=$('#state'),hint=$('#hint');
  const tabs=[...document.querySelectorAll('#cams button')],rows=Object.fromEntries(KINDS.map(k=>{const li=document.createElement('li');li.innerHTML='<span></span><i></i><b></b>';li.children[0].textContent=k;list.append(li);return[k,li]}));
  let n=0,on=false,said=false,due=0,seen=new Set(),turn=0,g=0,away=false;const files={};
  const file=i=>files[i]??=fetch(`video/${CLIPS[i].src}.mp4`).then(r=>{if(!r.ok)throw Error(r.status);return r.blob()}).then(b=>URL.createObjectURL(b)); // whole file first, so it can rest on any moment
  const grain=(()=>{const c=document.createElement('canvas');c.width=c.height=192;const q=c.getContext('2d'),d=q.createImageData(192,192);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=Math.random()*255;d.data[i+3]=255}q.putImageData(d,0,0);return c})();
  const label=()=>{const p=v.paused&&!said;stop.textContent=p?'Play':'Pause';stop.hidden=said};
  async function show(i){
    n=i;said=false;due=0;const my=++turn,c=CLIPS[i];box.className='';answer.hidden=true;next.hidden=true;state.textContent='Watching';note.textContent=PLAIN;hint.textContent='';for(const k in rows){rows[k].className='';rows[k].children[2].textContent='';rows[k].style.order=''}
    tabs.forEach((b,j)=>{b.setAttribute('aria-pressed',j===i)});$('#feed .cam').textContent=`Camera ${i+1}, ${c.cam}`;v.pause();v.removeAttribute('src');v.poster=`video/${c.src}.jpg`;v.load();bar.style.width='0';label();
    try{const u=await file(i);if(my!==turn||!on)return;v.src=u;if(calm)label();else await v.play().catch(()=>{});label();if(i<CLIPS.length-1)file(i+1).catch(()=>{})}
    catch{delete files[i];if(my===turn){state.textContent='The clip could not be loaded.';due=performance.now()+900}}}
  function say(){ // the answer
    if(said)return;said=true;seen.add(n);const c=CLIPS[n],[k,p]=c.top[0];if(v.duration)v.currentTime=Math.min(c.key,v.duration-.05);
    box.className='said';answer.hidden=false;answer.children[1].textContent=k;answer.children[2].textContent=`${p}% sure`;state.textContent='Answer';
    for(const q in rows)rows[q].className='out';c.top.forEach(([q,w],i)=>{const r=rows[q];r.className=i?'near':'first';r.style.order=i-9;r.children[2].textContent=w+'%';r.children[1].style.setProperty('--w',w+'%')});
    const all=seen.size===CLIPS.length;note.textContent=`${PLAIN} The scores are SHAR’s own recorded answer for ${c.from}, a real ${c.secs} second test video of the same kind. They were not computed on this clip.`+(all?' All three are ones it got right. Over its whole test set it is right 46.2% of the time.':'');
    next.textContent=all?'Watch again':'Next camera';next.hidden=false;label();next.focus({preventScroll:true})}
  next.onclick=()=>{if(seen.size===CLIPS.length){seen=new Set();show(0)}else show([1,2,3].map(d=>(n+d)%CLIPS.length).find(i=>!seen.has(i)))};
  tabs.forEach((b,i)=>b.onclick=()=>show(i));const flip=()=>{if(said)return;v.paused?v.play().catch(()=>{}):v.pause()};stop.onclick=flip;v.onclick=flip;v.onplay=v.onpause=label;
  v.onended=()=>{if(!said&&!due){state.textContent='Deciding';box.className='deciding';due=performance.now()+(calm?0:1100)}};
  return{open(){on=true;away=false;seen=new Set();show(0)},focus(){stop.focus({preventScroll:true})},close(){on=false;turn++;v.pause();v.removeAttribute('src');v.load()},
    draw(dt){
      const read=$('#dive').classList.contains('in');if(read!==away){away=read;if(!said)read?v.pause():v.play().catch(()=>{})} // reading about the project: the camera waits
      if(due&&performance.now()>due){due=0;say()}
      const t=v.currentTime||0,c=CLIPS[n],s=c.clock[0]*3600+c.clock[1]*60+c.clock[2]+t,z=q=>String(Math.floor(q)).padStart(2,'0');clock.textContent=`${z(s/3600)}:${z(s/60%60)}:${z(s%60)}`;if(!said)bar.style.width=(v.duration?clamp(t/v.duration)*100:0)+'%';
      g+=dt;if(g<1/15&&fx.width===480||calm&&fx.width===480)return;g=0;if(fx.width!==480){fx.width=480;fx.height=270} // the grain of a cheap camera
      x.clearRect(0,0,480,270);x.globalAlpha=.085;for(let a=-(Math.random()*192|0);a<480;a+=192)for(let b=-(Math.random()*192|0);b<270;b+=192)x.drawImage(grain,a,b);x.globalAlpha=1}}}
