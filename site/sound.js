import {music} from './music.js';
// Every sound effect, made in the browser from noise and simple tones. No recordings.
// Beds play for as long as their scene is on screen; hits play once. Off until the visitor turns sound on.
// The opening and the last page have their own music, below. The scenes in between have theirs in music.js, and no sound effects at all: they covered the songs. The effects for those scenes are only heard when a clip is missing.
// MUSIC: which track plays where. opening-140.mp3 is already cut to begin at 1:40 of the song. once: play to the end and stop, instead of repeating.
// The opening track also comes in whenever no scene is playing its own and nobody has scrolled for `idle` seconds, and the effects fade away under it. opening: the prophecy and the first page. ending: the last page. under: how far music drops when something loud happens.
export const MUSIC={opening:{src:'audio/opening-140.mp3',volume:.75,once:true},ending:{src:'audio/ending.mp3',volume:.6},under:.75,beds:.45,idle:3};
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),rnd=(a,b)=>a+Math.random()*(b-a);
// Which beds each cutscene shot uses, and which hits happen at which second of the shot.
const REEL={
  caladan:[[{sea:.9,wind:.25,engine:.55},[[2.2,'surge'],[5,'surge']]],[{sea:.4,wind:.6,grass:.5,engine:.35},[]],[{sea:.6,wind:.3},[]],[{wind:.5,engine:.8},[[.2,'deep']]]],
  flight:[[{wings:.85,wind:.5,sand:.25},[]],[{wings:.95,wind:.7,sand:.4},[[.3,'whoosh']]],[{wings:.6,wind:.5,crowd:.10},[]],[{wings:.4,wind:.6,sand:.6},[[1,'whoosh']]]],
  gaib:[[{wind:.7,sand:.6,crowd:.18},[[.4,'deep']]],[{hall:.6,crowd:.5},[]],[{hall:.55,crowd:.20,fire:.25,heart:.35},[[.3,'hush']]],[{hall:.5,cloth:.35,heart:.5},[[.7,'staff'],[1.1,'shout']]],[{hall:.5,crowd:.10,fire:.28},[[2.6,'flame']]],
    [{hall:.6,fire:.3,wind:.12},[[.4,'deep']]],[{hall:.35,fire:.4,heart:.6},[[.9,'stone']]],[{hall:.30,crowd:.12,heart:.8},[[3.1,'shout'],[3.7,'cheer'],[5.2,'cheer']]],[{hall:.5,crowd:.75,cloth:.4},[[.4,'cheer'],[2.6,'cheer']]],[{hall:.45,fire:.45,crowd:.10,wind:.15},[[.5,'staff'],[4.2,'flame']]]],
  throne:[[{wind:.5,sand:.5,engine:.9},[[2,'surge'],[7,'deep']]],[{crowd:.8,hall:.3},[[3,'cheer']]],[{wind:.35,cloth:.35},[]],[{wind:.22,heart:.7},[]],[{wind:.45,sand:.2,cloth:.25},[]]],
  'worm-rise':[[{wind:.5,sand:.6,worm:.35},[[4,'deep']]],[{sand:1,worm:.8},[[.3,'surge'],[1,'rumble'],[4,'deep']]],[{sand:.9,worm:1,wind:.4},[[1,'roar']]],[{sand:.8,worm:.9},[[.2,'surge'],[1.6,'roar']]]]};
const CHAPTER={sea:{sea:.8,wind:.3,engine:.35},veil:{cloth:.6,hall:.5,wind:.15},ink:{hall:.4,paper:.7,wind:.12},dunes:{wind:.7,sand:.7}};
const PANEL={wide:{hall:.6,hum:.12},drop:{cloth:.5,hall:.4,wind:.2},face:{hall:.5,heart:.5},guard:{hall:.4,hum:.25},oath:{hall:.4,fire:.25},shield:{hum:.45,hall:.3},
  far:{wind:.8,sand:.5},carve:{wind:.3,sand:.35,hall:.2},low:{wind:.4,sand:.3},voice:{hall:.5,heart:.35},listen:{wind:.35,sand:.4,fire:.2},enter:{hall:.4,wind:.3,paper:.8},keeper:{hall:.4,paper:.6,fire:.25},wind:{wind:.55,paper:1},hall:{hall:.5,fire:.4,paper:.35},
  square:{crowd:.55,wind:.25},crowd:{crowd:.8},lone:{wind:.4,crowd:.12},tower:{wind:.5,crowd:.25},maw:{worm:.8,sand:.6},chani:{wind:.6,sand:.6},reins:{worm:.7,sand:.8,wind:.4},back:{worm:.55,sand:.7,wind:.7},sky:{wind:.5,sand:.18}};
const ENTER={oath:'blade',enter:'page',keeper:'page',wind:'pages',drop:'whoosh',carve:'stone',maw:'roar',crowd:'cheer'};
const DIVE={shield:{hum:.8,hall:.4},stone:{wind:.3,sand:.45,fire:.2},archive:{hall:.45,fire:.55,paper:.3},tower:{hall:.35,hum:.22},ride:{worm:.9,sand:1,wind:.9}};
export function sound(){
  let C=null,on=false,out,fx,echo,mus,limit,meter,duckT=0;const B={},N={},S={hits:0},TR={};let last={},where='',tick=0,fxv=.9;const M=music();S.music=M;const fired={};
  const noise=(kind,secs)=>{const r=C.sampleRate,n=Math.floor(r*secs),f=Math.floor(r*.6),b=C.createBuffer(2,n,r);for(let c=0;c<2;c++){const x=new Float32Array(n+f);let a=0,p=[0,0,0];for(let i=0;i<n+f;i++){const w=Math.random()*2-1;
    if(kind==='brown'){a=(a+.02*w)/1.02;x[i]=a*3.4}else if(kind==='pink'){p[0]=.99765*p[0]+w*.099;p[1]=.963*p[1]+w*.2965;p[2]=.57*p[2]+w*1.0527;x[i]=(p[0]+p[1]+p[2]+w*.1848)*.17}else x[i]=w*.55}
    const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=x[i+f];for(let i=0;i<f;i++){const k=i/f;d[n-f+i]=x[n+i]*Math.sqrt(1-k)+x[i]*Math.sqrt(k)}}return b}; // the end runs into the start, so the loop has no click
  // crackle and paper: many tiny events written into a long loop
  const grains=(secs,per,make)=>{const r=C.sampleRate,b=C.createBuffer(2,r*secs,r);for(let i=0;i<secs*per;i++){const at=Math.random()*(secs-1)*r|0,L=Math.random(),g=make(),d=[b.getChannelData(0),b.getChannelData(1)];for(let j=0;j<g.length;j++){d[0][at+j]+=g[j]*(1-L*.7);d[1][at+j]+=g[j]*(.3+L*.7)}}return b};
  const flap=()=>{const r=C.sampleRate,n=r*rnd(.18,.5)|0,g=new Float32Array(n),f=rnd(16,34);let lp=0;for(let i=0;i<n;i++){const t=i/n,q=Math.pow(Math.abs(Math.sin(Math.PI*f*(1-t*.4)*i/r)),6);lp+=((Math.random()*2-1)-lp)*rnd(.35,.5);g[i]=lp*q*Math.sin(Math.PI*t)*.55}return g};
  const pop=()=>{const r=C.sampleRate,n=r*rnd(.002,.02)|0,g=new Float32Array(n),a=Math.pow(Math.random(),3)*.9+.05;for(let i=0;i<n;i++)g[i]=(Math.random()*2-1)*a*Math.exp(-i/n*6);return g};
  const node=(type,p={})=>{const n=C['create'+type]();for(const k in p)n[k]?.setValueAtTime?n[k].value=p[k]:n[k]=p[k];return n};
  const chain=(...n)=>{for(let i=0;i<n.length-1;i++)n[i].connect(n[i+1]);return n[n.length-1]};
  const loop=(b,rate=1)=>{const s=node('BufferSource',{buffer:b,loop:true,playbackRate:rate});s.start(0,Math.random()*b.duration);return s};
  const sway=(param,hz,depth)=>{const o=node('Oscillator',{frequency:hz}),g=node('Gain',{gain:depth});o.connect(g);g.connect(param);o.start(C.currentTime+Math.random())};
  const bp=(f,q=1,type='bandpass')=>node('BiquadFilter',{type,frequency:f,Q:q});
  function bed(name,level,parts,wet=0){const g=node('Gain',{gain:0});parts.forEach(p=>p.connect(g));g.connect(fx);if(wet){const w=node('Gain',{gain:wet});g.connect(w);w.connect(echo)}B[name]={g,level,v:0}}
  function build(){
    C=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
    limit=node('DynamicsCompressor',{threshold:-10,knee:8,ratio:12,attack:.004,release:.22});out=node('Gain',{gain:0});meter=node('Analyser',{fftSize:4096});fx=node('Gain',{gain:.9});mus=node('Gain',{gain:1});chain(limit,out,meter,C.destination);fx.connect(limit);mus.connect(limit);
    const ir=C.createBuffer(2,C.sampleRate*2.8,C.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<d.length;i++){const t=i/d.length;l+=((Math.random()*2-1)-l)*(.6-.5*t);d[i]=l*Math.pow(1-t,3.2)}}echo=node('Convolver',{buffer:ir});const wet=node('Gain',{gain:.55});chain(echo,wet,fx);
    N.white=noise('white',5);N.pink=noise('pink',9);N.brown=noise('brown',11);N.fire=grains(9,34,pop);N.flaps=grains(12,1.5,flap);
    {const a=bp(420,.9),b=bp(950,2.4),ga=node('Gain',{gain:.9}),gb=node('Gain',{gain:.22});sway(a.frequency,.07,190);sway(a.frequency,.19,90);sway(b.frequency,.11,330);sway(ga.gain,.13,.4);sway(gb.gain,.09,.18);loop(N.pink).connect(a);loop(N.pink,.8).connect(b);bed('wind',1.5,[chain(a,ga),chain(b,gb)],.08)}
    {const h=bp(4200,.6),g=node('Gain',{gain:.6});sway(g.gain,.23,.28);sway(g.gain,.61,.16);sway(h.frequency,.17,1300);loop(N.white).connect(h);bed('sand',.20,[chain(h,g)])}
    {const l=bp(480,.4,'lowpass'),g=node('Gain',{gain:.6}),h=bp(2300,.5),q=node('Gain',{gain:.10});sway(g.gain,.105,.34);sway(l.frequency,.105,240);sway(q.gain,.105,.09);loop(N.brown).connect(l);loop(N.white).connect(h);bed('sea',1.0,[chain(l,g),chain(h,q)])}
    {const h=bp(3000,.5),g=node('Gain',{gain:.4});sway(g.gain,.31,.3);loop(N.pink,1.3).connect(h);bed('grass',.45,[chain(h,g)])}
    {const l=bp(260,.6,'lowpass'),g=node('Gain',{gain:.6});sway(g.gain,3.1,.12);sway(g.gain,.7,.15);loop(N.brown,1.2).connect(l);const k=node('Gain',{gain:.75});loop(N.fire).connect(k);bed('fire',.75,[chain(l,g),k])}
    {const k=bp(2600,.5);loop(N.flaps).connect(k);const k2=node('Gain',{gain:.7});loop(N.flaps,.71).connect(k2);bed('paper',.8,[k,k2],.25)}
    {const l=bp(700,.7,'lowpass'),g=node('Gain',{gain:.4});sway(g.gain,1.3,.22);sway(g.gain,.43,.2);loop(N.pink,.7).connect(l);const f=bp(420,.8,'lowpass');loop(N.flaps,.33).connect(f);bed('cloth',.5,[chain(l,g),f])}
    {const l=bp(150,.7,'lowpass');loop(N.brown,.6).connect(l);const o=node('Oscillator',{frequency:73}),og=node('Gain',{gain:.035});sway(og.gain,.08,.02);o.start();bed('hall',.75,[l,chain(o,og)],.3)}
    {const w=[];for(const[f,q,hz]of[[310,5,3.3],[520,6,4.4],[760,6,5.1],[1150,7,3.9],[1900,5,4.7],[430,7,2.7]]){const b=bp(f,q),g=node('Gain',{gain:.35});sway(b.frequency,hz*.37,f*.16);sway(g.gain,hz,.2);sway(g.gain,hz*.23,.14);loop(N.pink,rnd(.8,1.2)).connect(b);w.push(chain(b,g))}bed('crowd',1.5,w,.45)}
    {const am=node('Gain',{gain:.5}),o=node('Oscillator',{type:'sawtooth',frequency:27}),sh=node('Gain',{gain:.5}),l=bp(900,.7,'lowpass');o.connect(sh);sh.connect(am.gain);sway(o.frequency,.4,2.2);o.start();loop(N.pink).connect(l);const d=node('Oscillator',{type:'triangle',frequency:54}),dg=node('Gain',{gain:.22});sway(d.frequency,.4,4);d.start();bed('wings',.75,[chain(l,am),chain(d,dg)],.12)}
    {const p=[];for(const[f,v]of[[41,.5],[41.6,.45],[62,.22],[83,.10]]){const o=node('Oscillator',{type:'sawtooth',frequency:f}),l=bp(170,.8,'lowpass'),g=node('Gain',{gain:v*.5});sway(l.frequency,.12,60);o.start();p.push(chain(o,l,g))}const n=bp(120,.7,'lowpass');loop(N.brown,.7).connect(n);bed('engine',.55,[...p,n],.25)}
    {const p=[];for(const[f,v]of[[110,.16],[110.7,.16],[220.5,.07],[331,.035]]){const o=node('Oscillator',{type:'sine',frequency:f}),g=node('Gain',{gain:v});sway(g.gain,rnd(.3,1.4),v*.45);o.start();p.push(chain(o,g))}const h=bp(5200,3),g=node('Gain',{gain:.05});sway(g.gain,6.3,.03);loop(N.white).connect(h);bed('hum',.7,[...p,chain(h,g)],.2)}
    {const l=bp(95,.9,'lowpass'),g=node('Gain',{gain:1.1});sway(g.gain,1.7,.35);sway(g.gain,.37,.3);loop(N.brown,.8).connect(l);const b=bp(340,1.2),bg=node('Gain',{gain:.4});sway(bg.gain,.9,.25);sway(b.frequency,.5,120);loop(N.brown,1.6).connect(b);const o=node('Oscillator',{frequency:36}),og=node('Gain',{gain:.3});sway(o.frequency,.21,5);o.start();bed('worm',.8,[chain(l,g),chain(b,bg),chain(o,og)],.12)}
    B.heart={level:1,v:0,g:null,next:0};M.connect(C,mus)}
  // hits
  const burst=(buf,{at=0,type='bandpass',f=[800,800],q=1,a=.01,d=.4,v=.5,wet=.3,pan=0,rate=1})=>{const t=C.currentTime+at,s=node('BufferSource',{buffer:buf,loop:true,playbackRate:rate}),b=bp(f[0],q,type),g=node('Gain',{gain:0}),p=node('StereoPanner',{pan});b.frequency.setValueAtTime(f[0],t);b.frequency.exponentialRampToValueAtTime(f[1],t+a+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);chain(s,b,g,p,fx);if(wet){const w=node('Gain',{gain:wet});p.connect(w);w.connect(echo)}s.start(t,Math.random()*buf.duration);s.stop(t+a+d+.05);s.onended=()=>p.disconnect()};
  const tone=(f,{at=0,to=f,type='sine',a=.005,d=.5,v=.3,wet=.2})=>{const t=C.currentTime+at,o=node('Oscillator',{type}),g=node('Gain',{gain:0});o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+a+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);chain(o,g,fx);if(wet){const w=node('Gain',{gain:wet});g.connect(w);w.connect(echo)}o.start(t);o.stop(t+a+d+.05);o.onended=()=>g.disconnect()};
  const H={
    page(at=0){const p=rnd(-.5,.5);burst(N.white,{at,f:[1500,5200],q:.8,a:.10,d:.16,v:.26,pan:p});burst(N.white,{at:at+.2,f:[4200,1300],q:.9,a:.03,d:.15,v:.20,pan:-p*.5});burst(N.pink,{at:at+.33,f:[500,240],q:.8,a:.004,d:.09,v:.35,pan:-p})},
    pages(){for(let i=0;i<6;i++)H.page(i*.13+rnd(0,.06))},
    deep(){tone(74,{to:30,d:2.2,v:.55,wet:.4});burst(N.brown,{type:'lowpass',f:[320,60],d:1.8,v:.8})},
    rumble(){burst(N.brown,{type:'lowpass',f:[48,120],q:1.2,a:4,d:6,v:1.5,wet:.2});tone(31,{to:47,a:4,d:6,v:.5,wet:0});tone(62,{to:88,a:4.5,d:5,v:.22,wet:.1})},
    surge(){burst(N.brown,{type:'lowpass',f:[160,900],a:1.1,d:2.0,v:.6});burst(N.white,{f:[900,2600],q:.5,a:1.3,d:1.8,v:.07})},
    whoosh(){burst(N.pink,{f:[260,1700],q:1.1,a:.35,d:.5,v:.6,pan:rnd(-.6,.6)})},
    flame(){burst(N.pink,{type:'lowpass',f:[1700,300],a:.05,d:.8,v:.5});for(let i=0;i<7;i++)burst(N.white,{at:rnd(.05,.8),f:[3000,1800],q:1,a:.001,d:.02,v:rnd(.1,.4),pan:rnd(-.4,.4)})},
    burn(){burst(N.pink,{type:'lowpass',f:[500,2400],a:.5,d:1.1,v:.40});for(let i=0;i<16;i++)burst(N.white,{at:rnd(.1,1.5),f:[3500,1500],q:1,a:.001,d:rnd(.01,.04),v:rnd(.08,.4),pan:rnd(-.7,.7)})},
    cheer(){for(const f of[380,620,980,1600])burst(N.pink,{f:[f,f*1.18],q:3,a:.7,d:2.2,v:.55,wet:.6,pan:rnd(-.6,.6)});burst(N.white,{f:[2200,1700],q:.6,a:.9,d:1.9,v:.06})},
    shout(){for(const[f,v]of[[520,.9],[1050,.55],[2300,.2]])for(let i=0;i<3;i++)burst(N.pink,{at:i*.24,f:[f*1.05,f*.86],q:7,a:.03,d:.22,v:v*(1+i*.15),wet:.9})},
    staff(){for(const[at,v]of[[0,1],[.012,.5]]){burst(N.brown,{at,type:'lowpass',f:[900,130],a:.002,d:.24,v:1.1*v,wet:.9});tone(118,{at,to:58,d:.22,v:.42*v,wet:.8})}burst(N.pink,{f:[1500,700],q:2,a:.001,d:.05,v:.4,wet:.8})},
    hush(){for(let i=0;i<9;i++)burst(N.pink,{at:rnd(0,.8),f:[rnd(260,700),rnd(200,420)],q:.9,a:.12,d:rnd(.3,.7),v:.22,wet:.5,pan:rnd(-.8,.8)})},
    blade(){for(const[f,v]of[[2140,.10],[3370,.08],[5230,.05],[7010,.03]])tone(f,{to:f*.996,d:1.7,v,wet:.5});burst(N.white,{f:[2600,7800],q:2,a:.16,d:.22,v:.16})},
    zap(){tone(330,{to:120,type:'triangle',d:.28,v:.30,wet:.4});burst(N.white,{f:[5200,1100],q:1.4,a:.002,d:.18,v:.24});tone(84,{to:52,d:.3,v:.35})},
    stone(){burst(N.brown,{type:'lowpass',f:[700,140],a:.02,d:.9,v:.9,wet:.5});for(let i=0;i<9;i++)burst(N.pink,{at:rnd(0,.8),f:[rnd(700,1900),500],q:3,a:.002,d:.06,v:rnd(.1,.35),pan:rnd(-.3,.3)})},
    good(){tone(392,{d:.9,v:.12,wet:.6});tone(588,{at:.12,d:1.2,v:.11,wet:.6})},
    bad(){tone(150,{to:96,type:'triangle',d:.45,v:.30});burst(N.brown,{type:'lowpass',f:[500,120],d:.3,v:.5})},
    spice(){burst(N.pink,{f:[600,3600],q:.7,a:.12,d:.9,v:.45});tone(294,{to:440,d:1.1,v:.13,wet:.7})},
    roar(){const t=C.currentTime,o=node('Oscillator',{type:'sawtooth'}),m=node('Oscillator',{frequency:23}),mg=node('Gain',{gain:26}),sh=node('WaveShaper',{curve:Float32Array.from({length:257},(_,i)=>Math.tanh((i/128-1)*3))}),b=bp(300,.8,'lowpass'),g=node('Gain',{gain:0});o.frequency.setValueAtTime(48,t);o.frequency.linearRampToValueAtTime(88,t+.9);o.frequency.exponentialRampToValueAtTime(34,t+3.2);b.frequency.setValueAtTime(160,t);b.frequency.linearRampToValueAtTime(760,t+.9);b.frequency.exponentialRampToValueAtTime(130,t+3.2);m.connect(mg);mg.connect(o.frequency);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.42,t+.7);g.gain.exponentialRampToValueAtTime(.0001,t+3.3);chain(o,sh,b,g,fx);g.connect(echo);o.start(t);m.start(t);o.stop(t+3.4);m.stop(t+3.4);o.onended=()=>g.disconnect();burst(N.brown,{f:[260,900],q:.8,a:.8,d:2.4,v:.9});H.deep()},
    beat(v=1){tone(62,{to:40,d:.16,v:.5*v,wet:0});tone(56,{at:.23,to:36,d:.18,v:.34*v,wet:0})}};
  const LOUD=new Set(['roar','cheer','shout','deep','stone','burn']);
  S.hit=(n,...a)=>{if(!on||!H[n]||C.state!=='running'||M.own)return;S.hits++;(S.log??=[]).push(n);if(S.log.length>40)S.log.shift();if(LOUD.has(n))duckT=C.currentTime+1.6;H[n](...a)};
  // called every frame with what is on screen
  S.update=q=>{
    if(!on||C.state!=='running')return;const want={},add=(m,k=1)=>{for(const n in m)want[n]=Math.max(want[n]??0,m[n]*k)};let key='';
    if(q.worm){add({worm:1,sand:1,wind:.4});key='worm'}
    else if(q.reel){const[r,i,t]=q.reel,s=REEL[r]?.[i];if(s){add(s[0],q.near??1);key=r+i;const id=(q.full?'d':'p')+key;if(where!==id)fired[id]=t<1.5?0:t;const from=fired[id];if(t<from)fired[id]=t;else{if(t-from<1.2)for(const[at,n]of s[1])if(at>from&&at<=t)S.hit(n);fired[id]=t}key=id}}
    else if(q.dive){add(DIVE[q.dive],q.up?1-q.up*.75:1);key=q.dive}
    else if(q.intro){add({wind:.45,fire:.35,sand:.2,hall:.3});key='intro'}
    else if(q.cover){add({wind:.7,sand:.6});key='cover'}
    else if(q.end){add({wind:.4,sand:.25,fire:.15});key='end'}
    else if(q.chapter){add(CHAPTER[q.chapter]);key=q.chapter}
    else if(q.panels){key=q.panels.join();q.panels.forEach(n=>{add(PANEL[n]);if(key!==where&&ENTER[n]&&performance.now()-(last[n]??-1e5)>12e3){last[n]=performance.now();S.hit(ENTER[n])}})}
    if(q.burn){add({fire:.8});if(!S.burning)S.hit('burn')}S.burning=!!q.burn;
    if(q.heat>.05)add({worm:Math.min(1,q.heat/2.6)*.9,sand:Math.min(1,q.heat/3)*.5});
    where=key;const now=C.currentTime;M.update(q,Math.min(1,Math.max(.001,now-tick)));tick=now; // first, so the opening track knows whether a scene is about to play its own
    const still=performance.now()-moved>MUSIC.idle*1e3,quiet=!M.mute&&!M.live&&!M.wait&&still&&!q.intro&&!q.end&&!q.dive&&!q.full&&!q.worm&&!TR.opening?.done&&!TR.opening?.bad;S.quiet=quiet;
    const f=M.own?0:.9;if(f!==fxv){fxv=f;fx.gain.cancelScheduledValues(now);fx.gain.setTargetAtTime(f,now,f?.6:.3)}
    for(const n in B){const b=B[n],v=(want[n]??0)*(quiet?0:q.intro||q.end?MUSIC.beds:1);if(b.g&&Math.abs(v-b.v)>.004){b.v=v;b.g.gain.cancelScheduledValues(now);b.g.gain.setTargetAtTime(v*b.level,now,quiet?1.3:v>.001?.45:.7)}}
    if(want.heart&&!quiet&&!M.own&&now>B.heart.next){B.heart.next=now+1.15;H.beat(want.heart)}
    tracks(M.mute&&M.between?null:q.end?'ending':(q.intro||quiet)?'opening':null);mus.gain.setTargetAtTime(now<duckT?MUSIC.under:1,now,.3);S.want=want};
  // the whole file is fetched first, so it can start part-way through on any server
  let moved=-1e9;const stir=()=>{moved=performance.now();if(TR.opening)TR.opening.done=false};addEventListener('scroll',stir,{passive:true});S.stir=stir;
  const files={},file=n=>files[n]??=fetch(MUSIC[n].src).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(b));S.warm=()=>file('opening').catch(()=>{}); // nobody downloads music unless they reach for the sound switch
  // each track fades in where it belongs, fades out when you leave, and pauses once it is silent
  function tracks(n){
    if(n)TR[n]??=(()=>{const a=new Audio(),g=node('Gain',{gain:0});a.preload='auto';a.loop=!MUSIC[n].once;a.onended=()=>{TR[n].done=true;a.currentTime=0};
      file(n).then(u=>{a.src=u}).catch(()=>{TR[n].bad=true;console.warn('The music file is missing.')});chain(C.createMediaElementSource(a),g,mus);return{a,g,v:0,quiet:0}})();S.track=n;
    for(const k in TR){const t=TR[k],v=k===n?MUSIC[k].volume:0;if(v!==t.v){if(v&&MUSIC[k].once&&t.a.src)t.a.currentTime=0;t.v=v;t.quiet=performance.now();t.g.gain.cancelScheduledValues(C.currentTime);t.g.gain.setTargetAtTime(v,C.currentTime,v?.9:.7)}
      if(v&&t.a.paused&&!t.bad&&t.a.src)t.a.play().catch(e=>{if(e.name!=='AbortError'){t.bad=true;console.warn('The music file could not be played.')}});if(!v&&!t.a.paused&&performance.now()-t.quiet>6000){t.a.pause();t.a.currentTime=0}}}
  S.tracks=TR;
  S.level=()=>{const d=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(d);let s=0,p=0;for(const v of d){s+=v*v;p=Math.max(p,Math.abs(v))}return{rms:+Math.sqrt(s/d.length).toFixed(4),peak:+p.toFixed(3)}};
  S.toggle=async()=>{
    if(!C)try{build()}catch(e){console.error(e);return false}
    on=!on;if(on){if(C.state!=='running')await C.resume()}
    out.gain.setTargetAtTime(on?.9:0,C.currentTime,.18);if(!on)setTimeout(()=>{if(!on){for(const k in TR)TR[k].a.pause();M.stop();C.suspend()}},900);return on};
  document.addEventListener('visibilitychange',()=>{if(!C||!on)return;if(document.hidden){for(const k in TR)TR[k].a.pause();M.sleep();C.suspend()}else{C.resume();M.wake()}});
  Object.defineProperties(S,{on:{get:()=>on},state:{get:()=>C?.state}});return S}
