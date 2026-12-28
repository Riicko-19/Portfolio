// AbiLang in the browser: the same rules as the Python original (github.com/Riicko-19/abiLang), so the stone can answer.
// Whole numbers are BigInt and decimals are Number, because Python keeps the two apart.
export class Fah extends Error{constructor(m){super(m.startsWith('FAH:')?m:'FAH: '+m)}}
const KEY=new Set('COOK FLEX BET HOLDUP NAH FRFR LOCKIN GG CHEF SERVE DONE CHAT W L'.split(' '));
const letter=c=>/[\p{L}\p{Nd}]/u.test(c),q=s=>s.includes("'")?`"${s}"`:`'${s}'`;

function lex(src){
  const T=[],ch=[...src];let i=0,line=1;
  for(;;){
    while(i<ch.length&&/\s/.test(ch[i])){if(ch[i]==='\n')line++;i++}
    if(i>=ch.length){T.push({t:'EOF',line});return T}
    const c=ch[i],at=line;let w='';
    if(/[\p{L}_]/u.test(c)){while(i<ch.length&&(letter(ch[i])||ch[i]==='_'))w+=ch[i++];
      if(w==='SUS'){while(i<ch.length&&ch[i]!=='\n'&&ch[i]!=='\r')i++;continue}
      T.push(KEY.has(w)?{t:w,line:at}:{t:'IDENTIFIER',v:w,line:at});continue}
    if(/[0-9]/.test(c)){while(i<ch.length&&/[0-9]/.test(ch[i]))w+=ch[i++];T.push({t:'NUMBER',v:BigInt(w),line:at});continue}
    if(c==='"'){i++;while(i<ch.length&&ch[i]!=='"'){if(ch[i]==='\n')line++;w+=ch[i++]}if(i>=ch.length)throw new Fah(`Unterminated string literal on line ${line}.`);i++;T.push({t:'STRING',v:w,line:at});continue}
    if('=!><'.includes(c)){i++;if(ch[i]==='='){i++;T.push({t:c+'=',line:at})}else if(c==='!')throw new Fah(`Illegal character '!' on line ${at}.`);else T.push({t:c,line:at});continue}
    if('+-*/(),'.includes(c)){i++;T.push({t:c,line:at});continue}
    throw new Fah(`Illegal character ${q(c)} on line ${at}.`)}}

function parse(T){
  let p=0;const cur=()=>T[p],eat=t=>{const k=cur();if(k.t!==t)throw new Fah(`Expected '${t}' but got '${k.t}' on line ${k.line}.`);p++;return k};
  const until=(...stop)=>{const b=[];while(!stop.includes(cur().t)){if(cur().t==='EOF')throw new Fah('Unexpected end of file — did you forget a closing keyword?');b.push(stmt())}return b};
  const args=read=>{const a=[];eat('(');if(cur().t!==')'){a.push(read());while(cur().t===','){p++;a.push(read())}}eat(')');return a};
  function stmt(){const k=cur();
    switch(k.t){
      case'COOK':{p++;const n=eat('IDENTIFIER').v;eat('=');return{k:'cook',n,e:expr()}}
      case'FLEX':p++;return{k:'flex',e:expr()};
      case'BET':{p++;const br=[[expr(),until('HOLDUP','NAH','FRFR')]];while(cur().t==='HOLDUP'){p++;br.push([expr(),until('HOLDUP','NAH','FRFR')])}let no=[];if(cur().t==='NAH'){p++;no=until('FRFR')}eat('FRFR');return{k:'bet',br,no}}
      case'LOCKIN':{p++;const e=expr(),b=until('GG');p++;return{k:'loop',e,b}}
      case'CHEF':{p++;const n=eat('IDENTIFIER').v,a=args(()=>eat('IDENTIFIER').v),b=until('DONE');p++;return{k:'chef',n,a,b}}
      case'SERVE':p++;return{k:'serve',e:expr()};
      case'IDENTIFIER':p++;if(cur().t==='(')return{k:'call',n:k.v,a:args(expr)};throw new Fah(`Bare identifier '${k.v}' on line ${cur().line}. Did you mean to call a function?`)}
    throw new Fah(`Unexpected token '${k.t}' on line ${k.line}.`)}
  const chain=(ops,next)=>()=>{let l=next();while(ops.includes(cur().t)){const o=T[p++].t;l={k:'bin',o,l,r:next()}}return l};
  function prime(){const k=cur();
    switch(k.t){case'NUMBER':case'STRING':p++;return{k:'lit',v:k.v};case'W':p++;return{k:'lit',v:true};case'L':p++;return{k:'lit',v:false};
      case'CHAT':{p++;eat('(');const e=cur().t!==')'?expr():null;eat(')');return{k:'chat',e}}
      case'IDENTIFIER':p++;return cur().t==='('?{k:'call',n:k.v,a:args(expr)}:{k:'var',n:k.v}}
    throw new Fah(`Expected an expression but got '${k.t}' on line ${k.line}.`)}
  const mul=chain(['*','/'],prime),add=chain(['+','-'],mul),cmp=chain(['==','!=','>','<','>=','<='],add);function expr(){return cmp()}
  const out=[];while(cur().t!=='EOF')out.push(stmt());return out}

// ---- Python's idea of values
const kind=v=>v===null?'NoneType':{bigint:'int',number:'float',boolean:'bool',string:'str'}[typeof v];
const isNum=v=>v!==null&&typeof v!=='string',int=v=>typeof v==='boolean'?BigInt(v):v,truth=v=>v!==null&&v!==''&&v!==0&&v!==0n&&v!==false;
function show(v){
  if(v===null)return'None';if(typeof v==='boolean')return v?'W':'L';if(typeof v!=='number')return String(v);
  if(!isFinite(v))return v>0?'inf':v<0?'-inf':'nan';if(Object.is(v,-0))return'-0.0';
  const a=Math.abs(v);if(a!==0&&(a>=1e16||a<1e-4))return v.toExponential().replace(/e([+-])(\d)$/,'e$10$2');const s=String(v);return s.includes('.')?s:s+'.0'}
const str=v=>typeof v==='boolean'?(v?'True':'False'):show(v);
function binary(l,o,r){
  const bad=m=>{throw new Fah(`Type error with operator '${o}': ${m}`)},n=isNum(l)&&isNum(r);
  if(o==='=='||o==='!='){const same=n?int(l)==int(r):l===r;return same===(o==='==')}
  if('<>'.includes(o[0])){if(!n&&!(typeof l==='string'&&typeof r==='string'))bad(`'${o}' not supported between instances of '${kind(l)}' and '${kind(r)}'`);
    if(n){l=int(l);r=int(r)}else{l=[...l].map(c=>c.codePointAt(0).toString(16).padStart(6,'0')).join('');r=[...r].map(c=>c.codePointAt(0).toString(16).padStart(6,'0')).join('')}
    return o==='<'?l<r:o==='>'?l>r:o==='<='?l<=r:l>=r}
  if(o==='/'&&isNum(r)&&r!==null&&!truth(r))throw new Fah('Division by zero.');
  if(n){l=int(l);r=int(r);if(o==='/')return Number(l)/Number(r);if(typeof l!==typeof r){l=Number(l);r=Number(r)}return o==='+'?l+r:o==='-'?l-r:l*r}
  if(o==='+'&&typeof l==='string'){if(typeof r==='string')return l+r;bad(`can only concatenate str (not "${kind(r)}") to str`)}
  if(o==='*'){const s=typeof l==='string'?l:typeof r==='string'?r:null,c=s===null?null:s===l&&typeof l==='string'?r:l;
    if(s!==null){if(typeof c==='bigint'||typeof c==='boolean'){const k=int(c);if(k>5000n)throw new Fah('That is more than this stone can hold.');return s.repeat(Math.max(0,Number(k)))}bad(`can't multiply sequence by non-int of type '${kind(c)}'`)}}
  bad(`unsupported operand type(s) for ${o}: '${kind(l)}' and '${kind(r)}'`)}

class Serve{constructor(v){this.v=v}}
/** One conversation. Variables and functions stay between calls, like the original's interactive mode.
 *  run(source) is a generator: it yields {flex:text} for output and {chat:prompt} when it wants an answer. */
export class AbiLang{
  scopes=[{__proto__:null}];fns={__proto__:null};
  *run(src,limit=60000){this.left=limit;this.scopes.length=1;const ast=parse(lex(src));
    try{yield*this.all(ast)}catch(e){if(e instanceof Serve)return;if(e instanceof RangeError)throw new Fah('Too deep. The stone lost count.');throw e}}
  *all(b){for(const s of b)yield*this.exec(s)}
  tick(){if(--this.left<0)throw new Fah('That would never end. The stone stopped listening.')}
  *exec(s){this.tick();
    switch(s.k){
      case'cook':this.scopes.at(-1)[s.n]=yield*this.ev(s.e);return;
      case'flex':yield{flex:show(yield*this.ev(s.e))};return;
      case'chef':this.fns[s.n]=s;return;
      case'serve':throw new Serve(yield*this.ev(s.e));
      case'bet':for(const[c,b]of s.br)if(truth(yield*this.ev(c))){yield*this.all(b);return}yield*this.all(s.no);return;
      case'loop':while(truth(yield*this.ev(s.e))){this.tick();yield*this.all(s.b)}return;
      case'call':yield*this.call(s)}}
  *ev(e){
    switch(e.k){
      case'lit':return e.v;
      case'var':for(let i=this.scopes.length;i--;)if(e.n in this.scopes[i])return this.scopes[i][e.n];throw new Fah(`Undefined variable '${e.n}'.`);
      case'bin':{const l=yield*this.ev(e.l),r=yield*this.ev(e.r);return binary(l,e.o,r)}
      case'call':return yield*this.call(e);
      case'chat':{const p=e.e?str(yield*this.ev(e.e)):'';return String(yield{chat:p})}}}
  *call(c){const f=this.fns[c.n];if(!f)throw new Fah(`Undefined function '${c.n}'.`);
    if(c.a.length!==f.a.length)throw new Fah(`Function '${c.n}' expects ${f.a.length} argument(s), got ${c.a.length}.`);
    if(this.scopes.length>180)throw new Fah('Too deep. The stone lost count.');
    const v=[];for(const a of c.a)v.push(yield*this.ev(a));const s={__proto__:null};f.a.forEach((n,i)=>s[n]=v[i]);this.scopes.push(s);
    try{yield*this.all(f.b)}catch(e){if(e instanceof Serve)return e.v;throw e}finally{this.scopes.pop()}return null}}
