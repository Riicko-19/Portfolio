// Living backgrounds for the chapter openings: sea, veiled sisters, ink and dunes. RIDE is the desert seen from the worm's back.
// uK: how far through the opening (0 to 1). uOpen: how much of the paper has burned away. uPtr: cursor. uBeat: the moment the project name lands.
const HEAD=`#version 300 es
precision highp float;
uniform vec2 uR,uPtr;uniform float uT,uK,uOpen,uBeat;out vec4 o;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
const mat2 M=mat2(.8,.6,-.6,.8);
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=M*p*2.03+7.3;a*=.5;}return s;}
float fb3(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*n(p);p=M*p*2.03+7.3;a*=.5;}return s;}
vec3 film(vec3 c){c=max(c,0.);return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);}
vec4 finish(vec3 c,vec2 v){
  c=pow(film(c),vec3(1./2.2));c*=1.-.42*smoothstep(.6,2.1,length(v*vec2(.8,1.)));c+=(h(gl_FragCoord.xy+fract(uT)*91.)-.5)*.035;
  // paper burns open
  float b=uOpen*2.9-.35-length(v*vec2(.62,1.))-(fbm(v*3.1)-.5)*1.0-(n(v*26.)-.5)*.07,k=smoothstep(0.,.02,b),edge=smoothstep(.20,.0,abs(b-.02)),char_=smoothstep(-.13,.0,b);
  vec3 P=mix(vec3(.906,.875,.80),vec3(.10,.055,.03),char_*char_);vec3 r=mix(P,c,k);r+=vec3(1.,.36,.07)*edge*edge*step(.001,uOpen)*step(uOpen,.999)*(.5+.7*n(v*18.+uT*2.))*step(0.,b+.05);return vec4(r,1);}
`;
// The sisters walk out of the fog. The picture is rendered (blender/sisters.py); wind, rain, fog, light and the Voice are live.
export const VEIL=HEAD+`
uniform sampler2D tA,tD;
void main(){
  vec2 v=(2.*gl_FragCoord.xy-uR)/uR.y;float as=uR.x/uR.y;vec2 s=v;
  float r=length(v*vec2(.8,1.)-vec2(0,-.05)),t=1.-uBeat,ring=uBeat>.004?exp(-pow((r-t*2.6)*5.,2.))*uBeat:0.; // the Voice: one ring of pressure
  v+=normalize(v+1e-4)*ring*.030;
  vec2 full=vec2(2.,1.)*max(1.,as/2.)*(1.05+.20*uK),c=vec2(0,mix(-.02,-.10,uK));
  vec2 p0=(v-c)/full*.5+.5,p=p0,off=uPtr*vec2(.007,.004)+vec2(0,.0025*sin(uT*1.5));float d=0.;
  for(int i=0;i<4;i++){d=texture(tD,clamp(p,.002,.998)).r;p=p0-(off+(p0-.5)*(.01+.045*uK))*(d-.25);}
  // wind in the veils: more towards the hem, and only where there is cloth
  float cl=smoothstep(.06,.22,d)*smoothstep(.66,.12,p.y),gust=.55+.9*fb3(vec2(uT*.35+p.x*2.,3.));
  p.x+=cl*gust*.0017*(sin(p.y*11.+p.x*9.-uT*2.1)+.45*sin(p.y*23.+p.x*17.-uT*3.6));
  p=clamp(p,.001,.999);vec3 pic=texture(tA,p).rgb,x=pow(pic,vec3(2.2));
  float L=dot(x,vec3(.3,.59,.11));x=mix(vec3(L),x,.85)*vec3(.90,1.,1.05);x=pow(x,vec3(1.45))*.62;
  // the lights hunt a little, and fog rolls through the ranks
  vec2 la=vec2(.305,.785),lb=vec2(.694,.785);float ga=exp(-dot((p-la)*vec2(2,1),(p-la)*vec2(2,1))*16.),gb=exp(-dot((p-lb)*vec2(2,1),(p-lb)*vec2(2,1))*16.);
  float f1=.86+.14*n(vec2(uT*2.1,1.)),f2=.86+.14*n(vec2(uT*2.4,7.));
  float fg=fbm(v*vec2(1.1,1.7)+vec2(-uT*.10,uT*.02)+.7*fb3(v*1.4+uT*.05)),far_=1.-smoothstep(.0,.75,d);
  x*=.62+.75*fg;x+=vec3(.42,.54,.60)*(ga*f1+gb*f2)*(.03+.13*fg)*far_+vec3(.9,.97,1.)*(pow(ga,26.)*f1+pow(gb,26.)*f2)*2.2;
  x+=vec3(.022,.030,.034)*smoothstep(.45,.85,fbm(v*vec2(.9,2.6)+vec2(-uT*.17,3.)))*smoothstep(.55,-.9,v.y);
  // one hard beam crossing from the right
  vec2 q=s-vec2(as*.98,1.02);float an=atan(q.y,q.x)+2.62+.05*sin(uT*.21),bm=exp(-an*an*150.)*smoothstep(0.,.5,length(q))*exp(-length(q)*.55);x+=vec3(.50,.64,.72)*bm*(.05+.22*fbm(vec2(length(q)*2.6+uT*.5,an*9.)))*(.45+.55*far_);
  // rain, bright only where light reaches it
  for(int i=0;i<4;i++){float z=float(i),k=9.+z*8.;vec2 g=vec2(s.x*k+s.y*k*.20,s.y*(.75+z*.35)+uT*(3.6+z*.8));g.y+=h(vec2(floor(g.x),z))*9.;vec2 id=floor(g),w=fract(g);float m=smoothstep(.09+.03*z,.0,abs(w.x-.5))*smoothstep(.0,.35,w.y)*smoothstep(.62,.40,w.y)*step(.66,h(id+z*7.));x+=vec3(.55,.68,.75)*m*(.010+.085*(ga+gb)+.18*bm+.05*L);}
  x*=1.+ring*2.2;x*=1.-.40*uBeat*smoothstep(t*2.6,t*2.6-.5,r);                 // the light drops behind the ring
  x*=1.-.46*exp(-dot(s*vec2(.60,1.9)-vec2(0,-.02),s*vec2(.60,1.9)-vec2(0,-.02))*1.5);
  o=finish(x*1.25,s);}`;
export const INK=HEAD+`
// how thick the ink is at one depth
float ink(vec2 p,float z){
  float t=uT*.10;p*=.92+z*.16;p+=vec2(z*3.7,z*1.9);vec2 d=p-vec2(z*3.7,z*1.9)-uPtr*vec2(1.6,1.);p+=d*.22*exp(-dot(d,d)*3.5);
  p.y+=t*(1.5+z*.4);vec2 q=vec2(fbm(p*1.05+vec2(0,t)),fbm(p*1.05+vec2(5.2,-t*.8)));vec2 r=vec2(fbm(p*1.25+2.9*q+vec2(1.7,9.2)+t*.9),fbm(p*1.25+2.9*q+vec2(8.3,2.8)-t*.7));
  float f=fbm(p*1.1+2.7*r);float s=f*1.25+.50*length(q)-.62;return smoothstep(.06,.62,s+.10*(r.x-.5));}
void main(){
  vec2 v=(2.*gl_FragCoord.xy-uR)/uR.y;float fall=1.15-v.y*.22+uBeat*.25;
  vec2 lp=vec2(.25+uPtr.x*.3,.62);float g=exp(-dot(v-lp,v-lp)*.62);
  vec3 c=mix(vec3(.030,.0045,.004),vec3(.86,.235,.095),g*.80);c+=vec3(1.,.62,.36)*pow(g,5.)*.42;
  for(int i=2;i>=0;i--){float z=float(i);vec2 p=v*(1.+z*.10)+uPtr*.05*(2.-z);float a=ink(p,z);vec2 L=normalize(lp-v)*.055;float b=ink(p+L,z),lit=clamp((a-b)*2.4+.18,0.,1.);
    float al=clamp(a*fall*1.05,0.,1.);vec3 body=mix(vec3(.34,.040,.022),vec3(.010,.0022,.0028),smoothstep(.10,.72,a));body+=vec3(1.,.27,.11)*lit*lit*(.18+.75*g)*(1.-.24*z);body+=vec3(.70,.10,.04)*pow(1.-abs(a-.22)/.22*step(abs(a-.22),.22)-step(.22,abs(a-.22)),2.)*.16*g;
    c=mix(c,body,al*(.94-.17*z));}
  c*=1.-.46*exp(-dot(v*vec2(.62,1.7),v*vec2(.62,1.7))*1.5);
  // fine specks hanging in the water
  for(int i=0;i<3;i++){float s=4.+float(i)*3.;vec2 k=v*s+vec2(uT*.03,uT*(.05+.02*float(i)))+float(i)*17.,id=floor(k),q=vec2(h(id),h(id+9.))*.6+.2;c+=vec3(1.,.45,.25)*smoothstep(.045,0.,length(fract(k)-q))*step(.76,h(id+3.))*.20*g;}
  o=finish(c*1.15,v);}`;
// Night desert under two moons, for the Fremen
export const DUNES=HEAD+`
float ridge(vec2 p){float a=n(p),b=1.-abs(2.*a-1.);return b*b*(3.-2.*b);}
float land(vec2 p){vec2 q=p+vec2(.9*n(p*.35),1.4*n(p*.28+4.));float a=ridge(q*vec2(.085,.13)+2.),b=ridge(q*vec2(.21,.27)+9.);return a*a*3.3+b*.50*(.35+a)+n(p*.06)*1.7;}
float grain(vec2 p){vec2 q=p+.55*vec2(n(p*.8),n(p*.9+5.));return .5+.5*sin(q.y*15.+2.2*n(p*1.3)+q.x*2.4);}
void main(){
  vec2 v=(2.*gl_FragCoord.xy-uR)/uR.y;float go=uT*.16+uK*4.;vec3 ro=vec3(uPtr.x*.5+3.,0.,go);ro.y=max(land(ro.xz),max(land(ro.xz+vec2(0,2.5)),land(ro.xz+vec2(0,6.))))+2.3+.04*sin(uT*.5);
  vec3 rd=normalize(vec3(v.x+uPtr.x*.08,v.y-.12+uPtr.y*.04,1.7)),L=normalize(vec3(-.74,.40,.30)),c;
  vec3 hz=vec3(.052,.068,.092),sky=mix(hz,vec3(.0035,.0055,.012),pow(clamp(rd.y*2.1,0.,1.),.6));
  // stars and a faint band of dust
  vec2 sp=rd.xy/rd.z*46.;vec2 id=floor(sp);float st=smoothstep(.075,.0,length(fract(sp)-.2-.6*vec2(h(id),h(id+5.))))*step(.90,h(id+2.));sky+=vec3(.75,.85,1.)*st*(.25+.75*h(id+8.))*(.7+.3*sin(uT*2.+id.x*9.))*smoothstep(.02,.35,rd.y);
  float bd=fbm(rd.xy*3.2+3.);sky+=vec3(.030,.034,.046)*smoothstep(.45,.8,bd)*exp(-pow(rd.y*1.6-rd.x*.7-.42,2.)*14.);
  // two moons
  for(int i=0;i<2;i++){vec2 m=i==0?vec2(-.60,.47):vec2(-.10,.63);m.x*=min(1.,uR.x/uR.y*.62);float r=i==0?.150:.060;vec2 e=(rd.xy/rd.z*1.7-m)/r;float q=dot(e,e);if(q<1.){vec3 N=vec3(e,sqrt(1.-q));float l=max(dot(N,normalize(vec3(.62,.25,.55))),0.),t=.55+.45*fbm(e*2.6+float(i)*7.)-.25*smoothstep(.5,.7,fbm(e*1.5+3.));sky=mix(sky,vec3(.86,.83,.74)*l*t*1.25+vec3(.008,.010,.014),smoothstep(1.,.94,q));}sky+=vec3(.16,.18,.20)*exp(-max(sqrt(q)-1.,0.)*(i==0?2.2:2.8))*.30*step(1.,q);}
  c=sky;float t=.4,hit=0.;vec3 p;
  for(int i=0;i<76;i++){p=ro+rd*t;float d=p.y-land(p.xz);if(d<.0025*t+.002){hit=1.;break;}t+=d*.55+.004*t;if(t>95.||rd.y>.16)break;}
  if(hit>0.){float e=.02+t*.004;vec3 N=normalize(vec3(land(p.xz)-land(p.xz+vec2(e,0)),e,land(p.xz)-land(p.xz+vec2(0,e))));
    float fade=exp(-t*.075),g0=grain(p.xz),b=.014;N=normalize(N+fade*.17*vec3(g0-grain(p.xz+vec2(b,0)),0.,g0-grain(p.xz+vec2(0,b)))/b*.16);
    float sh=1.,s=.12;for(int i=0;i<14;i++){vec3 q=p+L*s;float d=q.y-land(q.xz);sh=min(sh,3.2*d/s);if(sh<.0)break;s+=clamp(d,.10,1.4);}sh=clamp(sh,0.,1.);
    float di=max(dot(N,L),0.)*sh,am=.5+.5*N.y;c=vec3(.40,.345,.285)*(di*vec3(.80,.88,1.)*1.0+am*vec3(.030,.044,.070))*(.82+.36*fbm(p.xz*1.1));
    float sk=step(.985,h(floor(p.xz*120.)))*fade;c+=vec3(.7,.8,1.)*sk*di*.9;c+=vec3(.30,.34,.40)*pow(1.-max(dot(N,-rd),0.),4.)*.16*sh;
    // sand smoking off the crests
    float cr=smoothstep(1.9,3.6,p.y);float sm=fbm(vec2(p.x*.9+uT*1.1,p.z*.5))*fbm(vec2(p.x*2.2+uT*1.9,p.z*1.1+4.));c+=vec3(.42,.42,.42)*cr*smoothstep(.20,.46,sm)*.16*sh;
    c=mix(c,hz*1.15,1.-exp(-t*.026));}
  // low blowing sand; the ground trembles once when the name lands
  float lo=exp(-pow((rd.y+.055)*8.,2.)),dr=fbm(vec2(v.x*1.5+uT*.35,v.y*9.))*fbm(vec2(v.x*3.4+uT*.62,v.y*16.+3.));c+=vec3(.24,.25,.27)*lo*smoothstep(.20,.50,dr)*(.13+.45*uBeat);
  for(int i=0;i<3;i++){float z=5.+float(i)*3.5;vec2 g=v*z+vec2(uT*(.9+.4*float(i)),-uBeat*.8+.3*sin(uT+v.x*2.))+float(i)*13.,k=floor(g);c+=vec3(.55,.58,.62)*smoothstep(.05,0.,length((fract(g)-.2-.6*vec2(h(k),h(k+7.)))*vec2(.5,1.)))*step(.80,h(k+3.))*(.18+.8*uBeat)*smoothstep(.3,-.7,v.y);}
  o=finish(c*2.1,v);}`;

// The desert from the worm's back. uGo: how far we have come. uX: how far to the side. uB: up to three spice blooms (x, z, strength).
export const RIDE=HEAD+`
uniform sampler2D tA;uniform float uGo,uX,uLean,uFast,uInk,uUp,uSet;uniform vec3 uB[3];
// uUp turns the camera from the worm's back to the evening sky; uSet takes the sun under the horizon and brings the stars
vec3 dusk(vec3 rd,vec3 L){float y=max(rd.y,0.),nt=smoothstep(.15,1.,uSet),g=max(dot(rd,L),0.),low=exp(-y*5.5);
  vec3 c=mix(vec3(.62,.215,.075),vec3(.215,.075,.075),smoothstep(0.,.20,y));c=mix(c,vec3(.060,.036,.062),smoothstep(.12,.50,y));c=mix(c,vec3(.017,.016,.034),smoothstep(.42,.95,y));
  c*=mix(vec3(1.),vec3(.20,.15,.34),nt);c+=vec3(1.,.40,.11)*(pow(g,5.)*.17+pow(g,34.)*.42)*(1.-.85*nt)*(.35+.65*low);
  vec2 p=rd.xz/(rd.y+.16);float f=fbm(vec2(p.x*.55+uT*.012,p.y*1.5+3.)+.5*fb3(p*.9)),cl=smoothstep(.46,.80,f)*smoothstep(.015,.10,y)*smoothstep(.95,.30,y);vec3 lit=mix(vec3(.10,.045,.060),vec3(1.05,.36,.12),pow(g,3.)*low*1.5);c=mix(c,lit*(1.-.75*nt),cl*.62);
  vec2 s=vec2(atan(rd.x,rd.z),rd.y)*95.,id=floor(s);float r=h(id),tw=.6+.4*sin(uT*(1.+3.*h(id+4.))+r*40.);c+=vec3(.85,.88,1.)*smoothstep(.16,.0,length(fract(s)-.5-.3*vec2(h(id+1.)-.5,h(id+2.)-.5)))*step(.965,r)*tw*smoothstep(.10,.55,y)*(.10+.75*nt)*(1.-cl);
  float di=smoothstep(.0,.0009,g-cos(.058))*step(0.,rd.y);c=mix(c,mix(vec3(2.4,.80,.20),vec3(2.6,1.45,.62),smoothstep(-.05,.06,rd.y-L.y)),di*(1.-cl*.55));return c;}
float ridge(vec2 p){float a=n(p),b=1.-abs(2.*a-1.);return b*b*(3.-2.*b);}
float land(vec2 p){vec2 q=p+vec2(.9*n(p*.10),1.4*n(p*.08+4.))*3.;float a=ridge(q*vec2(.022,.034)+2.),b=ridge(q*vec2(.06,.075)+9.);return a*a*9.+b*1.5*(.35+a);}
void main(){
  vec2 s=(2.*gl_FragCoord.xy-uR)/uR.y,v=s;float sh=uFast;v+=sh*vec2(.004*sin(uT*17.),.006*sin(uT*13.+1.)+.010*sin(uT*3.1));
  float ro=-uLean*.16+.010*sin(uT*1.1);vec2 w=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*v;
  vec3 cam=vec3(uX,13.5+.35*sin(uT*3.1)*(1.-uUp)+3.*uUp,uGo),rd=normalize(vec3(w.x+uLean*.22,w.y+mix(-.13,.72,uUp),1.35));float ya=.918*uUp,el=mix(.434,.125,uUp)-uSet*.24;rd.xz=vec2(cos(ya)*rd.x+sin(ya)*rd.z,cos(ya)*rd.z-sin(ya)*rd.x);
  vec3 L=vec3(.7947*cos(el),sin(el),.6070*cos(el)),hz=mix(vec3(.60,.315,.145),vec3(.46,.150,.055)*mix(vec3(1.),vec3(.20,.17,.34),smoothstep(.15,1.,uSet)),uUp);
  vec3 sky=mix(hz,vec3(.235,.135,.105),pow(clamp(rd.y*1.7,0.,1.),.7));float g=max(dot(rd,L),0.);sky+=vec3(1.,.62,.30)*(pow(g,7.)*.30+pow(g,420.)*5.);
  sky=mix(sky,hz*1.08,smoothstep(.42,.85,fbm(vec2(rd.x*2.+uT*.03,rd.y*7.)))*.45*exp(-rd.y*3.));if(uUp>.001)sky=mix(sky,dusk(rd,L),smoothstep(0.,.75,uUp));vec3 c=sky;
  if(rd.y<.05){float t=6.,hit=0.;vec3 p;int far=uUp>.5?120:64;for(int i=0;i<far;i++){p=cam+rd*t;float d=p.y-land(p.xz);if(d<mix(.004,.0012,uUp)*t){hit=1.;break;}t+=d*mix(.62,.5,uUp)+mix(.006,.0035,uUp)*t;if(t>420.)break;}
    if(uUp>.001&&rd.y<0.)c=mix(c,dusk(vec3(rd.x,0.,rd.z),L),uUp);
    if(hit>0.){float e=.10+t*.006;vec3 N=normalize(vec3(land(p.xz)-land(p.xz+vec2(e,0)),e,land(p.xz)-land(p.xz+vec2(0,e))));float fd=exp(-t*.022);
      vec2 q=p.xz+.8*vec2(n(p.xz*.5),n(p.xz*.6+5.));N=normalize(N+fd*.16*vec3(0.,0.,cos(q.y*5.+2.*n(p.xz*.8))));
      float di=max(dot(N,L),0.),sd=smoothstep(-.2,1.2,land(p.xz)-land(p.xz+L.xz*3.)+1.);c=vec3(.62,.335,.155)*(di*sd*mix(vec3(1.45,1.08,.78),vec3(1.5,.62,.24)*(1.-smoothstep(.3,.8,uSet)),uUp)+(.5+.5*N.y)*mix(vec3(.16,.15,.18),vec3(.085,.055,.085)*(1.-.55*uSet),uUp));
      for(int i=0;i<3;i++){vec2 e2=p.xz-uB[i].xy;float r=length(e2);c+=uB[i].z*vec3(1.6,.52,.10)*(exp(-r*r*.05)*(.5+.5*fbm(p.xz*.9-uT*.6))+.5*exp(-pow((r-6.-1.2*sin(uT*2.))*1.3,2.)));}
      c=mix(c,mix(hz,sky,uUp*.85),1.-exp(-t*t*mix(.000022,.00005,uUp)-t*.0016));}}
  // each bloom sends up a tall burning column, so it can be seen past the worm's head
  for(int i=0;i<3;i++){vec3 b=vec3(uB[i].x,land(uB[i].xy),uB[i].y)-cam;float z=b.z;if(uB[i].z<.01||z<1.||rd.z<.05||uUp>.5)continue;float at=rd.x/rd.z*z-b.x,up=rd.y/rd.z*z-b.y;at+=sin(up*.11-uT*1.3)*(.5+up*.05);float wd=3.2+up*.13,e=at/wd;
    float f=fbm(vec2(at*.30+float(i)*7.,up*.11-uT*1.5)+.7*fb3(vec2(at*.5,up*.2-uT*.9))),m=exp(-e*e*1.4)*smoothstep(-3.,2.,up)*smoothstep(62.,18.,up);float dn=clamp(m*smoothstep(.22,.62,f)*1.5,0.,1.)*min(uB[i].z,1.);
    vec3 fire=mix(vec3(.50,.055,.010),vec3(2.6,.95,.20),smoothstep(.45,.85,f)*exp(-up*.035)+.25*exp(-up*.12));c=mix(c,fire*(1.+uB[i].z*.4),dn);c+=uB[i].z*vec3(1.1,.30,.05)*exp(-e*e*.22)*exp(-max(up,0.)*.05)*.20;}
  // the wall of sand thrown up on both sides
  for(int i=0;i<3;i++){float z=float(i);vec2 k=vec2(abs(v.x+uLean*.3)*(1.2+z*.4)-uT*(.7+z*.35),v.y*(1.6+z*.5)-uT*(.25+.1*z));float f=fbm(k*1.7+vec2(z*5.,sign(v.x)*9.)+.6*fb3(k*2.1));float where_=smoothstep(.42,1.25,abs(v.x)+.25*v.y-.10*z)*smoothstep(.55,-.55,v.y);c=mix(c,vec3(.60,.335,.165)*(.72+.6*f),where_*smoothstep(.32,.72,f)*(.62+.3*uFast)*(1.-smoothstep(.0,.6,uUp)));}
  // the worm: rings travelling forward under your feet
  vec2 q=v;q.y+=.018*sin(uT*3.1+q.y*3.)+.03+uUp*2.2;q.x+=uUp*.9;q.x+=uLean*.34*smoothstep(-1.,.25,q.y)*smoothstep(-1.,.25,q.y)+.010*sin(uT*2.3+q.y*4.);
  vec2 k=vec2(q.x/2.,q.y)*.5+.5;k=(k-vec2(.5,0.))/1.10+vec2(.5,.0);if(k.y>0.&&k.y<1.&&k.x>0.&&k.x<1.){vec4 b=texture(tA,k);float al=smoothstep(.35,.85,b.a);vec3 bc=pow(b.rgb,vec3(2.2))*1.75;bc=mix(bc,hz*.9,smoothstep(.30,.62,k.y)*.42);bc=mix(bc,vec3(.60,.335,.165),smoothstep(.45,.80,fbm(vec2(v.x*2.+uT*.2,v.y*3.+uT*1.5)))*.40);c=mix(c,bc,al);}
  for(int i=0;i<3;i++){float z=3.+float(i)*2.5;vec2 a=vec2(atan(v.y+.05,v.x)*z*3.,log(length(v)+.05)*z*.55-uT*(1.6+.6*float(i))),id=floor(a);c+=vec3(1.,.72,.42)*smoothstep(.10,.0,abs(fract(a.x)-.5))*smoothstep(0.,.4,fract(a.y))*smoothstep(1.,.6,fract(a.y))*step(.90,h(id+z))*.085*uFast*smoothstep(.25,.9,length(v));}
  o=finish(c*.92,s);
  if(uInk>.003){float Lm=dot(o.rgb,vec3(.3,.59,.11)),cell=clamp(uR.y/95.,4.5,8.);vec2 px=mat2(.707,-.707,.707,.707)*gl_FragCoord.xy/cell,p2=px+.5;float a1=smoothstep(.12,-.12,length(fract(px)-.5)-sqrt(clamp((Lm*1.3-.17)*1.9,0.,1.))*.72),a2=smoothstep(.12,-.12,length(fract(p2)-.5)-sqrt(clamp((Lm*1.3-.6)*2.2,0.,1.))*.72);vec3 ik=mix(mix(vec3(.043,.05,.055),vec3(.62,.42,.25),a1),vec3(.906,.875,.80),a2);float kk=smoothstep(-.08,.08,uInk*1.9-.35-(1.-length(s)*.45)*.55-(fbm(s*5.)-.5)*.7);kk=uInk>.995?1.:kk;o.rgb=mix(o.rgb,ik,kk)+vec3(1.,.45,.12)*kk*(1.-kk)*3.2;}}`;
