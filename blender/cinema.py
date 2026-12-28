# Sets for the cutscenes. blender -b --factory-startup -P cinema.py -- outdir scale samples job,job
# jobs: sea cliff dusk ship tower  |  thopter canyon city dunes  |  gate hall crowd close keeper aisle judge wall cut lamp
import os,sys
A=sys.argv[sys.argv.index('--')+1:];OUT,SC,SP,JOBS=A[0],float(A[1]),int(A[2]),A[3].split(',')
HERE=os.path.dirname(os.path.abspath(__file__));exec(open(os.path.join(HERE,'common3.py')).read());exec(open(os.path.join(HERE,'standee.py'),encoding='utf-8').read())
R=random.Random(4);NR=np.random.default_rng(4);WD,HT=2400,1004
def vn(x,y,seed):
    G=np.random.default_rng(seed).random((512,512));xi=np.floor(x).astype(int);yi=np.floor(y).astype(int);fx=x-xi;fy=y-yi;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);g=lambda a,b:G[b%512,a%512]
    return (g(xi,yi)*(1-fx)+g(xi+1,yi)*fx)*(1-fy)+(g(xi,yi+1)*(1-fx)+g(xi+1,yi+1)*fx)*fy
def fb(x,y,o,seed,ridge=False):
    s=0;a=.5;t=0
    for i in range(o):
        v=vn(x+17*i,y+31*i,seed+i);v=1-abs(2*v-1) if ridge else v;s=s+a*v;t+=a;x,y=(x*.8+y*.6)*2.03,(y*.8-x*.6)*2.03;a*=.5
    return s/t
sat=lambda v:np.clip(v,0,1)
smooth=lambda a,b,v:(lambda t:t*t*(3-2*t))(sat((v-a)/(b-a)))
def field(X,Y,Z,mat,name='land'):o=mesh(name,np.stack([X,Y,Z],-1).reshape(-1,3),quads(*X.shape),mat);o['gw']=X.shape[1];return o
def skyworld(top,hor,cloud,cover=.5,sund=None,sunc=(1,.6,.3),sunk=(60,900),e=1.,low=None):
    t=W.node_tree;t.nodes.clear();N=t.nodes.new;L=t.links.new
    def ma(op,a,b=None,c=None):
        q=N('ShaderNodeMath');q.operation=op
        for i,v in enumerate((a,b,c)):
            if v is None:continue
            if isinstance(v,(int,float)):q.inputs[i].default_value=v
            else:L(v,q.inputs[i])
        return q.outputs[0]
    def mx(f,a,b):
        q=N('ShaderNodeMix');q.data_type='RGBA'
        for i,v in((0,f),(6,a),(7,b)):
            if isinstance(v,tuple):q.inputs[i].default_value=(*v,1)
            else:L(v,q.inputs[i])
        return q.outputs[2]
    co_=N('ShaderNodeTexCoord');s=N('ShaderNodeSeparateXYZ');L(co_.outputs['Generated'],s.inputs[0]);z=ma('MAXIMUM',s.outputs[2],0.);c=mx(ma('POWER',ma('MINIMUM',ma('MULTIPLY',z,2.4),1.),.6),hor,top)
    d=ma('ADD',z,.10);cb=N('ShaderNodeCombineXYZ');L(ma('DIVIDE',s.outputs[0],d),cb.inputs[0]);L(ma('DIVIDE',s.outputs[1],d),cb.inputs[1]);n=N('ShaderNodeTexNoise');n.inputs['Scale'].default_value=.55;n.inputs['Detail'].default_value=9;n.inputs['Distortion'].default_value=.6;L(cb.outputs[0],n.inputs['Vector'])
    k=N('ShaderNodeMapRange');k.inputs['From Min'].default_value=.62-cover*.3;k.inputs['From Max'].default_value=.80-cover*.2;L(n.outputs[0],k.inputs[0]);c=mx(ma('MULTIPLY',k.outputs[0],.85),c,cloud)
    if sund:
        v=Vector(sund).normalized();dp=N('ShaderNodeVectorMath');dp.operation='DOT_PRODUCT';dp.inputs[1].default_value=v;L(co_.outputs['Generated'],dp.inputs[0]);g=ma('MAXIMUM',dp.outputs['Value'],0.);tot=ma('ADD',ma('MULTIPLY',ma('POWER',g,sunk[0]),.55),ma('MULTIPLY',ma('POWER',g,sunk[1]*8.),14.))
        sc=N('ShaderNodeVectorMath');sc.operation='SCALE';sc.inputs[0].default_value=sunc;L(tot,sc.inputs['Scale']);ad=N('ShaderNodeVectorMath');ad.operation='ADD';L(c,ad.inputs[0]);L(sc.outputs[0],ad.inputs[1]);c=ad.outputs[0]
    b=N('ShaderNodeBackground');b.inputs[1].default_value=e;L(c,b.inputs[0]);o=N('ShaderNodeOutputWorld');L(b.outputs[0],o.inputs[0])
def dep(p,near,far):   # like depth(), but leaves the scene as it was
    global bg
    k=Mat('depth');cd=k.n('ShaderNodeCameraData');mr=k.n('ShaderNodeMapRange')
    for a,b in(('From Min',near),('From Max',far),('To Min',1),('To Max',0)):mr.inputs[a].default_value=b
    e=k.n('ShaderNodeEmission');k.l(cd.outputs['View Z Depth'],mr.inputs[0]);k.l(mr.outputs[0],e.inputs['Strength']);k.l(e.outputs[0],k.out.inputs[0])
    for o in col.objects:
        if o.name.startswith(('fog','skip')) or o.type=='LIGHT':o.hide_render=True
    lite=[]
    for o in [o for o in col.objects if o.type=='MESH' and o.get('gw') and len(o.data.vertices)>1e6 and not o.hide_render]:   # a lighter copy is enough for distance
        v=np.zeros(len(o.data.vertices)*3,'f');o.data.vertices.foreach_get('co',v);v=v.reshape(-1,o['gw'],3)[::4,::4];lite.append(mesh('lite',v.reshape(-1,3),quads(*v.shape[:2])));o.hide_render=True
    vl=bpy.context.view_layer;vl.material_override=k.m;t=W.node_tree;t.nodes.clear();b=t.nodes.new('ShaderNodeBackground');b.inputs[0].default_value=(0,0,0,1);o=t.nodes.new('ShaderNodeOutputWorld');t.links.new(b.outputs[0],o.inputs[0])
    vt,lk=S.view_settings.view_transform,S.view_settings.look;S.view_settings.look='None';S.view_settings.view_transform='Raw';C.use_denoising=False;rp=S.render.resolution_percentage;S.render.resolution_percentage=min(100,int(100*1000/S.render.resolution_x));shoot(p,8);S.render.resolution_percentage=rp;S.view_settings.view_transform=vt;S.view_settings.look=lk;C.use_denoising=True;vl.material_override=None
def water(z0=4,z1=5000,amp=1.,calm_=1.,seed=3):
    k=Mat('water');b=k.n('ShaderNodeBsdfPrincipled');b.inputs['Base Color'].default_value=(.008,.020,.024,1);b.inputs['Roughness'].default_value=.10;b.inputs['IOR'].default_value=1.33
    g=k.n('ShaderNodeNewGeometry');n=k.n('ShaderNodeTexNoise');n.inputs['Scale'].default_value=.9;n.inputs['Detail'].default_value=8;k.l(g.outputs['Position'],n.inputs['Vector']);u=k.n('ShaderNodeBump');u.inputs['Strength'].default_value=.55;u.inputs['Distance'].default_value=.22;k.l(n.outputs[0],u.inputs['Height']);k.l(u.outputs[0],b.inputs['Normal']);k.l(b.outputs[0],k.out.inputs[0])
    y=np.geomspace(z0,z1,900);u_=np.linspace(-1,1,1300);X=u_[None]*(y[:,None]*1.0+12);Y=np.repeat(y[:,None],1300,1);Z=np.zeros_like(X);q=np.random.default_rng(seed)
    for i in range(34):
        l=70*.885**i;a=q.normal(.4,.75);ph=q.uniform(0,6.28);w=2*math.pi/l*(math.sin(a)*X+math.cos(a)*Y)+ph;Z+=amp*l*.0105*(np.exp(np.sin(w)-1)-.45)*np.exp(-(Y/(l*70))**2)
    return field(X,Y,Z*calm_,k.m,'water')
def cliffmat():
    k=Mat('cliff');b=k.n('ShaderNodeBsdfPrincipled');b.inputs['Roughness'].default_value=.92;g=k.n('ShaderNodeNewGeometry');s=k.n('ShaderNodeSeparateXYZ');k.l(g.outputs['Normal'],s.inputs[0]);n=k.n('ShaderNodeTexNoise');n.inputs['Scale'].default_value=.05;n.inputs['Detail'].default_value=12;n.inputs['Roughness'].default_value=.68;k.l(g.outputs['Position'],n.inputs['Vector'])
    ad=k.n('ShaderNodeMath');ad.operation='MULTIPLY_ADD';ad.inputs[1].default_value=.55;k.l(n.outputs[0],ad.inputs[0]);k.l(s.outputs[2],ad.inputs[2]);r=k.n('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.72;e[0].color=(.030,.031,.031,1);e[1].position=1.10;e[1].color=(.085,.080,.030,1);m=e.new(.90);m.color=(.075,.072,.066,1);k.l(ad.outputs[0],r.inputs[0]);k.l(r.outputs[0],b.inputs['Base Color'])
    u=k.n('ShaderNodeBump');u.inputs['Strength'].default_value=.9;u.inputs['Distance'].default_value=3.;k.l(n.outputs[0],u.inputs['Height']);k.l(u.outputs[0],b.inputs['Normal']);k.l(b.outputs[0],k.out.inputs[0]);return k.m
def coast(sx=-1,x0=70,seed=20,H=210,y0=120,y1=1700,slant=.10,w=900,n=(900,800)):
    y=np.linspace(y0,y1,n[0]);u=np.linspace(0,w,n[1]);Y,U=np.meshgrid(y,u,indexing='ij');edge=x0+slant*(Y-y0)+90*(fb(Y*.006+9,Y*0+5,4,seed)-.5)+22*(fb(Y*.05+9,Y*0+8,4,seed+9)-.5);Xw=U;d=Xw-edge
    crag=fb(Xw*.016+60,Y*.016+60,7,seed+3,True);h=H*sat(d/230)**.72*(.42+.9*fb(Xw*.0042+30,Y*.0042+30,4,seed+5))*(.40+.95*crag)*smooth(y0,y0+(y1-y0)*.12,Y)+11*(fb(Xw*.045+60,Y*.045+60,3,seed+12,True)-.4)*sat(d/20);h=np.where(d<0,-6,h)+(d>0)*5*(fb(Xw*.12+90,Y*.12+90,4,seed+7)-.4)
    return field(sx*Xw if sx>0 else sx*Xw,Y,h,cliffmat())
def hull(mat,L=1.):
    # a ship like a fallen building: straight lines, flat plates, a lifted prow, deep slots
    kx=np.array([0,.012,.090,.094,.255,.262,.36,.365,.70,.94,1.]);top=np.array([.046,.052,.052,.098,.104,.070,.070,.056,.050,.034,.024]);bot=np.array([-.040,-.058,-.066,-.066,-.066,-.066,-.066,-.066,-.050,-.002,.012]);wid=np.array([.088,.094,.098,.098,.100,.100,.100,.100,.092,.058,.044])
    n=2600;s=np.unique(np.r_[np.linspace(0,1,n),kx]);n=len(s);T,B,Wd=(np.interp(s,kx,v) for v in(top,bot,wid))
    pts=np.array([(-.55,1),(.55,1),(1,.55),(1,-.15),(.80,-.70),(.45,-1),(-.45,-1),(-.80,-.70),(-1,-.15),(-1,.55)]);per=110;P=[];side=[];u=[]
    for i in range(10):
        a_,b_=pts[i],pts[(i+1)%10]
        for j in range(per):P.append(a_+(b_-a_)*j/per);side.append(i);u.append(j/per)
    P=np.array(P);side=np.array(side);u=np.array(u);nr=np.array([(lambda e:(-e[1],e[0]))((pts[(i+1)%10]-pts[i])) for i in range(10)],float);nr=-nr/np.linalg.norm(nr,axis=1)[:,None];nv=nr[side]
    ds=np.zeros((n,len(P)));rg=np.random.default_rng(12)
    for nx,ny,am in((14,1,.0024),(46,2,.0018),(120,5,.0011),(330,11,.0005)):
        for i in range(10):
            G=rg.random((nx+2,ny));G=np.where(G>.62,G,0);q=side==i;iy=np.minimum((u[q]*ny).astype(int),ny-1);sh=rg.random(ny)[iy];xx=s[:,None]*nx+sh[None];ix=xx.astype(int);fx=xx-ix;fy=(u[q]*ny)%1;gr=(np.minimum(fx,1-fx)/nx<.0006)|(np.minimum(fy,1-fy)[None]/ny<.02);ds[:,q]-=am*G[ix,np.repeat(iy[None],n,0)]+am*.35*gr
    for i in(2,3,8,9):   # long slots down the flanks
        q=side==i
        for lo,hi,x0,x1,de in((.30,.42,.08,.70,.010),(.62,.68,.16,.90,.006)):ds[:,q]-=de*((u[q]>lo)&(u[q]<hi))[None]*((s>x0)&(s<x1)&((s*37)%1>.16))[:,None]
    mid=(T+B)/2;hh=(T-B)/2;y=P[None,:,0]*Wd[:,None]+nv[None,:,0]*ds;z=mid[:,None]+P[None,:,1]*hh[:,None]+nv[None,:,1]*ds;x=np.repeat((s-.5)[:,None],len(P),1)
    o=mesh('hull',np.stack([x,y,z],-1).reshape(-1,3)*L,quads(n,len(P),True),mat,False)
    for e in(0,n-1):mesh('hull',np.stack([x[e],y[e],z[e]],-1)[::per]*L,np.array([(0,1,2,9),(2,3,8,9),(3,4,7,8),(4,5,6,7)]),rough('stern',(.006,.007,.008),(.022,.023,.024),3,.6,.3,.02,fine=40),False).parent=o
    return o
def clear():
    for o in list(col.objects):
        if o is not co:bpy.data.objects.remove(o)
OVERCAST=dict(top=(.17,.215,.25),hor=(.42,.48,.52),cloud=(.30,.35,.385),cover=.75,e=1.5)
DUSK=dict(top=(.085,.095,.135),hor=(.62,.30,.15),cloud=(.10,.075,.085),cover=.62,sund=(.06,1,.050),sunc=(1.,.46,.16),sunk=(22,700),e=1.0)
def rocks(mat,n,xr,yr,sr,zf,seed=1):
    q=random.Random(seed);V=[];
    for v in range(5):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=1);o=bpy.context.object;P=np.array([p.co[:] for p in o.data.vertices]);P*=(1+.55*(fb(P[:,0]*1.1+50+v*9,P[:,1]*1.1+50+P[:,2],4,60+v)-.5))[:,None];o.data.vertices.foreach_set('co',P.astype('f').ravel());o.data.materials.append(mat);o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons));V.append(o.data);bpy.data.objects.remove(o)
    for i in range(n):x,y=q.uniform(*xr),q.uniform(*yr);s=q.uniform(*sr)*q.random()**1.5+sr[0];o=link(bpy.data.objects.new('rock',q.choice(V)));o.location=(x,y,zf(x,y)+s*.1);o.scale=(s*q.uniform(.8,1.5),s*q.uniform(.8,1.4),s*q.uniform(.45,.9));o.rotation_euler=(0,0,q.uniform(0,6.3))
for J in JOBS:
    if J in('gate','hall','crowd','close','keeper','aisle','judge','lamp','wall','cut','thopter','canyon','city','dunes'):exec(open(os.path.join(HERE,'cinema_'+('hall' if J not in('thopter','canyon','city','dunes') else 'air')+'.py'),encoding='utf-8').read());continue
    clear()
    if J=='sea':
        water();coast(-1,95,20);coast(1,1500,40,H=240,y0=2600,y1=4600,w=4200,n=(400,700),slant=-.25);coast(-1,900,50,H=260,y0=2300,y1=4300,w=3600,n=(400,700),slant=-.2)
        skyworld(**OVERCAST);sun((-.35,.5,.6),.8,(1,.95,.88),.3);look((0,0,7.5),(0,100,15.5),30,WD*SC,HT*SC);shoot(OUT+'/sea.png',SP);dep(OUT+'/sea-depth.png',20,3000)
    if J=='cliff':
        water(z0=60,amp=1.3);coast(-1,62,24,H=250,y0=30);coast(1,1200,44,H=230,y0=2600,y1=4600,w=4000,n=(400,700),slant=-.2)
        x=np.linspace(-34,34,700);y=np.linspace(-16,26,520);X,Y=np.meshgrid(x,y);lip=7.5+2.2*np.sin(X*.23+1)+3.*(fb(X*.12+40,Y*0+7,4,70)-.5);Z=54+1.1*(fb(X*.10+40,Y*.10+40,5,71)-.5)+.02*X+1.5*np.exp(-((X-3)/8)**2)-60*sat((Y-lip)/16)**.75*(Y>lip);field(X,Y,Z,cliffmat(),'top');gz=lambda a,b:float(Z[abs(y-b).argmin(),abs(x-a).argmin()])
        N=230000;gx=NR.uniform(-26,30,N);gy=NR.uniform(-15,9,N);ix=((gx+34)/68*699).astype(int);iy=((gy+16)/42*519).astype(int);ok=gy<lip[iy,ix]-.2;gx,gy,ix,iy=gx[ok],gy[ok],ix[ok],iy[ok];g0=Z[iy,ix];n=len(gx);ht=NR.uniform(.05,.17,n)*(.5+fb(gx*.5+40,gy*.5+40,3,72));an=NR.uniform(0,6.28,n);wd=.006;lx=ht*(.55+NR.normal(0,.25,n));dx,dy=np.cos(an)*wd,np.sin(an)*wd
        V=np.stack([np.c_[gx-dx,gy-dy,g0],np.c_[gx+dx,gy+dy,g0],np.c_[gx+lx+dx*.2,gy+dy*.2,g0+ht],np.c_[gx+lx-dx*.2,gy-dy*.2,g0+ht]],1).reshape(-1,3);mesh('grass',V,np.arange(4*n).reshape(n,4),rough('grass',(.050,.045,.016),(.16,.135,.052),1.2,.9,.0,fine=8))
        o=standee('man',picmat(Mat('pic'),(.35,.38,.42)),2);o.location=(3.2,3.6,gz(3.2,3.6)-.04)
        skyworld(**OVERCAST);sun((-.5,.55,.55),.9,(1,.95,.88),.3);look((1.1,-9.2,56.5),(-1.5,60,58.5),29,WD*SC,HT*SC);shoot(OUT+'/cliff.png',SP);dep(OUT+'/cliff-depth.png',2,2200)
    if J=='dusk':
        water(z0=9,amp=.45);zz=lambda x,y:-.25;rk=rough('rk',(.010,.010,.011),(.035,.032,.030),2,.45,.7,.05,fine=20);rocks(rk,900,(-24,24),(6,30),(.10,.75),zz,5);rocks(rk,60,(-70,70),(30,90),(.3,1.6),zz,6)
        skyworld(**DUSK);sun((.06,1,.06),2.2,(1,.5,.22),.02);look((0,0,2.3),(0,60,14.5),27,WD*SC,HT*SC);shoot(OUT+'/dusk.png',SP);dep(OUT+'/dusk-depth.png',4,400)
    if J in('ship','tower'):
        mt=rough('hullm',(.055,.060,.064),(.15,.155,.158),1.1,.55,.25,.004,(1,1,3),fine=60);h=hull(mt,10);skyworld(**{**OVERCAST,'e':1.15});sun((-.5,.35,.8),2.4,(1,.96,.90),.05)
        cam.type='ORTHO'
        if J=='ship':h.rotation_euler=(0,-.05,.62);look((0,-30,-4.6),(0,0,.25),50,2400*SC,800*SC);cam.ortho_scale=9.4
        else:h.rotation_euler=(0,math.radians(-88),.55);look((0,-30,-6),(0,0,0),50,640*SC,2000*SC);cam.ortho_scale=10.6
        shoot(OUT+'/'+J+'.png',SP,True);cam.type='PERSP'
