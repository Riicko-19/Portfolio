// the tower game: scores must match what the ending says, and nobody may leave the arena floor
globalThis.document={querySelector:()=>null};
const {ROUNDS,KINDS}=await import('../site/tower.js');let bad=0,first=0,three=0;
for(const r of ROUNDS){if(r.tower[0][0]===r.is)first++;if(r.tower.some(a=>a[0]===r.is))three++;if(!KINDS[r.is]||r.tower.reduce((s,a)=>s+a[1],0)>100)bad++;for(let t=0;t<=9;t+=.05)for(const p of r.people(t))if(![p.x,p.y].every(Number.isFinite)||Math.abs(p.x)>1.15||Math.abs(p.y)>.8)bad++}
console.log({rounds:ROUNDS.length,towerRight:first,inTopThree:three,bad});
