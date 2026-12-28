// The cutscenes. Each one is a list of shots with a length in seconds. Scrolling moves through a cutscene; diving in plays it full screen.
import {NOISE} from './shaders.js';
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k,ease=k=>k*k*(3-2*k),two=(p,k)=>[mix(p[0][0],p[1][0],k),mix(p[0][1],p[1][1],k)];
const CINE=`#version 300 es
precision highp float;
uniform vec2 uR,uPtr,uFocus,uPan,uSunAt,uGrid;uniform vec3 uTone,uDust,uPlume;uniform vec4 uA[5],uB[5];
uniform float uT,uAsp,uZoom,uPush,uSand,uWind,uHor,uShake,uBars,uGain,uDim,uWhite,uInk,uLift,uOpen,uSA,uUp,uWater,uLine,uVoid,uGlow,uRay,uMist,uFit,uShade,uCon;
uniform sampler2D tA,tD,tS,tB;out vec4 o;${NOISE}
vec2 full;
vec4 spr(vec2 l,float f){if(abs(l.x)>1.||abs(l.y)>1.)return vec4(0);vec2 t=l*.5+.5,c=vec2(mod(f,uGrid.x),uGrid.y-1.-floor(f/uGrid.x));return textureGrad(tS,(t+c)/uGrid,dFdx(l)*.5/uGrid,dFdy(l)*.5/uGrid);}
void main(){
  vec2 v=(2.*gl_FragCoord.xy-uR)/uR.y,s=v;float fit=max(1.,uR.x/uR.y/uAsp)*uFit;full=vec2(uAsp,1.)*fit;
  float ro=uShake*(.008*sin(uT*.9)+.003*sin(uT*2.7));v=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*v+uShake*vec2(.007*sin(uT*1.7)+.003*sin(uT*7.3),.008*sin(uT*1.3+1.)+.003*sin(uT*8.9));
  float low=1.-uBars*max(0.,1.-(uR.x/uR.y)/2.39);low=min(low,uFit);
  vec2 view=vec2(uR.x/uR.y,low)/uZoom,lim=max(full-view-.05*fit,vec2(0)),c=clamp((uFocus*2.-1.)*full,-lim,lim),t=(v/uZoom+c)/full*.5+.5,mid=c/full*.5+.5,off=uPan+uPtr*vec2(.010,.007),p=t;float d=0.;
  vec2 par=off+(t-mid)*uPush;float hi=1.,lo=0.; // look from the nearest layer back, so a near ridge always covers the sky behind it
  for(int i=1;i<=16;i++){float z=1.-float(i)/16.;p=t-par*(z-.35);d=texture(tD,clamp(p,.001,.999)).r;if(d>=z){lo=z;break;}hi=z;}
  for(int i=0;i<4;i++){float z=(hi+lo)*.5;p=t-par*(z-.35);if(texture(tD,clamp(p,.001,.999)).r>=z)lo=z;else hi=z;}p=t-par*(lo-.35);d=texture(tD,clamp(p,.001,.999)).r;
  p=clamp(p,.001,.999);
  if(uWater>0.&&p.y<uHor){float z=clamp((uHor-p.y)/uHor,0.,1.);p+=uWater*vec2(n(vec2(p.x*30./(z+.12),z*26./(z+.2)-uT*.9))-.5,n(vec2(p.x*22./(z+.12)+7.,z*30./(z+.2)-uT*1.3))-.5)*vec2(.010,.016)*z;}
  vec3 pic=texture(tA,p).rgb;
  if(uUp>0.){vec2 e=(p-vec2(.5,.30))*vec2(uAsp,1.);float r=length(e)-.12;pic=mix(pic,texture(tB,p).rgb,smoothstep(0.,.14,uUp*1.7-r-.16*n(p*vec2(70.,30.))));}
  vec3 film=1.-pow(1.-pic,vec3(uGain));film=mix(film,film*film*(3.-2.*film),uCon);
  if(uVoid>0.){vec2 e=(p-uSunAt)*vec2(uAsp,1.);float r=length(e*vec2(.75,1.)),f=fbm(e*2.2+vec2(uT*.03,-uT*.02)+fbm(e*3.+uT*.02));film=mix(film,mix(uDust*.30,mix(uDust,vec3(1.),smoothstep(.55,.0,r)),smoothstep(1.35,.05,r+.35*(f-.5))),uVoid);}
  if(uMist>0.){float m=fbm(vec2(p.x*4.-uT*.03,p.y*9.+uT*.01)+fbm(p*6.+uT*.02));film=mix(film,uDust,uMist*smoothstep(.30,.78,m)*(1.-d*.8)*exp(-pow((p.y-uHor-.06)*4.5,2.))*.85);}
  // ships and ornithopters, each at its own distance
  for(int i=0;i<5;i++){vec4 a=uA[i],b=uB[i];if(b.w<=0.)continue;
    vec2 q=t-off*(b.y-.35)-(t-mid)*(b.y-.35)*uPush,e=(q*2.-1.)*vec2(uAsp,1.)-(a.xy*2.-1.)*vec2(uAsp,1.);float cr=cos(a.w),sr=sin(a.w);mat2 R=mat2(cr,-sr,sr,cr);vec2 sz=vec2(a.z,a.z/uSA);vec4 k;
    if(uLine>0.){ // rising out of water: cut at the surface, mirrored below it, with water pouring off
      float wl=uLine+.004*n(vec2(q.x*60.,uT*1.4))+.003*sin(q.x*40.+uT),dy=q.y-wl;vec4 up=spr(R*e/sz,b.x);vec2 em=vec2(e.x+.10*(n(vec2(q.x*20.,q.y*160.-uT*2.))-.5)*min(1.,-dy*22.),(2.*wl-q.y)*2.-1.-(a.y*2.-1.));vec4 dn=spr(R*em/sz,b.x);
      float fall=smoothstep(.55,.90,.65*n(vec2(q.x*420.,q.y*7.+uT*3.4))+.45*n(vec2(q.x*60.,q.y*4.+uT*2.)))*smoothstep(.30,.0,dy)*b.z;up.rgb=mix(up.rgb,uDust*.9*up.a,fall*.50);
      k=dy>0.?up*smoothstep(-.02,.02,b.y-d):dn*vec4(.30,.33,.35,.62)*exp(dy*7.);
      vec4 ed=spr(R*vec2(e.x,(wl+.02)*2.-1.-(a.y*2.-1.))/sz,b.x);float fo=smoothstep(.40,.75,fbm(vec2(q.x*38.,q.y*120.-uT*1.6)))*exp(-abs(dy+.006)*90.);
      float a2=k.a*b.w;film=film*(1.-a2)+mix(k.rgb,uDust*k.a,dy>0.?.18+.42*smoothstep(.10,.0,dy)*.8:.0)*b.w;film=mix(film,uDust*1.05,fo*ed.a*b.w*.85);
      float spy=fbm(vec2(q.x*16.+uT*.2,q.y*22.-uT*1.1));film=mix(film,uDust,ed.a*b.w*smoothstep(.36,.72,spy)*smoothstep(.075,.0,abs(dy-.012))*.8*step(d,b.y+.2));
    }else{if(uShade>0.){vec2 l=(R*(e-vec2(.16,-.20)*(1.+a.z)))/sz*1.15;float m=0.;for(int j=0;j<4;j++)m+=spr(l+(vec2(h(vec2(j,1)),h(vec2(j,2)))-.5)*.14,b.x).a;film*=1.-m*.25*uShade*b.w;}
      k=spr(R*e/sz,b.x)*b.w*smoothstep(-.02,.02,b.y-d);film=film*(1.-k.a)+mix(k.rgb,uDust*k.a,b.z);}
  }
  if(uGlow>0.){vec2 e=(p-uSunAt)*vec2(uAsp,1.);float r=dot(e,e);film+=uDust*uGlow*(.55*exp(-r*30.)+.30*exp(-r*3.));}
  if(uRay>0.){vec2 e=v-vec2(.05,1.5);float a=atan(e.x,-e.y);film+=uDust*uRay*smoothstep(.12,.42,fbm(vec2(a*7.+uT*.03,uT*.05))*fbm(vec2(a*17.-uT*.04,2.)))*.30*smoothstep(-1.1,.9,v.y)*(1.-.6*d);}
  if(uPlume.z>0.){vec2 e=(p-uPlume.xy)*vec2(uAsp,1.)/uPlume.z;float f=fbm(e*2.6+vec2(uT*.25,-uT*.9)+fbm(e*3.-uT*.3)),m=smoothstep(.22,1.0,f+.42-.62*length(e*vec2(.36,1.)-vec2(0.,.30)))*smoothstep(-.12,.30,e.y)*.92;film=mix(film,uDust*mix(.58,.98,f)*vec3(.94,.90,.88),m);}
  if(uSand>0.){for(int i=0;i<3;i++){float f=float(i),lo=smoothstep(uHor*2.-1.+.42-f*.10,uHor*2.-1.-.30,p.y*2.-1.);vec2 g=vec2(v.x*(1.1+f*.7)+uWind*uT*(.42+f*.33),v.y*(5.5+f*3.5)+.35*sin(v.x*1.3+uT*.3+f));film=mix(film,uDust,smoothstep(.44,.82,fbm(g+.6*fbm(g*.8+uT*.1)))*lo*uSand*(.34+.10*f)*smoothstep(1.02,.30,d-.32*f));}
    for(int i=0;i<3;i++){float z=5.+float(i)*4.;vec2 g=v*z+vec2(uWind*uT*(1.3+.5*float(i)),.4*sin(uT*.9+v.x*2.))+float(i)*23.,id=floor(g),c2=vec2(h(id),h(id+9.))*.6+.2;film=mix(film,uDust*1.05,smoothstep(.06,.0,length((fract(g)-c2)*vec2(.45,1.)))*step(.72,h(id+3.))*.5*uSand);}}
  film=mix(film*(1.-uDim),vec3(1.,.985,.95),uWhite);film*=1.-.34*smoothstep(.7,2.2,length(s*vec2(.8,1.)))*(1.-uWhite);film+=(h(gl_FragCoord.xy+fract(uT)*91.)-.5)*.035;
  if(uInk>.003){float L=dot(film,vec3(.3,.59,.11)),g=L*uLift+(fbm(gl_FragCoord.xy*.035)-.5)*.09,cell=clamp(uR.y/110.,4.,8.);vec3 K=vec3(.043,.05,.055),P=vec3(.906,.875,.80);
    vec3 ink=mix(K,uTone,dots(gl_FragCoord.xy,cell,(g-.17)*1.9));ink=mix(ink,P,dots(gl_FragCoord.xy+cell*.5,cell,(g-.60)*2.2));ink=mix(ink,P,smoothstep(.93,.96,g));
    float k=smoothstep(-.08,.08,uInk*1.9-.35-(1.-length(s)*.45)*.55-(fbm(s*5.)-.5)*.7);k=uInk>.995?1.:k;film=mix(film,ink,k)+vec3(1.,.45,.12)*k*(1.-k)*3.2;}
  film*=smoothstep(low+.004,low,abs(s.y));
  if(uOpen<1.){float b=uOpen*2.9-.35-length(s*vec2(.62,1.))-(fbm(s*3.1)-.5)-(n(s*26.)-.5)*.07,k=smoothstep(0.,.02,b),ch=smoothstep(-.13,.0,b);film=mix(mix(vec3(.906,.875,.80),vec3(.10,.055,.03),ch*ch),film,k)+vec3(1.,.36,.07)*pow(smoothstep(.20,.0,abs(b-.02)),2.)*step(.001,uOpen)*(.5+.7*n(s*18.+uT*2.))*step(0.,b+.05);}
  o=vec4(film,1);}`;
const BASE={uTone:[.62,.42,.25],uDust:[.93,.80,.62],uPan:[0,0],uPush:0,uSand:0,uWind:1,uHor:.3,uShake:.3,uGain:1,uLift:1.3,uWater:0,uLine:0,uVoid:0,uGlow:0,uRay:0,uMist:0,uSunAt:[.5,.5],uPlume:[0,0,0],uUp:0,uShade:0,uCon:0,uSA:1,uGrid:[1,1]};
const COLD=[.62,.68,.72],HAZE=[.86,.80,.69],HALL={uDust:[.95,.80,.60],uCon:.8,uTone:[.58,.40,.26]};
const flap=(T,i)=>Math.floor(T*26+i*3)%8;
// p: picture. s: seconds. at: where the camera looks, start and end. ph: the same across for phones. z: how close. fly: what moves through the shot.
// fly gives [x, y, half width, tilt, frame, nearness, haze, strength] for each craft; t is seconds into the shot, k runs from 0 to 1.
export const REELS={
  caladan:{name:'Leaving Caladan',shots:[
    {p:'sea',s:10,at:[[.52,.40],[.52,.50]],ph:[.50,.52],z:[1.18,1.05],pan:[[-.012,0],[.012,0]],push:[0,.12],sp:'ship',sa:3,say:'Before the desert, there was a sea.',
      u:{uDust:COLD,uHor:.335,uWater:1,uLine:.332,uMist:.8,uTone:[.33,.45,.50]},fly:(t,k)=>{const r=ease(clamp(k*.98));return[[.60,mix(.17,.545,r),1.02,mix(.10,.03,r),0,.10,1-ease(clamp((k-.65)*3)),1]]}},
    {p:'cliff',s:9,at:[[.64,.40],[.56,.62]],ph:[.66,.63],z:[1.55,1.06],pan:[[-.02,0],[.02,0]],push:[-.02,.14],sp:'ship',sa:3,say:'One man stayed on the cliff to watch them go.',
      u:{uDust:COLD,uHor:.42,uWater:0,uMist:.6,uTone:[.33,.45,.50]},fly:(t,k)=>[[mix(.56,.60,k),mix(.62,.80,k),.52,.07,0,.03,.36,1],[mix(.80,.82,k),mix(.70,.78,k),.17,.06,0,.02,.62,1],[mix(.43,.445,k),mix(.60,.66,k),.10,.05,0,.02,.74,1]]},
    {p:'dusk',s:7,at:[[.52,.30],[.52,.36]],ph:[.53,.53],z:[1.22,1.08],pan:[[-.015,0],[.015,0]],push:[0,.10],say:'He already knew what was waiting on the other side.',u:{uDust:[1,.60,.34],uHor:.135,uWater:.8,uSunAt:[.545,.23],uGlow:.35,uTone:[.70,.30,.16]}},
    {p:'dusk',s:10,at:[[.5,.42],[.5,.56]],ph:[.24,.52],z:[1.0,1.16],sp:'tower',sa:.32,say:'So he went ahead, to hold the door.',white:1,u:{uDust:[.95,.93,.88],uVoid:1,uSunAt:[.5,.62],uGlow:.25,uShake:.6,uTone:[.45,.55,.58]},
      fly:(t,k)=>[[.215,mix(.18,.68,k*k*.7+k*.3),.175,.03,0,.8,.10,1],[.80,mix(.12,.60,k*k*.8+k*.2),.135,-.02,0,.6,.28,1],[.345,mix(.12,.44,k*k*.8+k*.2),.062,.01,0,.5,.56,1],[.07,mix(.10,.48,k),.085,.02,0,.4,.50,1],[.685,mix(.12,.42,k),.050,-.01,0,.4,.66,1]]}]},
  flight:{name:'The crossing',shots:[
    {p:'canyon',s:10,at:[[.46,.52],[.54,.44]],ph:[.44,.54],z:[1.05,1.42],pan:[[-.05,.02],[.05,-.02]],push:[-.10,.55],sp:'th-side',sa:1000/560,grid:[4,2],say:'Past the door, there is only desert.',
      u:{uDust:HAZE,uSand:.18,uHor:.2,uShake:1,uShade:.55,uTone:[.66,.42,.24]},fly:(t,k,T)=>[[mix(.14,.72,ease(k)),mix(.44,.60,k)+.008*Math.sin(t*1.7),mix(.40,.22,k),.10+.05*Math.sin(t*.9),flap(T,0),.95,.05,1],[mix(-.02,.60,ease(k)),mix(.62,.70,k)+.006*Math.sin(t*1.3+2),mix(.19,.12,k),.08,flap(T,1),.9,.30,1]]},
    {p:'flight',s:9,asp:16/9,at:[[.62,.42],[.48,.50]],ph:[.72,.42],z:[1.35,1.10],pan:[[-.035,.012],[.045,-.012]],push:[-.05,.34],say:'The machines beat their wings like insects. The rocks do not move for them.',u:{uDust:[.95,.66,.45],uSand:.28,uHor:.35,uShake:1,uTone:[.66,.36,.22],uLift:1.35}},
    {p:'city',s:9,at:[[.50,.30],[.54,.56]],ph:[.46,.52],z:[1.45,1.08],pan:[[0,.03],[0,-.03]],push:[.40,-.05],sp:'th-rear',sa:900/560,grid:[4,2],say:'Then a city, and not one person in it who speaks your language.',
      u:{uDust:HAZE,uSand:.12,uHor:.2,uShake:.8,uShade:.55,uTone:[.66,.42,.24]},fly:(t,k,T)=>[[mix(.40,.50,k)+.01*Math.sin(t*.8),mix(.36,.60,k)+.008*Math.sin(t*1.6),mix(.40,.17,k),.10*Math.sin(t*.7),flap(T,0),1,.03,1],[mix(.72,.60,k),mix(.50,.72,k),mix(.17,.08,k),-.06,flap(T,1),1,.22,1]]},
    {p:'dunes',s:9,at:[[.42,.56],[.40,.66]],ph:[.36,.35],z:[1.28,1.05],pan:[[-.02,.01],[.02,-.01]],push:[-.04,.22],sp:'th-rear',sa:900/560,grid:[4,2],say:'So bring your own.',
      u:{uDust:[1,.80,.56],uSand:.35,uHor:.45,uShake:.6,uSunAt:[.325,.96],uGlow:.35,uTone:[.70,.42,.22]},fly:(t,k,T)=>[[mix(.46,.355,k),mix(.62,.83,k)+.006*Math.sin(t*1.6),mix(.26,.07,k),.08*Math.sin(t*.7),flap(T,0),1,mix(.05,.35,k),1],[mix(.24,.30,k),mix(.70,.85,k),mix(.13,.045,k),.05,flap(T,1),1,mix(.18,.45,k),1],[mix(.62,.41,k),mix(.72,.86,k),mix(.11,.04,k),-.05,flap(T,2),1,mix(.2,.48,k),1]]}]},
  // a law is changed in the night; a stranger proves it, and refuses to be followed
  gaib:{name:'The line cut at night',shots:[
    {p:'gate',s:5.5,at:[[.5,.80],[.5,.08]],ph:[.5,.5],z:[1.12,1.30],push:[0,.14],say:'One night, the law was changed. Nobody was told.',u:{uDust:[.80,.70,.56],uSand:.75,uHor:.2,uGain:1.2,uCon:.6,uTone:[.60,.42,.26]}},
    {p:'hall',s:5.5,at:[[.5,.55],[.5,.42]],ph:[.5,.5],z:[1.02,1.36],pan:[[0,.02],[0,-.02]],push:[-.05,.18],say:'By morning, thousands were obeying a line none of them had agreed to.',u:{...HALL,uGain:1.15,uRay:.08}},
    {p:'aisle',s:6,at:[[.48,.36],[.49,.50]],ph:[.47,.48],z:[1.14,1.02],pan:[[-.006,0],[.006,0]],push:[-.03,.12],say:'Then a stranger walked in, and the whole hall turned to look.',u:{...HALL,uGain:1.25,uRay:.10}},
    {p:'judge',s:6,at:[[.58,.50],[.55,.48]],ph:[.40,.78],z:[1.02,1.13],pan:[[.008,0],[-.008,0]],push:[.02,.10],lines:[[0,6,'“KE SENTI HESH?”','Who dares to read here?',true]],u:{...HALL,uGain:1.2,uRay:.10},on:(t,k)=>({uShake:.3+1.4*Math.exp(-Math.pow((t-.9)*3,2))})},
    {p:'close',s:6.5,at:[[.44,.46],[.48,.50]],ph:[.42,.44],z:[1.16,1.03],pan:[[-.004,0],[.004,0]],push:[0,.02],lines:[[0,2.7,'He gave no name.'],[2.8,6.5,'“Ovra senti, mekh dalun.”','Read it before you believe it.']],u:{...HALL,uGain:1.1,uRay:.10}},
    {p:'wall',s:7,at:[[.50,.95],[.50,.12]],ph:[.50,.50],z:[1.38,1.07],pan:[[0,.012],[0,-.012]],push:[-.02,.08],say:'He went to the wall where the law is cut, and held his lamp to one line.',u:{uDust:[1,.72,.42],uGain:1.2,uCon:.7,uSunAt:[.51,.30],uTone:[.40,.44,.52]},on:(t,k)=>({uGlow:.10+.03*Math.sin(t*9)*Math.sin(t*5.3)})},
    {p:'cut',s:6,at:[[.34,.50],[.58,.46]],ph:[.30,.66],z:[1.42,1.10],push:[0,.05],say:'The other lines were a hundred years old. This one was cut last night.',u:{uDust:[1,.76,.48],uGain:1.15,uCon:.7,uSand:.12,uHor:.3,uShake:.5,uTone:[.62,.44,.27]},on:(t,k)=>({uSunAt:[mix(.12,.80,k),.52],uGlow:.16+.03*Math.sin(t*9)*Math.sin(t*5.3)})},
    {p:'crowd',up:'crowd-up',s:7.5,at:[[.49,.12],[.49,.10]],ph:[.49,.49],z:[1.75,1.05],push:[0,.12],lines:[[0,2.9,'Nobody breathed.'],[3.1,7.5,'“HESH TARU!”','It is written here!',true]],u:{...HALL,uGain:1.12,uCon:.9,uRay:.16},on:(t,k)=>({uUp:ease(clamp((t-3)/2.4)),uShake:.15+1.5*clamp((t-3)*1.5)})},
    {p:'elder',s:5,at:[[.44,.46],[.46,.5]],ph:[.24,.27],z:[1.12,1.02],pan:[[-.006,0],[.008,0]],push:[-.02,.07],say:'They would have followed him anywhere.',u:{...HALL,uGain:1.15,uCon:.75,uRay:.12,uShake:.9}},
    {p:'lamp',s:9,at:[[.34,.12],[.50,.40]],ph:[.29,.70],z:[1.34,1.01],pan:[[-.006,0],[.006,0]],push:[-.02,.08],lines:[[0,3.6,'So he put down his lamp.'],[3.9,9,'“Ne vashti oru. Lumen dakh oru.”','Do not follow me. Follow the page.']],u:{...HALL,uGain:1.2,uSand:.10,uHor:.4,uShake:.2}}]},
  throne:{name:'The great houses',shots:[
    {p:'ship',dn:'ship-depth',s:9,asp:1.437,at:[[.5,.10],[.5,.76]],ph:[.5,.5],z:[1.14,1.03],pan:[[0,-.03],[0,.03]],push:[-.04,.26],say:'Then the great houses landed.',u:{uDust:[.93,.84,.62],uGain:1.75,uSand:.7,uHor:.24,uRay:.6,uTone:[.55,.47,.30]}},
    {p:'arena',dn:'arena-depth',s:8,at:[[.40,.55],[.62,.40]],ph:[.45,.62],z:[1.12,1.55],pan:[[-.02,0],[.02,0]],push:[0,.12],say:'They filled every seat and looked down.',u:{uDust:[.75,.75,.75],uGain:1.15,uTone:[.5,.5,.5]}},
    {p:'throne',s:8,asp:16/9,at:[[.30,.72],[.42,.70]],ph:[.40,.44],z:[1.75,1.50],pan:[[-.02,0],[.02,.006]],push:[-.03,.12],say:'From up here, people look very small.',u:{uDust:[1,.72,.36],uRay:.22,uTone:[.20,.50,.46]}},
    {p:'throne-near',s:7,at:[[.49,.50],[.50,.50]],ph:[.49,.51],z:[1.16,1.03],pan:[[-.008,0],[.008,.003]],push:[-.02,.05],say:'So look twice before you say what you saw.',u:{uDust:[1,.72,.36],uShake:.2,uTone:[.20,.50,.46]}},
    {p:'throne',s:9,asp:16/9,at:[[.60,.42],[.46,.62]],ph:[.60,.62],z:[1.55,1.02],pan:[[.03,0],[-.03,.008]],push:[.10,-.05],say:'It is easy to be wrong about what they are doing.',u:{uDust:[1,.72,.36],uRay:.22,uSand:.2,uHor:.55,uTone:[.20,.50,.46]}}]},
  'worm-rise':{name:'Wormsign',shots:[
    {p:'dunes',s:8,at:[[.50,.50],[.46,.44]],ph:[.52,.46],z:[1.10,1.36],push:[0,.18],say:'You kept walking, and the desert heard you.',u:{uDust:[.93,.68,.42],uSand:.6,uHor:.45,uSunAt:[.325,.96],uGlow:.2,uTone:[.70,.40,.20]},on:(t,k)=>({uPlume:[mix(.64,.47,k),mix(.60,.40,k*k),mix(.05,.24,k*k)],uShake:.3+1.6*k*k})},
    {p:'worm-rise',s:9,asp:16/9,at:[[.46,.10],[.46,.16]],ph:[.46,.46],z:[2.1,1.7],push:[0,.10],say:'First the sand moves. Then the light goes.',u:{uDust:[.90,.62,.38],uSand:1,uHor:.14,uTone:[.70,.40,.20]},on:(t,k)=>({uShake:.6+1.2*k})},
    {p:'worm-rise',s:9,asp:16/9,at:[[.44,.22],[.42,.64]],ph:[.44,.36],z:[1.6,1.02],pan:[[-.006,0],[.008,0]],push:[-.03,.22],say:'It is older than anyone who has ever named it.',u:{uDust:[.90,.62,.38],uSand:.85,uHor:.14,uShake:.7,uTone:[.70,.40,.20]}},
    {p:'dunes',s:8,at:[[.5,.5],[.5,.5]],ph:[.5,.5],z:[1,1.1],sp:'worm-mouth',sa:1,say:'Stand still. Let her talk to it.',u:{uDust:[.86,.58,.33],uVoid:1,uSunAt:[.5,.95],uSand:.9,uHor:.5,uTone:[.70,.40,.20]},on:(t,k)=>({uShake:2.2*(1-k)+.4}),fly:(t,k)=>[[.5,mix(.02,.50,ease(clamp(k*1.7))),mix(.70,1.32,ease(clamp(k*1.25))),.05*Math.sin(t*.8),0,1,mix(.62,.08,ease(clamp(k*1.5))),1]]}]}};
export const length=n=>REELS[n].shots.reduce((a,s)=>a+s.s,0);
export const caption=(el,q)=>{const k=q.text+'|'+q.sub;if(el.dataset.k!==k){el.dataset.k=k;el.textContent=q.text;if(q.sub){const s=document.createElement('small');s.textContent=q.sub;el.append(s)}}el.classList.toggle('shout',q.shout)};
export function cinema(calm,gl,prog,paint){
  let P=null;const T={},C={};if(gl)setTimeout(()=>{try{get()}catch(e){console.error(e)}},1800);
  const get=()=>{if(!P){P=prog(CINE);gl.useProgram(P.p);[['tA',0],['tD',1],['tS',2],['tB',3]].forEach(([n,i])=>P.u[n]&&gl.uniform1i(P.u[n][0],i))}return P};
  const load=(n,sprite)=>T[n]??=(()=>{const r={t:null};r.ready=(async()=>{const i=new Image();i.src=`img/${n}.webp`;await i.decode();const t=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!sprite);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);if(sprite)gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,sprite?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);r.t=t})().catch(()=>{r.bad=true;console.warn(`Picture "${n}" is missing.`)});return r})();
  const parts=s=>[load(s.p),load(s.dn??s.p+'-depth'),s.sp?load(s.sp==='ship'?'ship-hull':s.sp,true):null,s.up?load(s.up):null];
  const S={ // where in the cutscene a given second falls
    find(n,t){const L=REELS[n].shots;let i=0;while(i<L.length-1&&t>=L[i].s){t-=L[i].s;i++}return{i,s:L[i],t:Math.min(t,L[i].s),last:i===L.length-1}},
    ask(n){if(gl&&!C[n]){C[n]=true;REELS[n].shots.forEach(parts)}},
    ready:n=>gl&&REELS[n].shots.every(s=>parts(s).every(p=>!p||p.t||p.bad)),
    // lines: [from, to, words, English meaning, shouted]; a shot without them shows its one caption throughout
    say(n,t){const f=S.find(n,t),L=f.s.lines,l=L?(calm?L.at(-1):L.findLast(l=>f.t>=l[0])??L[0]):[0,f.s.s],u=f.t-l[0],d=l[1]-l[0];return{text:l[2]??f.s.say,sub:l[3]??'',shout:l[4]??(!L&&!!f.s.shout),show:calm?1:ease(clamp((u-(l[0]?.1:.9))/.6))*(1-ease(clamp((u-d+.75)/.5)))}},
    // o: ptr, ink, open, bars, hold (keep the last shot from fading out)
    draw(cv,n,sec,time,w,h,o={}){
      if(!gl)return false;const f=S.find(n,sec),s=f.s,x=parts(s);if(!x[0].t||!x[1].t||x[2]&&!x[2].t)return false;const pr=get(),t=calm?s.s*.62:f.t,k=t/s.s,e=.35*ease(k)+.65*k,small=w/h<.9;
      x.forEach((q,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,q?.t??x[0].t)});
      const edge=calm?0:Math.max(f.i||!o.soft?1-ease(clamp(f.t/.55)):0,f.last?(o.hold?0:ease(clamp((f.t-s.s+1.2)/1.1))):ease(clamp((f.t-s.s+.45)/.4))),white=s.white&&!calm?ease(clamp((k-.66)/.34)):0;
      const at=two(s.at,e),A=new Float32Array(20),B=new Float32Array(20);(s.fly?.(t,k,calm?0:time)??[]).slice(0,5).forEach((a,i)=>{A.set(a.slice(0,4),i*4);B.set(a.slice(4),i*4)});if(small)at[0]=mix(s.ph[0],s.ph[1],e);
      paint(cv,pr,{...BASE,uAsp:s.asp??2400/1004,...s.u,...(s.on?.(t,k)),uFocus:at,uZoom:mix(s.z[0],s.z[1],e),uPan:s.pan?two(s.pan,e):[0,0],uPush:s.push?mix(s.push[0],s.push[1],e):0,uSA:s.sa??1,uGrid:s.grid??[1,1],uA:A,uB:B,uPtr:o.ptr??[0,0],uT:calm?20:time%1200,uInk:o.ink??0,uOpen:o.open??1,uBars:small?0:o.bars??1,uFit:small?.62:1,uDim:s.white?(f.i?1-ease(clamp(f.t/.55)):edge*(o.hold?0:0)):edge,uWhite:o.hold?white*.9:white},w,h);return true}};
  return S}

// The full-screen player: play, pause, next shot, and a line that shows how far along it is.
export function player(calm,cin){
  const $=s=>document.querySelector(s),box=$('#reel'),line=box.querySelector('.sub'),bar=box.querySelector('.track'),go=$('#play'),nx=$('#skip');let P={on:false};
  const label=()=>{go.textContent=P.end?'Watch again':P.play?'Pause':'Play';nx.hidden=P.end};
  const toggle=()=>{if(P.end){P.t=0;P.end=false;P.play=true}else P.play=!P.play;label()},next=()=>{if(P.end)return;const f=cin.find(P.n,P.t);if(f.last)P.t=P.len;else P.t+=f.s.s-f.t+.001;P.play=true;label()};
  const wake=()=>P.awake=performance.now();for(const e of['pointermove','pointerdown','keydown'])addEventListener(e,wake,{passive:true});
  go.onclick=toggle;nx.onclick=next;$('#dc').addEventListener('click',()=>{if(P.on)toggle()});
  addEventListener('keydown',e=>{if(!P.on)return;if(e.key==='ArrowRight'){e.preventDefault();next()}if(e.key==='ArrowLeft'){e.preventDefault();const f=cin.find(P.n,P.t);P.t=Math.max(0,P.t-f.t-(f.t<1.2&&f.i?REELS[P.n].shots[f.i-1].s:0));P.end=false;P.play=true;label()}if(e.key===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle()}});
  return{get name(){return P.n},get t(){return P.t},get end(){return P.end},get play(){return P.play},get len(){return P.len},
    open(n){P={on:true,n,t:0,len:length(n),play:true,end:false,px:0,py:0,awake:performance.now()};cin.ask(n);bar.textContent='';for(const s of REELS[n].shots){const i=document.createElement('i');i.style.flexGrow=s.s;bar.append(i)}line.textContent='';delete line.dataset.k;label()},
    close(){P.on=false},
    draw(dt,T,ptr,cv,w,h,open){
      if(!cin.ready(P.n)){box.classList.add('wait');return}box.classList.remove('wait');
      if(P.play&&open&&!document.hidden)P.t+=dt;if(P.t>=P.len){P.t=P.len;P.end=true;if(P.play){P.play=false;label()}}
      P.px+=((ptr.x/innerWidth*2-1)*1.5-P.px)*(1-Math.exp(-dt*2.2));P.py+=((1-ptr.y/innerHeight*2)*1.5-P.py)*(1-Math.exp(-dt*2.2));
      cin.draw(cv,P.n,P.t,T,w,h,{ptr:calm?[0,0]:[P.px,P.py],hold:P.end});
      const s=cin.say(P.n,P.t);caption(line,s);line.style.opacity=(P.end?0:s.show).toFixed(3);
      let a=0;REELS[P.n].shots.forEach((q,i)=>{bar.children[i].style.setProperty('--w',clamp((P.t-a)/q.s)*100+'%');a+=q.s});
      $('#dive').classList.toggle('still',P.play&&performance.now()-P.awake>2600&&!$('#dive .acts').contains(document.activeElement?.matches(':focus-visible')?document.activeElement:null))}}}
