// Checks the heavy scrolling in numbers: it arrives, never overshoots, keeps to the top speed, and gives every song time to come in.
import {move} from '../site/weight.js';
let checks=0;const H=800,bad=[],is=(what,ok,got)=>{checks++;if(!ok)bad.push(`${what}: ${got}`)},run=(goal,cap,fps,held)=>{const s={pos:0,goal,v:0};let t=0,top=0,most=0;while(t<60){t+=1/fps;const done=move(s,1/fps,H,cap,held);top=Math.max(top,s.v/H);most=Math.max(most,s.pos);if(done)break}return{t,top,most,pos:s.pos}};
for(const fps of [30,60,144]){
  const one=run(100,1.2,fps);is(`one notch of the wheel arrives (${fps})`,Math.abs(one.pos-100)<.6&&one.t<2.2,JSON.stringify(one));is('without going past',one.most<=100.01,one.most);
  const far=run(2400,1.2,fps);is(`top speed (${fps})`,far.top<=1.2001,far.top);is('three screens take a while',far.t>2.5&&far.t<5,far.t)}
const fresh=run(2.1*H,.5,60);is('the shortest song scene lasts, scrolling as fast as possible',fresh.t>3,fresh.t);
const drag=run(200,2,60,true);is('a finger is followed closely',drag.t>59||drag.pos>198,JSON.stringify(drag));
console.log({checks,bad});if(bad.length)process.exit(1);
