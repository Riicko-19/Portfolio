export const VS=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
export const NOISE=`
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
float dots(vec2 px,float cell,float v){px=mat2(.707,-.707,.707,.707)*px/cell;return smoothstep(.12,-.12,length(fract(px)-.5)-sqrt(clamp(v,0.,1.))*.72);}`;
// One corridor, drawn two ways: uInk 1 is the comic, 0 is the film.
export const SCENE=`#version 300 es
precision highp float;
uniform vec2 uR,uPtr;uniform float uT,uInk,uDrop,uShield,uBreach,uF;uniform vec3 uRo,uTa;uniform vec3 uHit[4];
out vec4 o;${NOISE}
const float DZ=12.;
float smin(float a,float b,float k){float q=max(k-abs(a-b),0.)/k;return min(a,b)-q*q*k*.25;}
float cap(vec3 p,vec3 a,vec3 b,float r,float s){vec3 d=b-a;float q=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*q)-mix(r,s,q);}
float keeper(vec3 p){
  float bd=length(p-vec3(0,1,0))-1.3;if(bd>.4)return bd;
  float d=cap(p,vec3(.13,.95,0),vec3(.32,.06,-.12),.12,.075);
  d=min(d,cap(p,vec3(-.13,.95,0),vec3(-.34,.06,.16),.12,.075));
  d=smin(d,cap(p*vec3(1,1,1.2),vec3(0,.98,0),vec3(0,1.36,0),.155,.2),.08);
  d=smin(d,cap(p,vec3(0,1.02,.03),vec3(.02,.6,.1),.17,.25),.08);
  d=smin(d,cap(p,vec3(-.21,1.45,0),vec3(.21,1.45,0),.09,.09),.08);
  d=smin(d,cap(p,vec3(0,1.5,0),vec3(0,1.6,0),.06,.055),.04);
  d=smin(d,length((p-vec3(0,1.73,-.01))*vec3(1.12,.92,1))-.115,.03);
  d=smin(d,min(cap(p,vec3(.27,1.44,0),vec3(.52,1.22,-.08),.08,.06),cap(p,vec3(.52,1.22,-.08),vec3(.46,1.5,-.28),.06,.05)),.03);
  d=smin(d,min(cap(p,vec3(-.27,1.44,0),vec3(-.5,1.17,0),.08,.06),cap(p,vec3(-.5,1.17,0),vec3(-.36,1.0,-.22),.06,.05)),.03);
  return min(d,cap(p,vec3(.46,1.5,-.28),vec3(-.3,1.98,-.36),.016,.007));}
float sard(vec3 p){
  float bd=length(p-vec3(0,.95,0))-1.15;if(bd>.4)return bd;
  vec3 q=vec3(abs(p.x),p.yz);
  float d=cap(q,vec3(.11,.95,0),vec3(.12,.08,.05),.13,.085);
  d=smin(d,cap(p*vec3(1,1,1.15),vec3(0,1.,0),vec3(0,1.38,0),.18,.235),.07);
  d=smin(d,length((q-vec3(.29,1.44,0))*vec3(1,1.25,1))-.135,.04);
  d=smin(d,cap(q,vec3(.33,1.38,0),vec3(.46,.92,-.04),.085,.065),.03);
  d=smin(d,length((p-vec3(0,1.76,0))*vec3(1.05,.88,1))-.145,.03);
  return min(d,cap(p,vec3(.46,.9,-.04),vec3(.62,.12,-.1),.018,.007));}
vec3 sp(int i){vec2 b=i==0?vec2(-1.6,4.4):i==1?vec2(1.9,5.4):i==2?vec2(-2.15,6.9):i==3?vec2(2.2,3.5):vec2(.35,5.9);
  float k=clamp(uDrop*1.7-float(i)*.16,0.,1.);k=1.-(1.-k)*(1.-k);float top=8.+float(i)*.9,end=i==4?3.9:0.;
  return vec3(b.x,mix(top,end,k),b.y);}
vec2 map(vec3 p){
  float w=min(min(3.4-abs(p.x),p.y),13.-p.y);
  vec3 q=vec3(abs(p.x)-3.4,p.y-6.5,mod(p.z,3.)-1.5);vec3 b=abs(q)-vec3(.5,7.,.32);
  w=min(w,length(max(b,0.))+min(max(b.x,max(b.y,b.z)),0.));
  vec3 c=vec3(p.x,mod(p.y,3.4)-1.7,q.z);w=min(w,max(max(abs(c.y)-.08,abs(q.x)-.62),abs(c.z)-.42));
  vec2 dr=vec2(abs(p.x)-1.05,p.y-3.7);float hole=max(dr.x,dr.y);
  w=min(w,max(DZ-p.z,-hole)*1.);
  vec2 r=vec2(w,0.);
  float d=keeper(p-vec3(0,0,7.5));if(d<r.x)r=vec2(d,1.);
  if(uDrop>.001)for(int i=0;i<5;i++){d=sard(p-sp(i));if(d<r.x)r=vec2(d,2.);}
  return r;}
vec3 nor(vec3 p){vec2 e=vec2(.002,-.002);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
void main(){
  vec2 uv=(2.*gl_FragCoord.xy-uR)/uR.y;
  float rip=0.;vec2 bend=vec2(0);
  for(int i=0;i<4;i++){float a=uT-uHit[i].z;if(a>0.&&a<2.){vec2 v=uv-uHit[i].xy;float d=length(v);float w=sin(46.*(d-a*.75))*exp(-d*3.2)*exp(-a*2.6)*smoothstep(a*.95+.05,a*.75,d);rip+=w;bend+=v/max(d,.01)*w*.02;}}
  vec3 f=normalize(uTa-uRo),r=normalize(cross(vec3(0,1,0),f)),u=cross(f,r);
  vec3 ec=vec3(0,1.03,7.45),er=vec3(.98,1.27,.98);
  vec2 su=uv;vec3 rd=normalize(f*uF+r*su.x+u*su.y);
  vec3 a=(uRo-ec)/er,b=rd/er;float A=dot(b,b),B=dot(a,b),D=B*B-A*(dot(a,a)-1.);
  bool sh=D>0.&&uShield>0.;float ts=sh?(-B-sqrt(D))/A:0.;vec3 sn=sh?normalize((uRo+rd*ts-ec)/(er*er)):vec3(0,0,1);
  if(sh){su+=bend;rd=normalize(f*uF+r*su.x+u*su.y);}
  float t=.05;vec2 m=vec2(0);bool door=false;
  for(int i=0;i<90;i++){vec3 p=uRo+rd*t;if(p.z>DZ+.25){door=true;break;}m=map(p);if(m.x<.0015*t)break;t+=m.x*.93;if(t>30.)break;}
  vec3 lp=vec3(0,2.,DZ-.1),cold=vec3(.70,.93,1.),c=vec3(0),p=uRo+rd*t,N=vec3(0,1,0);
  if(door)c=cold*(2.2+.6*n(vec2(p.x*2.,p.y*.7-uT*.2)));
  else{N=nor(p);vec3 L=lp-p;float d2=dot(L,L);L/=sqrt(d2);
    float s=1.,q=.06;float mx=sqrt(d2)-.4;for(int i=0;i<22;i++){float e=map(p+N*.01+L*q).x;s=min(s,14.*e/q);q+=clamp(e,.05,.6);if(s<.01||q>mx)break;}s=clamp(s,0.,1.);
    float al=m.y<.5?.30*(.55+.75*fbm(p.xz*1.7+p.y*1.3)):m.y<1.5?.16:.62;
    float df=max(dot(N,L),0.)*s,rf=pow(max(dot(reflect(rd,N),L),0.),m.y<.5?18.:26.)*s;
    c=cold*(al*df*26./(d2+5.)+rf*(m.y<.5?.5:.8)*(p.y<.02?1.5:1.));
    c+=vec3(.05,.075,.085)*al*(.5+.5*N.y)+cold*.02*al*exp(-p.y*.1);
    if(m.y>.5)c+=cold*pow(1.-abs(dot(N,rd)),3.)*.22*smoothstep(0.,.4,L.z);
    if(uShield>0.)c+=vec3(.25,.55,1.)*al*uShield*.5/(1.+dot(p-ec,p-ec));}
  vec3 q=uRo-lp;float bb=dot(rd,q),s=1./sqrt(max(dot(q,q)-bb*bb,.0)+.12);
  float sc=s*(atan((t+bb)*s)-atan(bb*s));
  float mist=.65+.7*fbm(uv*1.6+vec2(uT*.05,-uT*.03));
  c+=cold*sc*.085*mist;
  if(sh){float fr=pow(1.-abs(dot(sn,rd)),2.2);float web=.5+.5*sin(sn.y*26.+uT*3.+4.*fbm(sn.xy*5.+uT*.4));
    vec3 sc2=mix(vec3(.22,.58,1.),vec3(1.,.16,.08),uBreach);
    c+=sc2*uShield*(fr*.75+fr*web*.25+.025*web+max(rip,0.)*1.5);c-=c*max(-rip,0.)*.6;}
  // film
  vec3 fc=max(c-.035,0.)*vec3(.74,.93,1.);vec3 film=1.-exp(-fc*.95);film=pow(film,vec3(.52));film=mix(film,film*film*(3.-2.*film),.9);film=mix(film,film*vec3(.80,.98,1.02),.8);
  film*=1.-.6*smoothstep(.5,2.1,length(uv*vec2(.75,1.)));film+=(h(gl_FragCoord.xy+fract(uT)*91.)-.5)*.035;
  // ink
  float g=dot(pow(1.-exp(-c*1.5),vec3(.4545)),vec3(.3,.5,.2))+(fbm(gl_FragCoord.xy*.035)-.5)*.10;
  float cell=clamp(uR.y/95.,4.5,8.);
  vec3 K=vec3(.043,.05,.055),T=vec3(.36,.52,.54),P=vec3(.906,.875,.80);
  vec3 ink=mix(K,T,dots(gl_FragCoord.xy,cell,(g-.27)*1.7));
  ink=mix(ink,P,dots(gl_FragCoord.xy+cell*.5,cell,(g-.56)*3.2));ink=mix(ink,P,smoothstep(.74,.77,g));
  float ed=!door&&m.y>.5?smoothstep(.34,.22,abs(dot(N,rd))):0.;ink=mix(ink,m.y>1.5?P:P*.95,ed*step(g,.62));
  if(sh){float fr=1.-abs(dot(sn,rd));ink=mix(ink,vec3(.55,.80,.92),smoothstep(.70,.74,fr+.05*sin(sn.y*60.))*uShield);}
  float k=smoothstep(-.08,.08,uInk*1.9-.35-(1.-length(uv)*.45)*.55-(fbm(uv*5.)-.5)*.7);
  k=uInk>.995?1.:uInk<.005?0.:k;
  float burn=k*(1.-k)*4.;o=vec4(mix(film,ink,k)+vec3(1.,.45,.12)*burn*.8,1);}`;
// The Blender render of the shield shot. Ink and film both come from the same picture; everything that moves is added here.
export const PLATE=`#version 300 es
precision highp float;
uniform vec2 uR,uPan,uDep;uniform vec3 uMove,uRo,uTa,uTone,uDust,uLamp;uniform float uT,uInk,uBreach,uF,uAsp,uShield,uFrame,uLift,uZoom;uniform vec3 uHit[4];uniform sampler2D tA,tD;
out vec4 o;${NOISE}
// uDep: nearest and farthest depth in the map. uFrame: which picture of a 6 by 3 sheet to show, or -1 for a single picture.
vec2 tc(vec2 v){v/=1.08;return clamp(vec2(v.x/uAsp,v.y)*.5+.5,.002,.998);}
vec3 img(vec2 v){vec2 t=tc(v);if(uFrame<0.)return texture(tA,t).rgb;float i=floor(uFrame+.5);return texture(tA,vec2((mod(i,6.)+t.x)/6.,(2.-floor(i/6.)+t.y)/3.)).rgb;}
float dep(vec2 v){return uFrame<0.?uDep.x+(uDep.y-uDep.x)*texture(tD,tc(v)).r:9.;}
// where in the still picture does this pixel come from, once the camera has moved a little
vec2 find(vec2 v){vec2 best=v;if(uFrame>=0.)return v;float z=1.6;for(int i=0;i<26;i++){best=(v*(z-uMove.z)+uMove.xy*uF)/z;if(dep(best)<=z*1.04)break;z*=1.09;}
  z=max(dep(best),1.);return (v*(z-uMove.z)+uMove.xy*uF)/z;}
void main(){
  vec2 uv=(2.*gl_FragCoord.xy-uR)/uR.y,v=(uv-uPan)/uZoom;float rip=0.;vec2 bend=vec2(0);
  for(int i=0;i<4;i++){float a=uT-uHit[i].z;if(a>0.&&a<2.){vec2 w=uv-uHit[i].xy;float d=length(w);float k=sin(46.*(d-a*.75))*exp(-d*3.2)*exp(-a*2.6)*smoothstep(a*.95+.05,a*.75,d);rip+=k;bend+=w/max(d,.01)*k*.022;}}
  vec3 f=normalize(uTa-uRo),r=normalize(cross(vec3(0,1,0),f)),u=cross(f,r);
  vec3 ro=uRo+r*uMove.x+u*uMove.y+f*uMove.z,ec=vec3(0,1.03,7.45),er=vec3(.98,1.27,.98),rd=normalize(f*uF+r*v.x+u*v.y);
  vec3 a=(ro-ec)/er,b=rd/er;float A=dot(b,b),B=dot(a,b),D=B*B-A*(dot(a,a)-1.);bool sh=D>0.&&uShield>0.;
  vec3 sn=sh?normalize((ro+rd*((-B-sqrt(D))/A)-ec)/(er*er)):vec3(0,0,1);if(sh)v+=bend;
  vec2 q=find(v);vec3 pic=img(q);float z=dep(q),L=dot(pic,vec3(.3,.59,.11));
  vec3 film=pic;
  // blue light of the shield falling on floor and coat
  vec3 blue=mix(vec3(.16,.46,1.),vec3(1.,.17,.07),uBreach);float on=1.-.55*uBreach;
  vec2 fl=(v-vec2(0,-.60))*vec2(1.,2.6);film+=blue*on*.10*exp(-dot(fl,fl)*2.6)*(.3+L)*step(3.,z)*uShield;
  // the light behind him breathes, dust drifts through it
  film*=1.+.035*sin(uT*.9)*exp(-dot(v-vec2(0,.22),v-vec2(0,.22))*2.);
  for(int i=0;i<3;i++){float s=5.+float(i)*4.;vec2 g=(v-uMove.xy*(.5-.12*float(i)))*s+vec2(uT*(.10+.05*float(i)),-uT*(.07+.03*float(i)))+float(i)*17.;vec2 id=floor(g),c=vec2(h(id),h(id+9.))*.6+.2+.12*vec2(sin(uT*.7+id.x),cos(uT*.6+id.y));
    float m=smoothstep(.055,.0,length(fract(g)-c))*step(.62,h(id+3.));film+=uDust*m*(.05+.5*exp(-dot(v,v)*1.6))*(.5+.5*sin(uT*1.3+id.x*4.));}
  if(sh){float fr=pow(1.-abs(dot(sn,rd)),2.6);float web=fbm(sn.xy*3.2+vec2(uT*.10,-uT*.16)+fbm(sn.xy*5.+uT*.12));
    vec3 e=blue*on*(fr*.62+fr*web*.5+.05*smoothstep(.45,.8,web)+max(rip,0.)*1.25);film=1.-(1.-clamp(film,0.,1.))*(1.-clamp(e,0.,1.));film*=1.-.5*max(-rip,0.);}
  if(uLamp.z>0.){vec2 lp=uv-uLamp.xy;float ld=dot(lp,lp);film*=mix(vec3(1),vec3(.30,.33,.38)+vec3(2.5,1.75,1.05)*exp(-ld*5.)+vec3(.55,.32,.15)*exp(-ld*1.1),uLamp.z);film=mix(film,1.-exp(-film*1.2),uLamp.z);}
  film*=1.-.55*smoothstep(.55,2.1,length(uv*vec2(.8,1.)));film+=(h(gl_FragCoord.xy+fract(uT)*91.)-.5)*.045;
  // ink
  float g=L*uLift+(fbm(gl_FragCoord.xy*.035)-.5)*.09,cell=clamp(uR.y/95.,4.5,8.);
  vec3 K=vec3(.043,.05,.055),T=uTone,P=vec3(.906,.875,.80);
  vec3 ink=mix(K,T,dots(gl_FragCoord.xy,cell,(g-.17)*1.9));ink=mix(ink,P,dots(gl_FragCoord.xy+cell*.5,cell,(g-.60)*2.2));ink=mix(ink,P,smoothstep(.93,.96,g));
  float t=1.6/uR.y,near=min(min(dep(q+vec2(t,0)),dep(q-vec2(t,0))),min(dep(q+vec2(0,t)),dep(q-vec2(0,t)))),far=max(max(dep(q+vec2(t,0)),dep(q-vec2(t,0))),max(dep(q+vec2(0,t)),dep(q-vec2(0,t))));
  float ed=smoothstep(.10,.22,(far-near)/near);ink=mix(ink,P*.92,ed*step(g,.40));
  if(sh){float fr=1.-abs(dot(sn,rd));ink=mix(ink,vec3(.55,.80,.92),smoothstep(.70,.74,fr+.05*sin(sn.y*60.))*uShield);}
  float k=smoothstep(-.08,.08,uInk*1.9-.35-(1.-length(uv)*.45)*.55-(fbm(uv*5.)-.5)*.7);k=uInk>.995?1.:uInk<.005?0.:k;
  o=vec4(mix(film,ink,k)+vec3(1.,.45,.12)*k*(1.-k)*3.2,1);}`;

// A supplied picture brought to life: the camera moves inside it, and sand, embers, light and heat are added live.
// tA the picture, tD how near each part is (white is near), tT the name on the cover.
export const FILM=`#version 300 es
precision highp float;
uniform vec2 uR,uPtr,uFocus,uPan,uFire,uClothC,uClothR,uSunAt;uniform vec3 uTone,uDust;uniform float uT,uK,uInk,uAsp,uLift,uZoom,uPush,uSand,uWind,uHor,uEmber,uRay,uShake,uHeat,uBars,uGain,uName,uGone,uDim,uNight,uSun,uSunK,uSplit;
uniform sampler2D tA,tD,tT;out vec4 o;${NOISE}
vec2 H;
vec2 where(vec2 v,out float d){
  vec2 full=vec2(uAsp,1.)*H,view=vec2(uR.x/uR.y,1.)/uZoom,lim=max(full-view*vec2(1.,1.-uBars*max(0.,1.-(uR.x/uR.y)/2.39))-.05,vec2(0)),c=clamp((uFocus*2.-1.)*full,-lim,lim);
  vec2 t=(v/uZoom+c)/full*.5+.5,tc_=c/full*.5+.5,off=uPan+uPtr*vec2(.011,.008),p=t;d=0.;
  for(int i=0;i<5;i++){d=texture(tD,p).r;p=t-off*(d-.35)-(t-tc_)*(d-.35)*uPush;}
  return clamp(p,.001,.999);}
void main(){
  vec2 v=(2.*gl_FragCoord.xy-uR)/uR.y,s=v;H=vec2(max(1.,uR.x/uR.y/uAsp));
  float sh=uShake,ro=sh*(.010*sin(uT*.9)+.004*sin(uT*2.7));v=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*v+sh*vec2(.007*sin(uT*1.7)+.003*sin(uT*7.3),.008*sin(uT*1.3+1.)+.003*sin(uT*8.9));
  float d;vec2 p=where(v,d);
  if(uClothR.x>0.){vec2 e=(p-uClothC)/uClothR;float w=exp(-dot(e,e)*1.6)*smoothstep(.75,-.6,e.x);p+=w*vec2(.0016,.0055)*vec2(sin(p.y*70.+uT*4.),sin(p.x*95.+uT*5.2)+.5*sin(p.x*170.+uT*8.));}
  float ab=exp(-pow((p.y-uHor)*9.,2.));p+=uHeat*ab*step(d,.45)*(vec2(n(vec2(p.x*60.,p.y*120.-uT*2.4)),n(vec2(p.x*60.+9.,p.y*120.-uT*2.4)))-.5)*.0035;
  vec3 pic=texture(tA,p).rgb,film=1.-pow(1.-pic,vec3(uGain));
  // the name, written in the sky behind the figure; the wind takes it apart
  if(uName>0.||uGone>0.){
    vec2 q=gl_FragCoord.xy/uR;float nz=fbm(s*vec2(3.2,5.)+vec2(uT*.05,0)),fine=.6*n(s*300.)+.4*n(s*120.+9.);float a=clamp(uName*1.9-.45-(1.-q.x)*.0-nz*.75+.30-q.x*.35,0.,1.),b=clamp(uGone*2.1-nz*.9-(1.-q.x)*.35,0.,1.);
    float loose=max(1.-a,b);vec2 blow=vec2(-1.,.16)*loose*loose*(.05+.16*nz)*(.5+fine);float tx=texture(tT,q-blow+uPan*vec2(.2,.1)).r;tx*=smoothstep(.02,.25,1.-loose+.30*(fine-.5)*step(.02,loose));
    tx*=smoothstep(.30,.46,pic.g);film=mix(film,film*vec3(.30,.055,.03)+vec3(.02,0.,0.),tx*.95);}
  // light through the dust
  if(uRay>0.){vec2 e=v-vec2(.15,1.35);float a=atan(e.x,-e.y),r=fbm(vec2(a*7.+uT*.03,uT*.05))*fbm(vec2(a*17.-uT*.04,2.));film+=uDust*uRay*smoothstep(.16,.42,r)*.34*smoothstep(-1.1,.9,v.y)*(.45+.55*(1.-d));}
  if(uEmber>0.){vec2 e=(p-uFire)*vec2(uAsp,1.);float fl=.65+.35*n(vec2(uT*7.,2.))+.2*sin(uT*23.);film+=vec3(1.,.42,.12)*uEmber*fl*(.55*exp(-dot(e,e)*160.)+.16*exp(-dot(e,e)*9.));
    float sm=fbm(vec2(p.x*7.-uT*.12,p.y*9.-uT*.35)+fbm(p*8.+uT*.1));film=mix(film,vec3(.10,.085,.085)+vec3(.55,.20,.06)*exp(-dot(e,e)*30.),uEmber*.62*smoothstep(.42,.8,sm)*exp(-dot(e*vec2(2.6,1.)-vec2(0,.20),e*vec2(2.6,1.)-vec2(0,.20))*14.));
    for(int i=0;i<4;i++){float z=3.2+float(i)*2.4;vec2 g=v*z+vec2(-uT*(.35+.15*float(i))+.35*sin(uT*.8+v.y*3.),-uT*(.55+.2*float(i)))+float(i)*19.,id=floor(g),c=vec2(h(id),h(id+9.))*.6+.2;float m=smoothstep(.055,.0,length((fract(g)-c)*vec2(1.,.62)))*step(.80,h(id+3.));film+=vec3(1.,.46,.13)*m*1.5*uEmber*(.35+.65*sin(uT*9.+id.x*7.)*sin(uT*5.+id.y));}}
  // sand running low over the ground, some behind the figure and some in front
  if(uSand>0.){for(int i=0;i<3;i++){float f=float(i),low=smoothstep(uHor*2.-1.+.42-f*.10,uHor*2.-1.-.30,p.y*2.-1.);vec2 g=vec2(v.x*(1.1+f*.7)+uWind*uT*(.42+f*.33),v.y*(5.5+f*3.5)+.35*sin(v.x*1.3+uT*.3+f));float m=smoothstep(.44,.82,fbm(g+.6*fbm(g*.8+uT*.1)));film=mix(film,uDust,m*low*uSand*(.34+.10*f)*smoothstep(1.02,.30,d-.32*f));}
    for(int i=0;i<3;i++){float z=5.+float(i)*4.;vec2 g=v*z+vec2(uWind*uT*(1.3+.5*float(i)),.4*sin(uT*.9+v.x*2.))+float(i)*23.,id=floor(g),c=vec2(h(id),h(id+9.))*.6+.2;film=mix(film,uDust*1.05,smoothstep(.06,.0,length((fract(g)-c)*vec2(.45,1.)))*step(.70,h(id+3.))*.55*uSand*smoothstep(.8,-.8,v.y));}}
  // the opening: everything in darkness except what the ember light reaches
  if(uNight>0.){float L=dot(film,vec3(.3,.59,.11));vec2 e=(p-uSunAt)*vec2(uAsp,1.);float q=dot(e,e),br=1.+.05*sin(uT*1.9)+.05*n(vec2(uT*5.,1.));vec3 nt=mix(vec3(.004,.004,.006),mix(vec3(.55,.13,.03),vec3(1.,.66,.34),smoothstep(.35,.95,L)),smoothstep(.10,.85,L));nt*=uSun*br*(exp(-q*uSunK)+.10*exp(-q*uSunK*.12))*(.86+.26*fbm(mat2(.77,.64,-.64,.77)*v*1.7+vec2(uT*.2,-uT*.05)));film=mix(film,nt,uNight);}
  film*=1.-uDim;film*=1.-.38*smoothstep(.7,2.2,length(s*vec2(.8,1.)));film+=(h(gl_FragCoord.xy+fract(uT)*91.)-.5)*.04;
  // ink
  if(uInk>.003||uSplit>-9.){float L=dot(film,vec3(.3,.59,.11)),g=(uSplit>-9.?pow(max(L,0.),.62):L)*uLift+(fbm(gl_FragCoord.xy*.035)-.5)*.09,cell=clamp(uR.y/110.,4.,8.);vec3 K=vec3(.043,.05,.055),P=vec3(.906,.875,.80);
    vec3 ink=mix(K,uTone,dots(gl_FragCoord.xy,cell,(g-.17)*1.9));ink=mix(ink,P,dots(gl_FragCoord.xy+cell*.5,cell,(g-.60)*2.2));ink=mix(ink,P,smoothstep(.93,.96,g));
    float t=1.7/uR.y,lx=dot(texture(tA,p+vec2(t,0)).rgb-texture(tA,p-vec2(t,0)).rgb,vec3(.4)),ly=dot(texture(tA,p+vec2(0,t)).rgb-texture(tA,p-vec2(0,t)).rgb,vec3(.4));ink=mix(ink,K,smoothstep(.16,.34,length(vec2(lx,ly)))*.9);
    float k=smoothstep(-.08,.08,uInk*1.9-.35-(1.-length(s)*.45)*.55-(fbm(s*5.)-.5)*.7);k=uInk>.995?1.:k;if(uSplit>-9.)k=smoothstep(.012,-.012,s.x-uSplit+(fbm(s*3.+vec2(0,uT*.06))-.5)*.42);film=mix(film,ink,k)+vec3(1.,.45,.12)*k*(1.-k)*3.2;}
  float bar=uBars*max(0.,1.-(uR.x/uR.y)/2.39);film*=smoothstep(1.-bar+.004,1.-bar,abs(s.y));
  o=vec4(film,1);}`;
