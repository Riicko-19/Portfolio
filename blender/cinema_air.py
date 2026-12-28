# Sets for the ornithopter scene. Run by cinema.py.
def thopter(phase,rear=False):
    """phase 0..1: where the wings are in their beat. Dragonfly body, blunt armoured nose, long tail, four pairs of blade wings."""
    m1=rough('skin',(.016,.016,.015),(.050,.047,.042),5,.5,.3,.004,fine=70);gl=Mat('gl');b=gl.n('ShaderNodeBsdfPrincipled');b.inputs['Base Color'].default_value=(.010,.013,.015,1);b.inputs['Roughness'].default_value=.08;gl.l(b.outputs[0],gl.out.inputs[0])
    def loft(secs,mat,k=8,flat=True,off=(0,0,0)):   # secs: x, half width, half height, centre z
        a=np.linspace(0,2*np.pi,k,endpoint=False)+np.pi/k;V=[(x+off[0],w*math.cos(t)*1.08+off[1],zc+h*math.sin(t)*1.08+off[2]) for x,w,h,zc in secs for t in a];return mesh('b',V,quads(len(secs),k,True),mat,not flat)
    loft([(6.6,.05,.05,-.10),(6.3,.42,.34,-.10),(5.3,.86,.72,.02),(3.8,1.15,1.06,.16),(1.6,1.28,1.22,.22),(-.8,1.18,1.12,.26),(-2.4,.80,.78,.34),(-3.4,.46,.46,.42),(-6.5,.34,.32,.50),(-10.6,.20,.17,.60),(-12.4,.10,.08,.64),(-12.5,.01,.01,.64)],m1,10)
    loft([(5.75,.05,.04,.52),(5.2,.60,.30,.58),(4.2,.86,.50,.74),(3.1,.90,.55,.90),(2.5,.60,.34,1.05),(2.3,.02,.02,1.05)],gl.m,8)   # glazing
    for x in(5.0,4.2,3.4):loft([(x-.06,.92,.60,.72),(x+.06,.92,.60,.72)],m1,8)
    loft([(1.9,.02,.02,1.4),(1.6,.62,.34,1.42),(-1.6,.66,.40,1.46),(-2.6,.30,.18,1.30),(-2.8,.02,.02,1.3)],m1,8)    # wing gearbox
    for sy in(-1,1):
        loft([(2.4,.02,.02,0),(2.0,.30,.36,0),(-1.6,.34,.40,0),(-2.5,.16,.20,0),(-2.6,.02,.02,0)],m1,8,off=(0,sy*1.42,.10))  # side pods
        V=[(4.6,sy*1.0,-1.75),(-1.8,sy*1.1,-1.75)];loft([(4.9,.05,.04,-1.60),(4.4,.08,.05,-1.78),(-1.8,.08,.05,-1.78),(-2.1,.03,.03,-1.75)],m1,6,off=(0,sy*1.05,0))
        for x in(3.0,-.6):
            q=mesh('leg',[(x-.09,sy*.75,-.7),(x+.09,sy*.75,-.7),(x+.16,sy*1.05,-1.76),(x-.02,sy*1.05,-1.76)],[(0,1,2,3)],m1,False);d=q.modifiers.new('s','SOLIDIFY');d.thickness=.09
        f=mesh('fin',[(-10.4,0,.6),(-12.6,0,.62),(-13.2,sy*1.5,1.15),(-12.3,sy*1.5,1.15)],[(0,1,2,3)],m1,False);d=f.modifiers.new('s','SOLIDIFY');d.thickness=.05
    # wings: long thin blades, drawn several times along their beat so they blur like a camera would see them
    bl=Mat('blade');tr=bl.n('ShaderNodeBsdfTransparent');df=bl.n('ShaderNodeBsdfPrincipled');df.inputs['Base Color'].default_value=(.05,.047,.042,1);df.inputs['Roughness'].default_value=.45;mx=bl.n('ShaderNodeMixShader');mx.inputs[0].default_value=.085;bl.l(tr.outputs[0],mx.inputs[1]);bl.l(df.outputs[0],mx.inputs[2]);bl.l(mx.outputs[0],bl.out.inputs[0])
    for i,(x,sweep) in enumerate(((1.35,.20),(.55,.05),(-.55,-.10),(-1.45,-.26))):
        for sy in(-1,1):
            for j in range(24):
                an=math.radians(4+34*math.sin(2*math.pi*(phase+i*.27+j*.0060)));L_=8.4;r=np.linspace(0,1,14);w=.10+.30*np.sin(np.pi*r**.8)**.8*(1-r*.35);X0=x+sweep*r*L_*.9;V=[]
                for k in range(14):
                    for e in(-1,1):V.append((X0[k]+e*w[k],sy*(.45+r[k]*L_*math.cos(an)),1.5+r[k]*L_*math.sin(an)-.25*r[k]**2+e*w[k]*.25))
                mesh('w',V,quads(14,2),bl.m)
def strata():   # layered desert rock
    k=Mat('strata');b=k.n('ShaderNodeBsdfPrincipled');b.inputs['Roughness'].default_value=.93;g=k.n('ShaderNodeNewGeometry');mp=k.n('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.05,.05,1.15);k.l(g.outputs['Position'],mp.inputs[0]);n=k.n('ShaderNodeTexNoise');n.inputs['Scale'].default_value=.55;n.inputs['Detail'].default_value=9;n.inputs['Distortion'].default_value=.4;k.l(mp.outputs[0],n.inputs['Vector']);r=k.n('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.34;e[0].color=(.11,.068,.045,1);e[1].position=.68;e[1].color=(.38,.27,.185,1);k.l(n.outputs[0],r.inputs[0]);k.l(r.outputs[0],b.inputs['Base Color'])
    f=k.n('ShaderNodeTexNoise');f.inputs['Scale'].default_value=.6;f.inputs['Detail'].default_value=12;k.l(g.outputs['Position'],f.inputs['Vector']);ad=k.n('ShaderNodeMath');ad.operation='ADD';k.l(n.outputs[0],ad.inputs[0]);k.l(f.outputs[0],ad.inputs[1]);u=k.n('ShaderNodeBump');u.inputs['Strength'].default_value=.8;u.inputs['Distance'].default_value=1.4;k.l(ad.outputs[0],u.inputs['Height']);k.l(u.outputs[0],b.inputs['Normal']);k.l(b.outputs[0],k.out.inputs[0]);return k.m
HAZE=dict(top=(.36,.42,.44),hor=(.74,.70,.60),cloud=(.66,.63,.56),cover=.4,e=.95)
if J=='thopter':   # eight wing positions, seen from the side and from behind
    for view in('side','rear'):
        for f in range(8):
            clear();skyworld(**{**HAZE,'e':.8});sun((-.45,-.35,.85) if view=='side' else (.5,.6,.65),4.2,(1,.90,.74),.03);thopter(f/8);cam.type='ORTHO'
            if view=='side':look((8,-40,5.5),(-2.9,0,.7),50,1000*SC,560*SC);cam.ortho_scale=21
            else:look((-34,3.0,8.5),(-1,0,.7),50,900*SC,560*SC);cam.ortho_scale=19.5
            shoot(OUT+f'/th-{view}{f}.png',SP,True)
    cam.type='PERSP'
if J=='canyon':
    clear();x=np.linspace(-900,900,1500);y=np.geomspace(1,2.9,1300);y=(y-1)/1.9*2300+30;X,Y=np.meshgrid(x,y)
    big=fb(X*.0022+40,Y*.0022+40,5,81);rg=fb(X*.0065+40,Y*.0050+40,6,85,True);ax=60*np.sin(Y*.0042+.5)+.10*Y;v=np.abs(X-ax);Z=250*big*(.5+.9*rg)*smooth(25,260,v)+.16*Y*smooth(200,700,v)
    st=9.5;t=Z/st+.7*fb(X*.012+40,Y*.012+40,4,88);fl=np.floor(t);Z=.42*Z+.58*st*(fl+smooth(.55,1.,t-fl))+3.2*fb(X*.05+90,Y*.05+90,5,89,True)
    field(X,Y,Z,strata(),'rock');skyworld(**HAZE);sun((-.72,.12,.52),4.6,(1,.87,.68),.02);look((-10,-60,205),(65,560,62),29,WD*SC,HT*SC);shoot(OUT+'/canyon.png',SP);dep(OUT+'/canyon-depth.png',90,2000)
if J=='city':
    clear();mud=rough('mud',(.30,.205,.125),(.56,.415,.275),.022,.95,.5,.5,fine=.6);V=[];F=[]
    def bx(cx,cy,sx,sy,h,rot=0,z0=-1,tp=.94):
        c_,s_=math.cos(rot),math.sin(rot);b=len(V)
        for z,k in((z0,1),(h,tp)):
            for a_,b_ in((-1,-1),(1,-1),(1,1),(-1,1)):x_,y_=a_*sx/2*k,b_*sy/2*k;V.append((cx+x_*c_-y_*s_,cy+x_*s_+y_*c_,z))
        for q in((4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)):F.append(tuple(b+i for i in q))
    q=random.Random(8);inside=lambda x,y,m=0:abs(x-20-(y-560)*.10)<118+m and 250-m<y<930+m
    for gx in range(-46,47):
        for gy in range(0,92):
            x=gx*21+q.uniform(-3,3)+8*math.sin(gy*.35);y=60+gy*21+q.uniform(-3,3)+8*math.sin(gx*.3)
            if inside(x,y,22) or(gx%11==0) or(gy%13==0):continue
            rt=.10+.06*math.sin(gx*.2+gy*.13);h=4+10*q.random()**2+(12 if q.random()<.04 else 0);sx,sy=q.uniform(13,20),q.uniform(13,20);bx(x,y,sx,sy,h,rt)
            for _ in range(q.randint(1,4)):bx(x+q.uniform(-6,6),y+q.uniform(-6,6),q.uniform(3,9),q.uniform(3,9),h+q.uniform(1,4.5),rt,h-1)
            if q.random()<.35:bx(x,y,sx*1.04,1.2,h+1.2,rt,h-1)
    # the palace: huge leaning slabs stepping up to one ridge
    def slab(pts,h0,h1):   # footprint polygon, heights front and back
        b=len(V);n=len(pts);c0=np.mean(pts,0);ys=[p[1] for p in pts]
        for x_,y_ in pts:V.append((x_,y_,-1))
        for x_,y_ in pts:t=(y_-min(ys))/(max(ys)-min(ys));V.append((c0[0]+(x_-c0[0])*.62,c0[1]+(y_-c0[1])*.90,h0+(h1-h0)*t))
        F.append(tuple(b+n+i for i in range(4)))
        for i in range(4):F.append((b+i,b+(i+1)%4,b+n+(i+1)%4,b+n+i))
    for k in range(9):
        t=k/8;w_=118-58*abs(t-.55);y0=262+k*72;cx=20+(y0-560)*.10;slab([(cx-w_,y0),(cx+w_,y0),(cx+w_*.92,y0+92),(cx-w_*.92,y0+92)],26+70*t,52+92*t*(1.5-t))
        for sd in(-1,1):slab([(cx+sd*w_-16,y0+6),(cx+sd*w_+16,y0+6),(cx+sd*w_*.9+12,y0+80),(cx+sd*w_*.9-12,y0+80)],18+44*t,40+60*t)
        for j in(-2,-1,1,2):bx(cx+j*w_*.22,y0+34,13,62,44+88*t*(1.35-t*.6)+q.uniform(-4,9),0,10)
    mesh('city',V,np.array(F),mud,False);x=np.linspace(-1600,1600,300);y=np.linspace(-100,4200,300);X,Y=np.meshgrid(x,y);field(X,Y,2.*fb(X*.02+60,Y*.02+90,4,95)-1+210*smooth(2100,3400,Y)*fb(X*.0024+60,Y*.0024+90,5,96,True),mud,'ground')
    skyworld(**{**HAZE,'e':.7});sun((.66,.35,.42),5.0,(1,.82,.58),.01);look((-120,-40,300),(40,560,10),31,WD*SC,HT*SC);shoot(OUT+'/city.png',SP);dep(OUT+'/city-depth.png',200,2300)
if J=='dunes':
    clear();sd=rough('dune',(.44,.265,.135),(.60,.385,.205),.03,.95,.35,.05,(1,1.6,1),fine=1.2);u=np.linspace(-1,1,1500);y=np.geomspace(20,6000,1300);U,Y=np.meshgrid(u,y);X=U*(Y*1.05+90)
    wv=Y*.0040+X*.0011+2.6*fb(X*.0015+60,Y*.0015+60,3,101)+.35*fb(X*.008+60,Y*.008+60,3,102);t=wv%1;pr=np.where(t<.70,smooth(0,.70,t)**1.2,(1-(t-.70)/.30));am=fb(X*.0019+160,Y*.0019+60,3,103);Z=105*pr*smooth(.25,.75,am)+16*fb(X*.0030+60,Y*.0030+60,2,105)+.55*np.sin(X*.42+Y*.30+6*fb(X*.02+60,Y*.02+60,3,104))*np.exp(-Y/300)
    field(X,Y,Z,sd);skyworld(top=(.30,.36,.40),hor=(.86,.62,.40),cloud=(.70,.52,.38),cover=.35,sund=(-.22,1,.13),sunc=(1,.72,.42),sunk=(20,500),e=.9);sun((-.42,.80,.24),4.6,(1,.74,.46),.01);look((0,-10,150),(0,600,72),27,WD*SC,HT*SC);shoot(OUT+'/dunes.png',SP);dep(OUT+'/dunes-depth.png',60,2600)
