# Sets for the Lisan al-Gaib scene. Run by cinema.py.
def folk(up,seed,n=30):   # one robed person: hood, shoulders, cloth falling to the ground; up: both arms raised
    q=np.random.default_rng(seed);a=np.linspace(0,2*np.pi,n,endpoint=False);prof=[(0,.34),(.35,.315),(.8,.26),(1.15,.25),(1.36,.245),(1.46,.19),(1.52,.125),(1.60,.125),(1.70,.135),(1.79,.11),(1.85,.05),(1.86,.002)]
    P=[]
    for (z0,r0),(z1,r1) in zip(prof,prof[1:]):
        for t in(0,.5):P.append((z0+(z1-z0)*t,r0+(r1-r0)*t))
    P.append(prof[-1]);ph=q.uniform(0,6.28,3);V=[]
    for z,r in P:
        fold=(1-min(z/1.35,1))*.10+.02;rr=r*(1+fold*(np.sin(a*7+ph[0])+.6*np.sin(a*11+ph[1]+z*2)));sq=.72 if z<1.48 else .95;V.append(np.c_[rr*np.cos(a),rr*sq*np.sin(a)-(.03 if z>1.5 else 0),np.full(n,z)])
    V=np.concatenate(V);F=quads(len(P),n,True);VV=[V];FF=[F];b=len(V)
    if up:
        for sd in(-1,1):
            k=9;m=8;t=np.linspace(0,1,k);e=q.uniform(-.06,.06);C=np.stack([sd*(.20+.16*t+.10*np.sin(t*2.4)+e*t),-.10*np.sin(t*2)-.05*t,1.36+.92*t-.10*np.sin(t*3.1)],1);r=.085-.045*t;aa=np.linspace(0,2*np.pi,m,endpoint=False);T=np.concatenate([C[i]+np.c_[r[i]*np.cos(aa),r[i]*np.sin(aa),np.zeros(m)] for i in range(k)]);VV.append(T);FF.append(quads(k,m,True)+b);b+=len(T)
    me=mesh('folk',np.concatenate(VV),np.concatenate(FF));d=me.data;bpy.data.objects.remove(me);return d
def robes():return [rough('robe%d'%i,c1,c2,3,.92,.4,.02,fine=60) for i,(c1,c2) in enumerate((((.07,.050,.034),(.17,.125,.085)),((.12,.090,.062),(.27,.205,.140)),((.045,.036,.030),(.10,.080,.064)),((.17,.140,.105),(.34,.285,.215))))]
def crowd(spots,up,face=None,low=1.):
    M_=robes();P=[]
    for i in range(12):me=folk(up,i);me.materials.append(M_[i%4]);P.append(me)
    q=random.Random(21)
    for x,y,z in spots:
        o=link(bpy.data.objects.new('p',q.choice(P)));s=q.uniform(.90,1.06);o.location=(x,y,z);o.scale=(s*q.uniform(.92,1.12),s,s*low*q.uniform(.93,1.05));yaw=math.atan2(face[0]-x,-(face[1]-y)) if face else 0;o.rotation_euler=(q.uniform(-.05,.05),q.uniform(-.04,.04),yaw+q.uniform(-.25,.25))
def beam(loc,ta,e,ang,rad=.4,c=(1,.90,.76)):
    L=bpy.data.lights.new('sp','SPOT');L.energy=e;L.spot_size=ang;L.spot_blend=.6;L.shadow_soft_size=rad;L.color=c;o=link(bpy.data.objects.new('sp',L));o.location=loc;o.rotation_euler=(Vector(ta)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
def bearer(x,y,e,gain=(.8,.8,.8)):   # the lamp-bearer, with a real light where his lamp is
    o=standee('lamp',picmat(Mat('pic'),gain),2);o.location=(x,y,0);o.name='man';L=bpy.data.lights.new('lampl','POINT');L.energy=e;L.color=(1,.62,.26);L.shadow_soft_size=.08;l=link(bpy.data.objects.new('lampl',L));l.location=(x+(562*2-788)/719.1,y-.12,(1700-90*2)/719.1)
    k=Mat('glow');em=k.n('ShaderNodeEmission');em.inputs[0].default_value=(1,.60,.24,1);em.inputs[1].default_value=9;k.l(em.outputs[0],k.out.inputs[0]);bpy.ops.mesh.primitive_uv_sphere_add(radius=.026,location=(l.location.x,y-.03,l.location.z));g=bpy.context.object;g.data.materials.append(k.m);g.name='mangl';return [o,l,g]
def tube(n,P,R_,mat,m=14):   # a limb or a pole along a line of points
    P=np.array(P,float);V=[];a=np.linspace(0,2*np.pi,m,endpoint=False)
    for i in range(len(P)):
        d=P[min(i+1,len(P)-1)]-P[max(i-1,0)];d/=np.linalg.norm(d);u=np.cross(d,(0,1,.01));u/=np.linalg.norm(u);v=np.cross(d,u);V.append(P[i]+R_[i]*(np.cos(a)[:,None]*u+np.sin(a)[:,None]*v))
    return mesh(n,np.concatenate(V),quads(len(P),m,True),mat)
def keeper(x,y):   # the old record-keeper: broad, bare-headed, a slate mantle, a staff hung with strips of pages
    A=lambda P:[(x+a,y+b,c) for a,b,c in P];cl=rough('kcl',(.030,.045,.055),(.085,.115,.130),4,.9,.5,.02,fine=70);ma_=rough('kma',(.10,.045,.028),(.22,.10,.06),5,.92,.5,.02,fine=80);sk=rough('ksk',(.16,.085,.050),(.27,.155,.095),8,.55,.2,.004,fine=60);wd=rough('kwd',(.05,.03,.018),(.13,.08,.045),9,.7,.4,.01,fine=60);pg=rough('kpg',(.42,.35,.24),(.62,.54,.40),9,.9,.2,.004,fine=60)
    hw=rough('khw',(.10,.085,.065),(.24,.205,.155),6,.95,.6,.01,fine=90);n=360;a=np.linspace(0,2*np.pi,n,endpoint=False)
    def turn(nm,prof,mat,f,k,sq):
        z=np.linspace(0,1,60);pz=np.interp(z,np.linspace(0,1,len(prof)),[q[0] for q in prof]);pr=np.interp(z,np.linspace(0,1,len(prof)),[q[1] for q in prof]);V=[]
        for zz,rr in zip(pz,pr):
            w=rr*(1+f*(1.15-.5*zz)*(np.sin(a*k+zz*1.3+.6*np.sin(a*3+zz*4))+.6*np.sin(a*(k*2+1)-zz*2)+.35*np.sin(a*(k*4+3)+zz*5)));V.append(np.c_[x+w*np.cos(a),y+w*sq*np.sin(a),np.full(n,zz)])
        return mesh(nm,np.concatenate(V),quads(60,n,True),mat)
    turn('eld',[(0,.42),(.4,.38),(.8,.35),(1.1,.35),(1.4,.32),(1.52,.14)],cl,.05,9,.68);turn('eld',[(.86,.47),(1.08,.44),(1.28,.40),(1.44,.33),(1.52,.23),(1.58,.13),(1.60,.10)],ma_,.035,11,.72)
    tube('eld',A([(0,0,1.50),(0,.01,1.66)]),[.075,.07],sk)
    u,v=np.meshgrid(np.linspace(0,np.pi,40),np.linspace(0,2*np.pi,48,endpoint=False),indexing='ij');mesh('eld',np.stack([x+.082*np.sin(u)*np.cos(v),y+.02+.103*np.sin(u)*np.sin(v),1.765+.125*np.cos(u)],-1).reshape(-1,3),quads(40,48,True),sk)
    for sd in(-1,1):tube('eld',A([(sd*.080,.03,1.725),(sd*.092,.02,1.76),(sd*.086,.02,1.795)]),[.010,.020,.010],sk,8)
    tube('eld',[(x+.20+.32*math.sin(tt*1.57),y+.02+.18*tt,1.40-.13*math.sin(tt*3.14)*(1-tt)*1.3+.27*tt**2.2) for tt in np.linspace(0,1,40)],[.125-.045*tt+.007*math.sin(tt*34)+.004*math.sin(tt*71) for tt in np.linspace(0,1,40)],cl,40);tube('eld',A([(.52,.20,1.64),(.52,.21,1.72),(.52,.21,1.80)]),[.040,.048,.036],sk)
    tube('eld',A([(.50,.24,-.0),(.52,.24,1.2),(.535,.24,2.62)]),[.019,.018,.015],wd);tube('eld',A([(.30,.24,2.50),(.535,.24,2.56),(.78,.24,2.50)]),[.010,.014,.010],wd,8)
    aa=np.linspace(0,2*np.pi,90)   # headcloth wound in bands, its tail down his back, and a heavy scarf
    for i in range(7):
        k=i/6;R_=.112*math.sqrt(max(1-(k*.98)**2.6,.02))+.006;t_=.10*math.sin(i*2.1);tube('eld',[(x+R_*math.cos(b),y+.015+R_*1.16*math.sin(b),1.775+k*.115+t_*.12*math.cos(b+i)) for b in aa],[.024]*90,hw,10)
    for i in range(4):tube('eld',[(x+(.125+.022*i)*math.cos(b),y+(.115+.018*i)*math.sin(b),1.625-i*.036+.012*math.sin(b*3+i*2)) for b in aa],[.034]*90,hw,10)
    t=np.linspace(0,1,40);V=[]
    for tt in t:
        for e in np.linspace(-1,1,9):V.append((x+.05+.03*math.sin(tt*4)+e*(.030+.035*tt),y-.125-.10*min(tt*2.2,1)-.13*tt+.014*math.cos(e*7),1.80-.62*tt))
    mesh('eld',V,quads(40,9),hw)
    q=random.Random(8)
    for i in range(9):
        px=.32+i*.055;l=q.uniform(.28,.58);t=np.linspace(0,1,14);V=[]
        for tt in t:
            for e in(-1,1):V.append((x+px+e*.019+.05*tt*tt,y+.24+.035*math.sin(tt*5+i)+e*.006,2.50-l*tt))
        mesh('eld',V,[(2*j,2*j+1,2*j+3,2*j+2) for j in range(13)],pg)
def stonewall(X,Z,seed,am=9):return am*(fb(X*.035+60,Z*.030+60,7,seed,True)-.5)+am*.9*(fb(X*.012+60,Z*.012+60,4,seed+9)-.5)
def lantern(x,y,z,s,e):   # a six-sided lamp with a ring, really lit
    fr=rough('lfr',(.035,.024,.016),(.11,.075,.045),30,.45,.4,.002,fine=200);k=Mat('lgl');em=k.n('ShaderNodeEmission');em.inputs[0].default_value=(1,.58,.22,1);em.inputs[1].default_value=3.6;k.l(em.outputs[0],k.out.inputs[0])
    def lathe(nm,prof,mat,m=6,sm=False):
        a=np.linspace(0,2*np.pi,m,endpoint=False)+.3;V=np.concatenate([np.c_[x+s*r*np.cos(a),y+s*r*np.sin(a),np.full(m,z+s*h)] for h,r in prof]);return mesh(nm,V,quads(len(prof),m,True),mat,sm)
    lathe('ln',[(0,0.001),(0,.62),(.10,.62),(.14,.50),(.14,.001)],fr);lathe('ln',[(1.22,.001),(1.22,.58),(1.30,.60),(1.52,.22),(1.60,.20),(1.62,.001)],fr);lathe('skipg',[(.16,.001),(.16,.40),(1.20,.46),(1.20,.001)],k.m)
    for i in range(6):
        t=i*math.pi/3+.3;tube('ln',[(x+s*.49*math.cos(t),y+s*.49*math.sin(t),z+s*.10),(x+s*.54*math.cos(t),y+s*.54*math.sin(t),z+s*1.26)],[s*.035]*2,fr,8)
    a=np.linspace(0,2*np.pi,30);tube('ln',[(x+s*.17*math.cos(b),y,z+s*(1.78+.17*math.sin(b))) for b in a],[s*.028]*30,fr,8)
    L=bpy.data.lights.new('lampl','POINT');L.energy=e;L.color=(1,.62,.26);L.shadow_soft_size=s*.3;l=link(bpy.data.objects.new('lampl',L));l.location=(x,y,z+s*.7);bpy.data.objects
    for o in col.objects:
        if o.name.startswith('skipg'):o.visible_shadow=False
clear();rock=rough('rockw',(.050,.043,.036),(.16,.135,.110),.12,.93,.9,.35,fine=1.6);conc=rough('conc',(.24,.205,.165),(.40,.350,.285),.16,.9,.35,.06,(1,1,.25),fine=3)
if J=='gate':
    x=np.linspace(-110,110,900);z=np.linspace(-2,95,480);X,Z=np.meshgrid(x,z);Y=60-stonewall(X,Z,120,15)+.10*Z;q_=np.abs(X)<18;Y=np.where(q_,74,Y);mesh('wall',np.stack([X,Y,Z],-1).reshape(-1,3),quads(480,900),rock)
    def pr(p0,p1):mesh('pyl',[*p0,*p1],[(0,1,2,3),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],conc,False)
    for sd in(-1,1):pr([(sd*12,50,-1),(sd*25,50,-1),(sd*25,76,-1),(sd*12,76,-1)],[(sd*13.5,56,92),(sd*20,56,92),(sd*20,76,92),(sd*13.5,76,92)])
    dark=rough('door',(.030,.027,.024),(.075,.067,.058),.10,.8,.5,.1,(1,1,.2),fine=1.);mesh('door',[(-13,70,-1),(13,70,-1),(13,70,95),(-13,70,95)],[(0,1,2,3)],dark,False)
    for i in range(1,8):mesh('rib',[(-13,69.4,i*12),(13,69.4,i*12),(13,69.4,i*12+.7),(-13,69.4,i*12+.7)],[(0,1,2,3)],conc,False)
    x=np.linspace(-120,120,700);y=np.linspace(-6,80,500);X,Y=np.meshgrid(x,y);field(X,Y,.5*(fb(X*.10+60,Y*.10+60,6,130)-.5),rough('floor',(.14,.115,.09),(.27,.225,.175),.25,.95,.8,.12,fine=2.5))
    sp=[(NR.uniform(-62,62),44-abs(NR.normal(0,3.4)),0) for _ in range(1500)];crowd(sp,False,(0,-200))
    sun((-.72,-.30,.52),4.2,(1,.86,.68),.03);world((.42,.44,.46),.22);fogbox((0,40,20),(240,96,44),.0016,(1,.90,.76),.4);fogbox((0,38,3),(230,50,7),.030,(1,.90,.76),.3,.45,.09)
    look((0,-26,2.2),(0,44,13.5),30,WD*SC,HT*SC);shoot(OUT+'/gate.png',SP);dep(OUT+'/gate-depth.png',18,110)
if J in('hall','crowd','close','keeper','aisle','judge','lamp'):
    # one round cavern, cut from the rock: a sunken floor, rings of people, light falling through the roof
    a=np.linspace(0,2*np.pi,1100);z=np.linspace(-3,62,300);Aa,Z=np.meshgrid(a,z);r=66-22*sat((Z-18)/44)**2-stonewall(Aa*62,Z,140,9);mesh('cave',np.stack([r*np.sin(Aa),r*np.cos(Aa),Z],-1).reshape(-1,3),quads(300,1100),rock)
    for i in range(14):
        t=2*math.pi*(i+.5)/14;c_,s_=math.cos(t),math.sin(t);w=2.6;q=lambda r_,u_,z_:(r_*s_+u_*c_,r_*c_-u_*s_,z_);mesh('pil',[q(58,-w,-3),q(58,w,-3),q(66,w,-3),q(66,-w,-3),q(47,-w*.7,60),q(47,w*.7,60),q(60,w*.7,60),q(60,-w*.7,60)],[(0,1,5,4),(1,2,6,5),(3,0,4,7)],conc,False)
    u=np.linspace(-70,70,500);X,Y=np.meshgrid(u,u);rr=np.hypot(X,Y);step=np.floor(sat((rr-17)/45)*11)*.62;field(X,Y,step+.05*fb(X*.6+90,Y*.6+90,4,150),rough('sandf',(.13,.100,.070),(.25,.195,.140),.4,.95,.5,.05,fine=5))
    ht=lambda x,y:float(np.floor(min(max((math.hypot(x,y)-17)/45,0),1)*11)*.62);sp=[];q=random.Random(5);aisle=lambda x,y:abs(x)<2.3 and y<0
    rad=11.2
    while rad<57:
        n=int(2*math.pi*rad/.86)
        for i in range(n):
            t=(i+q.uniform(-.3,.3))/n*2*math.pi;r_=rad+q.uniform(-.25,.25);x,y=r_*math.sin(t),r_*math.cos(t)
            if not aisle(x,y):sp.append((x,y,ht(x,y)))
        rad+=.98 if rad<30 else 1.12
    print('people',len(sp));sp=[p for p in sp if J in('hall','aisle') or p[1]>-8.5]
    for lx,ly in((0,1),):beam((lx-13,ly+9,72),(lx,ly,0),1.2e5 if J=='lamp' else 1.5e6,.235,.3)
    beam((26,30,70),(20,18,0),3.2e5,.20,.3);beam((-34,14,70),(-26,20,0),2.6e5,.18,.3);area((0,0,58),(0,0,0),34,34,21000,(.86,.80,.74))
    fogbox((0,0,29),(130,130,60),.0052,(1,.90,.76),.35)
    world((.10,.085,.07),.16)
    for state in((True,) if J=='keeper' else (False,True)):
        for o in [o for o in col.objects if o.name.startswith('p') and not o.name.startswith('pil')]:bpy.data.objects.remove(o)
        crowd(sp,state,(0,-25) if J=='aisle' else (0,0),1. if state or J in('aisle','judge') else .60);n=J+('-up' if state else '')
        if J=='close':   # just behind him, the crowd out of focus beyond
            if state:break
            bearer(-.25,.4,16);area((-2.6,-1.2,3.2),(-.2,.4,1.4),.8,1.1,34,(1,.86,.66))
            look((.30,-3.0,1.62),(.22,9,2.55),30,WD*SC,HT*SC);cam.dof.use_dof=True;cam.dof.focus_distance=3.4;cam.dof.aperture_fstop=.8;shoot(OUT+'/close.png',SP);cam.dof.use_dof=False;dep(OUT+'/close-depth.png',2,60);break
        if J=='aisle':   # walking in behind him: the whole hall has turned to look
            if state:break
            h_=ht(0,-27.5);bearer(0,-27.5,26);bpy.data.objects['man'].location.z=h_
            for o in col.objects:
                if o.name.startswith(('lampl','mangl')):o.location.z+=h_
            area((-3.2,-31,h_+4.5),(0,-27.5,h_+1.2),.6,.6,9,(1,.84,.62))
            look((.55,-34.2,ht(0,-34.2)+1.15),(-.10,-10,3.3),32,WD*SC,HT*SC);cam.dof.use_dof=True;cam.dof.focus_distance=7.5;cam.dof.aperture_fstop=1.2;shoot(OUT+'/aisle.png',SP);cam.dof.use_dof=False;dep(OUT+'/aisle-depth.png',4,80);break
        if J=='judge':   # the old keeper plants his staff in the way
            if state:break
            bearer(-.55,-4.2,34);keeper(-1.30,-13.2)
            for o in col.objects:
                if o.name.startswith('eld'):o.scale.x=-1
            area((3.6,-14.2,3.6),(1.2,-13.2,1.6),1.0,1.6,46,(1,.78,.52));area((-1.6,-11.2,3.2),(1.1,-13.2,1.7),1.,1.4,26,(.74,.82,1.))
            look((-.05,-16.9,1.62),(-.25,0,2.45),30,WD*SC,HT*SC);cam.dof.use_dof=True;cam.dof.focus_distance=3.9;cam.dof.aperture_fstop=2.2;shoot(OUT+'/judge.png',SP);cam.dof.use_dof=False;dep(OUT+'/judge-depth.png',2,60);break
        if J=='lamp':   # he has set it down and gone; his footprints lead away
            if state:break
            for o in [o for o in col.objects if o.name.startswith('land')]:bpy.data.objects.remove(o)
            u=np.linspace(-26,26,1500);v=np.linspace(-9,24,1100);X,Y=np.meshgrid(u,v);Z=.05*fb(X*.6+90,Y*.6+90,4,150)+.012*fb(X*6+90,Y*6+90,4,151)
            for i in range(26):
                t=i/25;px=-.75+5.7*t**1.25+(.11 if i%2 else -.11);py=-2.7+13.5*t;g=np.exp(-(((X-px)/.085)**2+((Y-py)/.19)**2)**2);Z=Z-.10*g+.035*np.exp(-((((X-px)/.135)**2+((Y-py)/.26)**2)-1)**2*4)
            field(X,Y,Z,rough('sandl',(.15,.115,.080),(.29,.225,.160),.4,.95,.5,.012,fine=40))
            lantern(-1.15,-3.3,.03,.27,26);area((-10,-1.5,1.5),(1,0,0),5,.7,520,(1,.84,.62));o=standee('gone',picmat(Mat('pic'),(.8,.8,.8)),2);o.location=(2.25,5.4,0);o.name='gone'
            look((-.35,-8.9,1.20),(.30,3,.66),30,WD*SC,HT*SC);cam.dof.use_dof=True;cam.dof.focus_distance=5.7;cam.dof.aperture_fstop=2.4;shoot(OUT+'/lamp.png',SP);cam.dof.use_dof=False;dep(OUT+'/lamp-depth.png',2,50);break
        if J=='hall':
            if state:break
            look((3.5,-47,27),(0,4,2.5),25,WD*SC,HT*SC);shoot(OUT+'/hall.png',SP);dep(OUT+'/hall-depth.png',14,120)
        elif J=='keeper':   # over the old man's shoulder, every hand up, the lamp in the middle
            bearer(0,.6,60);keeper(-1.15,-13.2);area((-3.4,-14.2,3.6),(-1.1,-13.2,1.6),1.0,20,30,(1,.80,.56));area((2.2,-11.4,3.4),(-1.1,-13.2,1.7),1.,34,30,(1,.86,.66))
            look((.10,-16.7,1.72),(.35,0,2.75),30,WD*SC,HT*SC);cam.dof.use_dof=True;cam.dof.focus_distance=3.9;cam.dof.aperture_fstop=1.6;shoot(OUT+'/elder.png',SP);cam.dof.use_dof=False;dep(OUT+'/elder-depth.png',2,60)
        else:   # from among them, looking at the light
            man=bearer(0,.6,60);look((1.0,-19.6,3.15),(0,6,5.0),30,WD*SC,HT*SC);shoot(OUT+'/'+n+'.png',SP)
            if state:dep(OUT+'/crowd-depth.png',2,80)
            for o in man:bpy.data.objects.remove(o)

def carved(w,h,rows,fresh,seed,res): # the letters come from glyphs.py; stone cut with rows of script; one row newer than the rest. gives height and how fresh the cut is
    A_=np.load(os.path.join(HERE,'out','glyphs-%d.npy'%seed));yy,xx=np.mgrid[0:res[1],0:res[0]];row=np.floor(yy/(res[1]/rows)).astype(int);new=row==fresh;X=xx/res[0]*w;Z=yy/res[1]*h
    wear=np.clip(fb(X*.7+40,Z*.7+40,6,seed+4)*1.7-.35,0,1);dep_=(1-A_)*np.where(new,1.,.35+.55*wear);return X,Z,dep_,(1-A_)*new,new,wear
def vmat(name,ro=.9):   # stone coloured point by point
    k=Mat(name);b=k.n('ShaderNodeBsdfPrincipled');a=k.n('ShaderNodeAttribute');a.attribute_name='Pic';k.l(a.outputs['Color'],b.inputs['Base Color']);b.inputs['Roughness'].default_value=ro;g=k.n('ShaderNodeNewGeometry');n=k.n('ShaderNodeTexNoise');n.inputs['Scale'].default_value=14;n.inputs['Detail'].default_value=8;k.l(g.outputs['Position'],n.inputs['Vector']);u=k.n('ShaderNodeBump');u.inputs['Strength'].default_value=.35;u.inputs['Distance'].default_value=.02;k.l(n.outputs[0],u.inputs['Height']);k.l(u.outputs[0],b.inputs['Normal']);k.l(b.outputs[0],k.out.inputs[0]);return k.m
def stonefield(P,rgb,mat):
    o=mesh('law',P.reshape(-1,3),quads(*P.shape[:2]),mat);o['gw']=P.shape[1];at=o.data.attributes.new('Pic','FLOAT_COLOR','POINT');at.data.foreach_set('color',np.c_[rgb.reshape(-1,3),np.ones(rgb.shape[0]*rgb.shape[1])].astype('f4').ravel());return o
if J=='wall':   # the law, cut into the back wall of the hall, and one man with a lamp under it
    w,h=40.,17.;rx,rz=2600,1105;X,Z,dp,fr,new,wear=carved(w,h,11,9,31,(rx,rz));Z=h-Z;big=fb(X*.22+60,Z*.22+60,6,77,True);Y=12+.55*(big-.5)+.20*dp-.05*fb(X*2+60,Z*2+60,4,78)+np.where(new,0,.0)
    base=np.array([.150,.120,.090])*(.55+.9*fb(X*.5+60,Z*.9+60,6,79))[...,None];dark=base*(1-.62*np.clip(dp,0,1))[...,None];pale=np.array([.92,.80,.60]);f=np.clip(fr*1.6,0,1)[...,None];rgb=dark*(1-f)+pale*f
    stonefield(np.stack([X-w/2,Y,Z],-1),rgb,vmat('lawm'))
    u=np.linspace(-30,30,900);v=np.linspace(-14,13,500);Xg,Yg=np.meshgrid(u,v);field(Xg,Yg,.06*fb(Xg*.6+90,Yg*.6+90,4,150),rough('sandf',(.13,.100,.070),(.25,.195,.140),.4,.95,.5,.05,fine=5))
    q=random.Random(9);sp=[(x+q.uniform(-.25,.25),-5.6-r*.9+q.uniform(-.2,.2),-.42-r*.02) for r in range(3) for x in np.arange(-9,9.1,.82) if abs(x-.35)>1.35+.25*r];crowd(sp,False,(0,12),1.)
    bearer(0,10.5,260);area((0,-2,21),(0,12,9),16,5,1900,(.66,.78,1.));area((0,4,2.0),(0,12,2.3),16,1.0,260,(1,.72,.42));beam((-13,-4,24),(-3,12,7),3.0e4,.55,.5,(.72,.82,1.));world((.08,.09,.11),.18);fogbox((0,2,9),(60,30,18),.010,(.92,.92,1.),.35)
    look((.25,-12.2,1.75),(.1,12,4.6),31,WD*SC,HT*SC);shoot(OUT+'/wall.png',SP);dep(OUT+'/wall-depth.png',5,28)
if J=='cut':   # close enough to see that one line is newer than the others
    w,h=2.6,1.088;rx,rz=2900,1213;X,Z,dp,fr,new,wear=carved(w,h,3,1,58,(rx,rz));Z=h-Z;Y=.030*(fb(X*3.2+60,Z*3.2+60,7,91,True)-.5)+.034*np.where(new,dp,dp*.62)+.006*fb(X*30+60,Z*30+60,4,92)
    n_=fb(X*5+60,Z*7+60,6,93);base=np.array([.20,.155,.110])*(.40+1.1*n_)[...,None];dark=base*(1-.58*np.clip(dp,0,1))[...,None];sandy=(np.clip(dp,0,1)*(~new)*np.clip(wear*1.5-.4,0,1))[...,None]*.6;dark=dark*(1-sandy)+np.array([.26,.19,.125])*sandy
    f=np.clip(fr*1.25,0,1)[...,None];pale=np.array([.80,.70,.54])*(.8+.35*fb(X*22+60,Z*22+60,4,94))[...,None];rgb=dark*(1-f)+pale*f
    chip=np.clip(fb(X*26+60,Z*26+60,4,97)*3.2-1.9,0,1)*np.exp(-((Z-(h/3+.02))/.045)**2);rgb=rgb*(1-.8*chip[...,None])+pale*.8*chip[...,None];stonefield(np.stack([X-w/2,Y,Z-h/2],-1),rgb,vmat('cutm',.95))
    beam((-1.45,-.75,.34),(.15,0,-.02),46,1.5,.05,(1,.68,.36));area((-.2,-1.9,.5),(0,0,0),.6,.4,9,(1,.90,.76));area((1.6,-1.0,1.0),(0,0,0),.5,.5,4,(.50,.68,1.));world((.05,.06,.08),.25)
    look((-.05,-1.75,-.05),(.02,0,0),36,WD*SC,HT*SC);cam.dof.use_dof=True;cam.dof.focus_distance=1.75;cam.dof.aperture_fstop=2.8;shoot(OUT+'/cut.png',SP);cam.dof.use_dof=False;dep(OUT+'/cut-depth.png',1.65,1.85)
