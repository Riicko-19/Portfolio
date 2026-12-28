// the camera demo: every answer must be one of the 14 classes, ranked, and match the recorded result it names; every clip must exist
import {existsSync,readFileSync} from 'node:fs';
globalThis.document={querySelector:()=>null};
const {CLIPS,KINDS}=await import('../site/tower.js'),REC=JSON.parse(readFileSync(new URL('./shar-recorded.json',import.meta.url)));let bad=[];
if(KINDS.length!==14||new Set(KINDS).size!==14)bad.push('classes');
for(const c of CLIPS){const r=REC[c.from],p=c.top.map(t=>t[1]);if(!r){bad.push('no record '+c.from);continue}
  if(c.top.some(t=>!KINDS.includes(t[0]))||p.some((v,i)=>i&&v>p[i-1])||p.reduce((a,b)=>a+b)>100)bad.push('order '+c.src);
  r.top3.forEach((t,i)=>{const l=t.label==='Normal_Videos_event'?'Nothing unusual':t.label;if(c.top[i][0]!==l||Math.abs(c.top[i][1]-t.prob*100)>.06)bad.push(`${c.from} ${i}`)});if(Math.abs(r.duration_s-c.secs)>.06)bad.push('length '+c.from);
  for(const e of['mp4','jpg'])if(!existsSync(new URL(`../site/video/${c.src}.${e}`,import.meta.url)))bad.push(`missing ${c.src}.${e}`)}
console.log({clips:CLIPS.length,bad});process.exitCode=bad.length?1:0;
