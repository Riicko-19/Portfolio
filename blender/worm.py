# The great worm, three ways. blender -b --factory-startup -P worm.py -- outdir scale samples job,job   jobs: rise mouth back
import os,sys
A=sys.argv[sys.argv.index('--')+1:];OUT,SC,SP,JOBS=A[0],float(A[1]),int(A[2]),A[3].split(',')
HERE=os.path.dirname(os.path.abspath(__file__));exec(open(os.path.join(HERE,'common3.py')).read())
R=random.Random(9);NR=np.random.default_rng(9)
# smooth value noise on arrays, wrapping around the body
def vn(x,y,wx,seed):
    G=np.random.default_rng(seed).random((512,wx));xi=np.floor(x).astype(int);yi=np.floor(y).astype(int);fx=x-xi;fy=y-yi;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);g=lambda a,b:G[b%512,a%wx]
    return (g(xi,yi)*(1-fx)+g(xi+1,yi)*fx)*(1-fy)+(g(xi,yi+1)*(1-fx)+g(xi+1,yi+1)*fx)*fy
def frames(P):
    T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];up=np.array([1.,0,0]) if abs(T[0][0])<.9 else np.array([0,1.,0]);N=[];n=np.cross(T[0],up);n/=np.linalg.norm(n)
    for t in T:n=n-t*(n@t);n/=np.linalg.norm(n);N.append(n)
    N=np.array(N);return T,N,np.cross(T,N)
def worm(P,rad,mat,seg=1.15,na=720,lip=True,rg=.75,pg=.55,flip=False):
    """P: points down the middle, head first. rad: radius."""
    T,N,B=frames(P);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];a=np.linspace(0,2*np.pi,na,endpoint=False)
    Aa,D=np.meshgrid(a,d);ua=Aa/(2*np.pi)
    w=D/seg+.22*(vn(ua*9,D/seg*.5,9,1)-.5)+.10*(vn(ua*31,D/seg*.8,31,2)-.5);f=w-np.floor(w);k=np.floor(w)
    fr=1-f if flip else f;ring=(1-fr)**.55*.085-.11*np.exp(-(fr/.055)**2)                                   # each ring overlaps the next
    pl=np.zeros_like(D)
    for m,s in((26,.05),(60,.03)):                                                 # rings are broken into rough plates
        q=ua*m+.37*k*1.7+.6*(vn(ua*m*.5,k*3.1+f,max(1,m//2),3)-.5);g=np.abs(q-np.floor(q)-.5)*2;pl-=s*np.exp(-((1-g)/.10)**2)
    rock=.10*(vn(ua*14,D/seg*1.1,14,5)-.5)+.055*(vn(ua*48,D/seg*3.7,48,6)-.5)+.028*(vn(ua*150,D/seg*12,150,7)-.5)+.014*(vn(ua*420,D/seg*33,420,8)-.5)
    r=rad*(1+ring*rg+pl*pg+rock*.62)
    if lip:
        s=np.clip(D/(rad*1.05),0,1);r*=.80+.20*np.sqrt(np.clip(1-(1-s)**2,0,1))
        lobe=.5+.5*np.cos(3*Aa+.5);r*=1-.06*lobe*np.exp(-(D/(rad*.35))**2)
    V=P[:,None]+(N[:,None]*np.cos(a)[None,:,None]+B[:,None]*np.sin(a)[None,:,None])*r[...,None]
    o=mesh('worm',V.reshape(-1,3),quads(len(P),na,True),mat);return T[0],N[0],B[0],P[0],r[0],a
def mouth(T,N,B,c,rl,a,rad,skin,teeth,dark,count=5200):
    # inner lip and throat; T points from the mouth down into the body
    na=len(a);prof=[(0,1.),(-.030,.985),(-.036,.955),(.00,.915),(.10,.885),(.40,.84),(1.0,.76),(2.2,.5),(3.4,.12),(3.5,.0005)]
    V=[c+T*z*rad+(N*math.cos(t)+B*math.sin(t))*rl[i]*q*(1+(.02*math.sin(37*t)+.012*math.sin(91*t+1))*(q<1)) for z,q in prof for i,t in enumerate(a)];mesh('gullet',V,quads(len(prof),na,True),dark)
    VV=[];FF=[];ns=9;nk=5
    for j in range(count):     # long fine teeth, like a whale's, all leaning to the middle
        lay=j%6;t=R.uniform(0,2*math.pi);i=int(t/(2*math.pi)*na)%na;z0=.01+lay*.085+R.uniform(-.03,.03);q0=.925-.035*lay;L=(.60+.13*lay/5+R.uniform(-.13,.07))*(.92+.08*math.sin(3*t));lean=.10+.085*lay+R.uniform(-.03,.04);w0=R.uniform(.0055,.0105)
        rd=N*math.cos(t)+B*math.sin(t);tn=-N*math.sin(t)+B*math.cos(t);dt=R.uniform(-.05,.05);b=len(VV)
        for u in range(ns):
            s=u/(ns-1);p=c+rd*rl[i]*(q0-L*s*(1-.10*s))+T*rad*(z0+lean*s+.10*s*s-.13*s*(1-s))+tn*rad*(dt*s*s+.012*math.sin(s*6+j));w=rad*w0*(1-s)**.7+rad*.0006
            for m in range(nk):h=2*math.pi*m/nk;VV.append(p+tn*w*math.cos(h)+T*w*1.7*math.sin(h))
        for u in range(ns-1):
            for m in range(nk):FF.append((b+u*nk+m,b+u*nk+(m+1)%nk,b+(u+1)*nk+(m+1)%nk,b+(u+1)*nk+m))
    mesh('teeth',VV,FF,teeth)
hide=rough('hide',(.050,.030,.019),(.235,.150,.092),.55,.88,.75,.10,(1,1,1),fine=5)
hidefine=rough('hidefine',(.050,.030,.019),(.260,.165,.100),1.6,.86,.8,.05,fine=16)
bone=rough('bone',(.20,.135,.080),(.62,.47,.31),1.4,.42,.3,.02,fine=20)
gum=rough('gum',(.010,.004,.003),(.055,.022,.014),1.2,.55,.6,.05,fine=9)
sandm=rough('sand',(.42,.245,.125),(.56,.345,.185),.05,.95,.35,.05,(1,1.6,1),fine=2.4)
def bez(pts,n):
    pts=np.array(pts,float);t=np.linspace(0,1,n)[:,None];Q=[pts]*1;P=[np.repeat(p[None],n,0) for p in pts]
    while len(P)>1:P=[a*(1-t)+b*t for a,b in zip(P,P[1:])]
    return P[0]
def even(P,n):
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];s=np.linspace(0,d[-1],n);return np.stack([np.interp(s,d,P[:,i]) for i in range(3)],1)
for J in JOBS:
    for o in list(col.objects):
        if o is not co:bpy.data.objects.remove(o)
    if J=='mouth':
        P=np.stack([np.zeros(700),np.linspace(0,16,700),-.012*np.linspace(0,16,700)**2],1)
        T,N,B,c,rl,a=worm(P,5,hidefine,seg=1.5,na=1100);mouth(T,N,B,c,rl,a,5,hidefine,bone,gum,6500)
        sun((-.55,-.62,.62),4.6,(1,.80,.55),.02);area((9,-6,-6),(0,0,0),8,8,900,(1,.55,.28));area((0,-9,9),(0,2,0),5,5,500,(.7,.8,1));world((.35,.27,.20),.35)
        look((0,-21,-1.2),(0,0,-.15),50,1500*SC,1500*SC);cam.lens=70;shoot(OUT+'/worm-mouth.png',SP,True)
    if J=='back':          # what a rider sees: the rings running away to the head
        P=even(np.array([(1.1*math.sin(s*.045)*min(1,s/25),s,-.0009*s*s+.5*math.sin(s*.075)) for s in np.linspace(95,-9,900)]),2600)
        worm(P,7.5,hidefine,seg=2.7,na=1000,rg=1.7,pg=.38,flip=True)
        sun((.72,.55,.42),5.0,(1,.76,.48),.01);area((-14,-4,14),(0,14,4),10,10,1500,(.75,.82,1));world((.62,.46,.32),.75)
        look((0,-7,10.9),(0,22,6.6),21,2400*SC,1200*SC);shoot(OUT+'/worm-back.png',SP,True)
    if J=='rise':
        P=even(bez([(-9.5,8,20),(-3,20,34),(9,34,36),(18,46,8),(20,52,-22)],900),2600)
        T,N,B,c,rl,a=worm(P,8.6,hide,seg=2.1,na=1100);mouth(T,N,B,c,rl,a,8.6,hide,bone,gum,6000)
        n=520;x=np.linspace(-150,150,n);y=np.concatenate([np.linspace(-34,60,360),np.linspace(60.5,420,240)]);X,Y=np.meshgrid(x,y)
        Z=1.1*np.sin(X*.045+Y*.03+.6)+3.2*vn(X*.020+40,Y*.022+40,400,11)*np.clip((Y+8)/30,0,1)+.55*vn(X*.11+40,Y*.10+40,400,12)
        cr=np.abs(((X*.35+Y*1.0+6*vn(X*.06+40,Y*.05+40,400,13))*.9)%2-1);Z+=.05*cr*np.clip(1-(Y+34)/60,0,1)
        dd=np.hypot(X-18.8,Y-47);Z+=6.0*np.exp(-((dd-14)/6.5)**2)*(.7+.6*vn(X*.12+40,Y*.12+40,400,14))+(9*np.clip((Y-90)/200,0,1))*vn(X*.012+40,Y*.02+40,400,15)
        ridge=np.exp(-((Y+9.3+.10*X)/2.6)**2)*(1.25+.02*X);Z+=ridge
        mesh('sand',np.stack([X,Y,Z],-1).reshape(-1,3),quads(len(y),n),sandm)
        gz=lambda px,py:float(Z[np.abs(y-py).argmin(),np.abs(x-px).argmin()])
        # the one who stands their ground: the supplied figure with two hooks
        exec(open(os.path.join(HERE,'standee.py'),encoding='utf-8').read());fx,fy=2.6,-9.5;g=gz(fx,fy);o=standee('hooks',picmat(Mat('pic'),(.55,.50,.46)),2,1,False,.04);o.location=(fx,fy,g);o.rotation_euler=(0,0,.03)
        sun((.62,.42,.40),6.4,(1,.70,.40),.012);area((-40,-30,40),(0,20,10),40,40,9000,(.8,.7,.65))
        world((.74,.47,.27),.50)
        fogbox((12,150,26),(340,390,80),.0024,(1,.80,.58),.6);fogbox((18,44,9),(84,50,24),.12,(1,.80,.58),.45,.47,.085)
        look((3.6,-30.5,g+.35),(3.6,8,15.2),25,2560*SC,1440*SC)
        shoot(OUT+'/worm-rise.png',SP);depth(OUT+'/worm-rise-depth.png',9,75)
