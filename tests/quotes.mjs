// every invented notice must behave: one changed line, two real quotes, one false one
globalThis.document={querySelector:()=>null};
import {readFileSync} from 'fs';import {verify} from '../site/archive.js';
const N=eval(readFileSync(new URL('../site/archive.js',import.meta.url),'utf8').match(/const NOTICES=(\[[\s\S]*?\]);\nexport/)[1]);
for(const d of N)console.log(d.name,'| changed line differs:',d.old!==d.lines[d.at],'| claims:',d.claims.map(c=>verify(c,d.lines.join('\n'))).join(' '));
console.log('short quote refused:',!verify('must be kept',N[0].lines.join(' ')),'| spacing and capitals ignored:',verify('EVERY  record must\nbe kept for eight years.',N[0].lines.join(' ')));
