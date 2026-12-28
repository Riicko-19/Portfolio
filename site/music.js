// The soundtrack between the opening and the last page: which track plays in which scene, from which second, how loud.
// The opening (Kiss the Ring) and the last page (the desert chant) are separate, in sound.js. This file goes silent for both.
// The clips are cut from the full songs by blender/pack_music.py, which also writes audio/scenes/list.json. The number beside each name raises songs that are too quiet to hear on a laptop. A scene whose clip is not in that list keeps its sound effects only.
// at, end: the part of the song to play, in seconds. vol: loudness, 0 to 100.
export const CUES={
  caladan:{at:42,end:72,vol:40,name:'Leaving Caladan'},
  herald:{at:25,end:55,vol:18,name:'Herald of the Change'},
  ripples:{at:35,end:60,vol:35,name:'Ripples in the Sand'},
  bene:{at:15,end:45,vol:20,name:'Bene Gesserit'},
  night:{at:5,end:23,vol:20,name:'Night on Arrakis'},
  messiah:{at:215,end:245,vol:50,name:'Southern Messiah'},
  arrival:{at:21,end:51,vol:18,name:'Arrival'},
  arena:{at:85,end:110,vol:40,name:'Harkonnen Arena'},
  emperor:{at:38,end:68,vol:18,name:'The Emperor'},
  shai:{at:210,end:240,vol:50,name:'Shai-hulud'},
  chani:{at:20,end:40,vol:25,name:'Visions of Chani'},
  ride:{at:35,end:95,vol:35,name:'Worm Ride'},
  quiet:{at:105,end:150,vol:30,name:'A Time of Quiet Between the Storms'}};
// The page from top to bottom: [track, first element, last element]. A title screen keeps the film's track if that is still playing.
export const SCORE=[['none','.cover'],['caladan','.chapter[data-bg=sea]'],['herald','[data-shot=wide]','#gate'],
  ['ripples','[data-film=flight]'],['bene','.chapter[data-bg=veil]',null,'ripples'],['bene','[data-shot=far]','[data-shot=listen]'],
  ['gaib','[data-film=gaib]'],['arrival','.chapter[data-bg=ink]',null,'messiah'],['arrival','[data-shot=enter]','[data-shot=hall]'],
  ['arena','[data-film=throne]'],['emperor','.chapter[data-bg=dunes]',null,'arena'],['emperor','[data-shot=square]','[data-shot=tower]'],
  ['shai','[data-film=worm-rise]'],['chani','[data-shot=maw]','[data-shot=back]'],['quiet','#sky'],['none','#end']];
export const FILM={caladan:'caladan',flight:'ripples',gaib:'gaib',throne:'arena','worm-rise':'shai'};
const DIVE={shield:'herald',stone:'bene',archive:'arrival',tower:'emperor',ride:'ride'},AFTER={night:'messiah',chani:'ride',ride:'quiet'};
export const SET={first:1.5,last:2.5,cross:2,seen:.55,settle:.3}; // seconds to fade in, to fade out, and to cross from one track to the next; how much of the screen a scene must fill; how long it must hold
const LINE=['caladan','herald','ripples','bene','night','messiah','arrival','arena','emperor','shai','chani','ride','quiet'];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k;
// Wormsign grows with the picture: empty desert, trembling, something moving, the worm, its size. [share of the film, loudness]
const SWELL=[[0,15],[.10,15],[.17,22],[.235,22],[.32,32],[.48,35],[.56,50],[.78,50],[.86,40],[1,40]];
export const swell=k=>{const i=SWELL.findIndex(p=>p[0]>=k);if(i<=0)return SWELL[0][1];const[a,b]=[SWELL[i-1],SWELL[i]];return mix(a[1],b[1],(k-a[0])/(b[0]-a[0]))};
/** which track belongs to what is on screen ('none' and 'hush' are silence). q: what the page reports; cur: the track now; over: that track has finished. Null means leave it as it is. */
export function choose(q,cur,over){
  const film=(n,i,t,full)=>{if(FILM[n]!=='gaib')return{n:FILM[n],full};
    if(i>=2||cur==='messiah'&&!full)return{n:'messiah',full}; // the stranger is in the hall
    return full&&i===1&&t>4.1?{n:'hush',full}:{n:'night',full}};
  if(q.in){if(q.in==='cinema')return q.reel?film(...q.reel,true):null;return{n:q.in==='ride'&&q.up>0?'quiet':DIVE[q.in],now:q.in==='ride'}}
  if(q.taking)return{n:'ride',now:true};
  if(q.intro)return{n:'none'};
  if(q.worm||!q.score)return null;
  const[n,,,keep]=q.score;if(keep&&cur===keep&&!over)return null;
  return n==='gaib'?film('gaib',q.reel?.[1]??0,0,false):{n}}
/** how loud a track should be at this moment */
export function loud(n,q){
  if(n==='shai'&&q.k!=null)return swell(q.k);
  if(n==='ride')return q.got?40:35;
  if(n==='bene'&&q.in==='stone')return 15;
  return CUES[n].vol}
export function music(){
  const M={live:false,own:false,fresh:false,wait:false,hush:false,mute:false,between:false,cur:null,log:[]},D={};let C=null,out=null,have=null,cand='',since=0,full=false,over=false,slept=false,began=-1e9;
  const spans=SCORE.map(s=>({s,a:document.querySelector(s[1]),b:document.querySelector(s[2]??s[1])}));
  M.scene=()=>{const H=innerHeight;for(const{s,a,b}of spans){const r=Math.min(H,b.getBoundingClientRect().bottom)-Math.max(0,a.getBoundingClientRect().top);if(r/H>=SET.seen)return s}return null};
  M.connect=(c,o)=>{C=c;out=o;fetch('audio/scenes/list.json').then(r=>r.ok?r.json():{}).then(l=>have=new Map(Object.entries(l))).catch(()=>have=new Map())};
  // a clip is fetched whole, so that it starts at once and works on any server
  const deck=n=>D[n]??=(()=>{const a=new Audio(),g=C.createGain(),d={a,g,f:0,to:0,secs:1,lvl:0,lift:have.get(n),sent:-1,ready:false};g.gain.value=0;a.preload='auto';C.createMediaElementSource(a).connect(g);g.connect(out);
    a.onended=()=>{d.f=d.to=0;if(M.cur===n)over=true};fetch(`audio/scenes/${n}.mp3`).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>{a.src=URL.createObjectURL(b);d.ready=true}).catch(()=>{have.delete(n);console.warn(`The clip for "${CUES[n].name}" is missing.`)});return d})();
  const fade=(d,to,secs)=>{d.to=to;d.secs=secs},play=d=>d.a.play().catch(e=>{if(e.name!=='AbortError')console.warn('A music clip could not be played.')});
  const begin=(n,all,secs)=>{const d=deck(n);for(const k in D)if(k!==n&&D[k].f>0)fade(D[k],0,secs[1]);M.cur=n;full=all;over=false;began=performance.now();d.f=d.lvl=0;d.a.currentTime=0;fade(d,1,secs[0]);M.log.push(n+(all?'*':''));play(d)};
  const freeze=()=>{for(const k in D)if(!D[k].a.paused)D[k].a.pause()},thaw=()=>{for(const k in D)if(D[k].f>0||D[k].to>0)play(D[k])};
  M.sleep=freeze;M.wake=()=>{if(!slept)thaw()};M.stop=()=>{freeze();for(const k in D)Object.assign(D[k],{f:0,to:0});M.cur=null;M.live=false;cand='';over=slept=false};
  M.update=(q,dt)=>{
    M.between=!q.intro&&(!!q.in||!!q.taking||q.score?.[0]!=='none'); // a scene that is open counts, wherever the page behind it stands
    M.wait=!have;if(!C||!have)return;
    if(!!q.paused!==slept){slept=!!q.paused;slept?freeze():thaw()}if(slept)return; // a paused film pauses its music
    const asked=choose(q,M.cur,over);M.own=M.between&&(asked?asked.n==='hush'||have.has(asked.n):M.own); // this scene has a song, so the sound effects stay out of it
    const w=M.mute?{n:'none',now:true}:asked,id=w?w.n+(w.full?'*':''):'',now=performance.now();M.hush=w?.n==='hush';M.wait=!!w&&have.has(w.n)&&(w.n!==M.cur||!!w.full&&!full);if(id!==cand){cand=id;since=now}
    M.fresh=M.own&&!M.mute&&(asked&&asked.n!==M.cur?now-since<4e3:!over&&now-began<2500); // the page moves slowest now, so that the song is heard before its scene is gone
    // have the next tracks ready before they are needed, then fetch the rest one at a time, in the order of the page
    if(!q.intro&&q.score?.[1]!=='#end'){const i=q.score?SCORE.indexOf(q.score):-1,soon=[w?.n,AFTER[w?.n],...(i>=0?SCORE.slice(i,i+3).flatMap(s=>s[0]==='gaib'?['night','messiah']:s[0]):[])];for(const n of soon)if(CUES[n]&&have.has(n))deck(n);
      if(!navigator.connection?.saveData&&Object.keys(D).every(n=>D[n].ready||!have.has(n))){const next=[...LINE.slice(Math.max(0,LINE.indexOf(M.cur))),...LINE].find(n=>have.has(n)&&!D[n]);if(next)deck(next)}}
    // the same track carries on, except that opening a film full screen starts its track with it
    if(w&&(w.n!==M.cur||w.full&&!full)&&(w.now||w.full||now-since>SET.settle*1e3)){
      if(!CUES[w.n]||!have.has(w.n)){if(M.cur){for(const k in D)fade(D[k],0,M.hush?.6:w.now?1:SET.last);M.cur=null;full=false}}
      else if(deck(w.n).ready){const was=M.cur&&!over;begin(w.n,!!w.full,w.n==='ride'?[.4,.8]:was?[SET.cross,M.cur==='ride'?SET.last:SET.cross]:[SET.first,SET.last])}}
    if(full&&(q.ended||w&&!w.full)){full=false;if(q.ended&&M.cur){over=true;fade(D[M.cur],0,SET.last)}} // the film is over, so its music goes too
    if(M.cur&&!over){const c=CUES[M.cur],d=D[M.cur];if(!full&&!w?.full&&!(q.in==='ride'&&!q.up)&&d.a.currentTime>c.end-c.at-SET.last){over=true;fade(d,0,SET.last)}
      const goal=loud(M.cur,q)/100;d.lvl=d.lvl?d.lvl+(goal-d.lvl)*(1-Math.exp(-dt*1.8)):goal}
    M.live=false;for(const k in D){const d=D[k];if(d.f!==d.to){d.f=d.to>d.f?Math.min(d.to,d.f+dt/d.secs):Math.max(d.to,d.f-dt/d.secs);if(d.f===0&&!d.a.paused)d.a.pause()}
      if(d.f>0||d.to>0)M.live=true;const v=d.lvl*d.lift*Math.sin(d.f*Math.PI/2);if(Math.abs(v-d.sent)>.0005){d.sent=v;d.g.gain.setTargetAtTime(v,C.currentTime,.03)}}};
  Object.defineProperties(M,{decks:{get:()=>D},name:{get:()=>M.live&&M.cur&&!over?CUES[M.cur].name:''}});return M}
