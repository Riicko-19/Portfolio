// Checks the soundtrack against Abijith's cue sheet, leaving out the opening and the last page, which keep their own music (see sound.js): the right part of each song, the right loudness, the right order.
import {CUES,SCORE,choose,loud,swell} from '../site/music.js';
const m=s=>{const[a,b]=s.split(':');return a*60+ +b},bad=[],is=(what,got,want)=>{if(JSON.stringify(got)!==JSON.stringify(want))bad.push(`${what}: ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`)};
// track, start, end, loudness (from the plan; night and bene had none, so theirs follow its intensity table; arrival and emperor start later than the plan, at his request, because both open almost silent)
const SHEET=[['caladan','00:42','01:12',40],['herald','00:25','00:55',18],
  ['ripples','00:35','01:00',35],['bene','00:15','00:45',20],['night','00:05','00:23',20],['messiah','03:35','04:05',50],
  ['arrival','00:21','00:51',18],['arena','01:25','01:50',40],['emperor','00:38','01:08',18],['shai','03:30','04:00',50],
  ['chani','00:20','00:40',25],['ride','00:35','01:35',35],['quiet','01:45','02:30',30]];
is('number of tracks',Object.keys(CUES).length,SHEET.length);
for(const[n,a,b,vol]of SHEET){const c=CUES[n];is(n,[c?.at,c?.end,c?.vol],[m(a),m(b),vol])}
// scrolling from top to bottom: which track each stretch of the page asks for, given what was playing before it
let cur='none';const order=[];
for(const s of SCORE)for(const i of s[0]==='gaib'?[0,1,2,8]:[0]){const w=choose({in:'',score:s,reel:s[0]==='gaib'?['gaib',i,1]:null},cur,false);if(w&&w.n!==cur){cur=w.n;order.push(cur)}}
is('order',order,['caladan','herald','ripples','bene','night','messiah','arrival','arena','emperor','shai','chani','quiet','none']);
const at=n=>SCORE.find(s=>s[1].includes(n));
is('a title screen starts the next track once the film track is over',choose({in:'',score:at('veil')},'ripples',true),{n:'bene'});
is('scrolling back a little inside the film keeps the revelation',choose({in:'',score:at('gaib'),reel:['gaib',1,2]},'messiah',false),{n:'messiah',full:false});
is('silence before the stranger',choose({in:'cinema',reel:['gaib',1,4.5]},'night',false).n,'hush');
is('the ride starts with the hooks',choose({in:'',taking:true,score:at('maw')},'chani',false),{n:'ride',now:true});
is('the sunset starts as the camera turns',choose({in:'ride',up:.1},'ride',false).n,'quiet');
is('the interpreter is quieter',loud('bene',{in:'stone'},5),15);
is('spice lifts the ride',[loud('ride',{got:0},5),loud('ride',{got:1},5)],[35,40]);
is('nothing new over the opening',choose({in:'',intro:true,score:at('cover')},'caladan',false),{n:'none'});
is('wormsign',[0,.2,.4,.65,.95].map(k=>Math.round(swell(k))),[15,22,34,50,40]); // raised at the start, where nobody could hear it;
is('nothing is louder than half',Object.values(CUES).every(c=>c.vol<=50),true);
console.log({tracks:SHEET.length,bad});if(bad.length)process.exit(1);
