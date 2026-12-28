// On a phone the site takes the whole screen, so the browser's own bars never sit on the picture or the words.
// Browsers allow that only after a touch, so the first tap or swipe does it. Someone who leaves full screen by hand is not pushed back in.
export function full(){
  const d=document,root=d.documentElement,ask=root.requestFullscreen??root.webkitRequestFullscreen,F={can:!!ask&&!!(d.fullscreenEnabled??d.webkitFullscreenEnabled)&&matchMedia('(hover:none) and (pointer:coarse)').matches,on:()=>!!(d.fullscreenElement??d.webkitFullscreenElement)};
  if(!F.can)return F;
  let left=false,was=false,misses=0,busy=false;root.classList.add('asks'); // the opening shows its small line, and that first tap does not turn its page
  const go=async e=>{if(e.pointerType==='mouse')return;
    if(left||busy||F.on()||misses>4||e.target.closest?.('a[href]:not([href^="#"])'))return; // a link is about to leave the page anyway
    busy=true;try{await ask.call(root,{navigationUI:'hide'})}catch{misses++}busy=false;root.classList.remove('asks')};
  addEventListener('pointerup',go,true);
  const turned=()=>{if(was&&!F.on()&&d.visibilityState==='visible')left=true;was=F.on()};d.addEventListener('fullscreenchange',turned);d.addEventListener('webkitfullscreenchange',turned);
  return F}
/** Keeps the reader at the same moment of the story when the screen changes size (full screen, or the phone turned). parts: the page's sections; moved(px): the page was shifted by this much */
export function place(parts,moved){
  let at=null,long=0,again=false,seen=-1;
  const back=()=>{const H=innerHeight,r=at.el.getBoundingClientRect(),y=scrollY+r.top+(at.tall?at.f*(r.height-H):at.f*r.height-H/2),was=scrollY;if(Math.abs(y-was)<1.5)return;scrollTo({top:y,behavior:'instant'});moved(scrollY-was)};
  addEventListener('resize',()=>{if(!at||scrollY<2||document.documentElement.scrollHeight===long)return;back();again=true}); // bars sliding away do not change the page's length: nothing to do then
  return()=>{if(again){back();again=false;seen=-1}if(scrollY===seen)return;seen=scrollY;long=document.documentElement.scrollHeight;const H=innerHeight;at=null;
    for(const el of parts){const r=el.getBoundingClientRect();if(r.top<=H/2&&r.bottom>H/2){const tall=r.height>H*1.3;at={el,tall,f:tall?-r.top/(r.height-H):(H/2-r.top)/r.height};return}}}}
