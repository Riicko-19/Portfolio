// Everything the graphics card has to get ready, without making the page wait for it.
// Asking "is this effect built yet?" the plain way stops the whole page until it is, which froze a first visit for eleven seconds.
// Here the browser builds in the background, one effect after another in the order the page needs them, and only a finished one is used.
import {VS} from './shaders.js';
export function gpu(gl){
  const X=gl.getExtension('KHR_parallel_shader_compile'),line=[];let busy=null;
  /** units: which picture slot each picture name uses. wait: do not build it until something asks for it. */
  function prog(fs,units={},wait=false){
    let at=0,parts;const P={p:null,u:{},bad:false}; // at: 0 not begun, 1 being built, 2 ready, 3 failed
    P.begin=()=>{if(at)return;at=1;P.p=gl.createProgram();parts=[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,fs]].map(([t,s])=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);gl.attachShader(P.p,x);return x});gl.linkProgram(P.p)};
    const finish=()=>{
      if(!gl.getProgramParameter(P.p,gl.LINK_STATUS)){at=3;P.bad=true;console.error(parts.map(x=>gl.getShaderInfoLog(x)).join(' ')||gl.getProgramInfoLog(P.p));return}
      for(let i=0;i<gl.getProgramParameter(P.p,gl.ACTIVE_UNIFORMS);i++){const a=gl.getActiveUniform(P.p,i);P.u[a.name]=[gl.getUniformLocation(P.p,a.name),a.type]}
      gl.useProgram(P.p);for(const k in units)P.u[k]&&gl.uniform1i(P.u[k][0],units[k]);parts.forEach(x=>gl.deleteShader(x));at=2};
    /** true once it can be drawn with. Asking also moves it to the front of the line. */
    P.ok=()=>{if(at===2)return true;if(at===3)return false;if(!at){P.begin();if(X)return false}if(X&&!gl.getProgramParameter(P.p,X.COMPLETION_STATUS_KHR))return false;finish();return at===2};
    P.over=()=>at>1;if(!wait)line.push(P);return P}
  const next=()=>{if(!busy||busy.over()||busy.ok()||busy.bad){while(line[0]?.over())line.shift();busy=line.shift()??null;busy?.begin()}if(busy)setTimeout(next,X?50:500)};setTimeout(next,0);

  // Pictures are unpacked in the background too, already upside down as the graphics card wants them, if this browser can do that.
  const flips=(async()=>{try{const c=document.createElement('canvas');c.width=1;c.height=2;const x=c.getContext('2d');x.fillRect(0,0,1,2);x.fillStyle='#fff';x.fillRect(0,0,1,1);const b=await createImageBitmap(await new Promise(r=>c.toBlob(r)),{imageOrientation:'flipY',premultiplyAlpha:'none'});x.drawImage(b,0,0);const d=x.getImageData(0,0,1,2).data;return d[0]<60&&d[4]>200}catch{return false}})();
  let queue=Promise.resolve();const turn=()=>queue=queue.then(()=>new Promise(r=>{let t;const go=()=>{clearTimeout(t);r()};t=setTimeout(go,120);requestAnimationFrame(go)})); // one picture a frame
  function tex(src,{sprite=false,flat=false}={}){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,!flat);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,sprite);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);if(sprite)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,sprite?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);return t}
  /** fetch img/name.webp and hand it to the graphics card. sprite: a cut-out with see-through edges */
  async function load(name,sprite=false){const url=`img/${name}.webp`;
    if(!sprite&&await flips){const r=await fetch(url,{priority:'low'});if(!r.ok)throw Error(url+' '+r.status);const b=await createImageBitmap(await r.blob(),{imageOrientation:'flipY',premultiplyAlpha:'none'});await turn();const t=tex(b,{flat:true});b.close();return t}
    const i=new Image();i.src=url;await i.decode();await turn();return tex(i,{sprite})}
  return{prog,tex,load,turn}}
