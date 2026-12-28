# The Hall of Witnesses (Seraph). An original place: an archive cut into a narrow canyon, pages hanging on threads.
# blender -b --factory-startup -P hall.py -- outdir scale samples shot,shot:depth,...     shots: hall enter wind keeper
import sys,os,re,time
HERE=os.path.dirname(os.path.abspath(__file__));args=sys.argv[sys.argv.index('--')+1:];DIR,SC,SP,JOBS=args[0],float(args[1]),int(args[2]),args[3].split(',')
sys.argv=['x','--','none.png','100',str(SP),'0','lib'];src=open(os.path.join(HERE,'corridor.py'),encoding='utf-8').read();st=open(os.path.join(HERE,'stone.py'),encoding='utf-8').read()
exec(src[:src.index('# ---------- corridor')])
for d in('tube','rings','ball'):exec(re.search(r'(?ms)^def %s\(.*?(?=^\S)'%d,src).group(0))
P=Vector((0,0,0));FINE=1 if SC>.8 else .5;R=random.Random(21);NR=np.random.default_rng(4);nz=lambda x,y,z=0,s=1.:noise.noise(Vector((x*s,y*s,z)))
rock=surface('rock',(.115,.060,.040),(.33,.19,.125),.7,(.65,.95),.7,(1,1,4.5),fine=20,dist=.05)
floor_=surface('floor',(.12,.075,.052),(.27,.18,.125),.8,(.6,.95),.5,fine=34,dist=.03)
wrap=surface('wrap',(.17,.155,.135),(.36,.33,.28),7,(.8,1.),.7,(1,1,.2),fine=230,dist=.02)
wood=surface('wood',(.030,.018,.011),(.085,.05,.03),4,(.5,.8),.5,(1,1,.2),fine=90,dist=.01)
brass=surface('brass',(.25,.15,.05),(.42,.27,.10),20,(.25,.45),.1,metal=1,dist=.002)
def grid(name,X,Y,Z,mat,uv=False):
    """X,Y,Z: arrays of the same 2D shape"""
    h,w=X.shape;me=bpy.data.meshes.new(name);i=np.arange(h*w).reshape(h,w);q=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
    me.vertices.add(h*w);me.vertices.foreach_set('co',np.stack([X,Y,Z],-1).ravel().astype('f'));me.loops.add(q.size);me.loops.foreach_set('vertex_index',q.ravel().astype('i'));me.polygons.add(len(q));me.polygons.foreach_set('loop_start',(np.arange(len(q))*4).astype('i'))
    me.update(calc_edges=True);me.validate();return add(name,me,mat,True)
# ---------- canyon walls: flowing layers, with shelves cut into them
ROWS=[(.55,1.75),(2.35,3.55),(4.15,5.35),(5.95,7.15),(7.75,8.95),(9.55,10.75)]
def bend(y,z,s):return .75*math.sin(y*.16+s*1.1+z*.05)+.50*math.sin(z*.34+y*.11+s)+.35*nz(y,z,s*3,.22)
def wallx(y,z,s):return s*(4.7+bend(y,z,s)*(.25+.75*min(z/9,1))-.03*z)
rolls=[]
for s in(-1,1):
    ny,nzz=int(1000*FINE),int(520*FINE);Y,Z=np.meshgrid(np.linspace(-16,38,ny),np.linspace(-.3,21,nzz));X=np.empty_like(Y)
    for a in range(nzz):
        for b in range(ny):
            y,z=Y[a,b],Z[a,b];x=wallx(y,z,s)+s*(.05*math.sin(z*7.5+2.2*nz(y,z,7,.4))+.025*math.sin(z*19+y*.5));k=(y+40)%2.4
            for z0,z1 in ROWS:
                top=z1-.42*(max(0,abs(k-1.2)/.9))**2.6
                if .28<k<2.12 and z0<z<top:x+=s*.95
            X[a,b]=x
    o=grid('canyon',X if s>0 else X[:,::-1],Y if s>0 else Y[:,::-1],Z if s>0 else Z[:,::-1],rock)
    for n in range(-24,40):       # what the shelves hold: rolled pages and stacks
        y=n*1.2*2-40+1.2+16.8
        if not -15<y<34:continue
        for z0,z1 in ROWS:
            x0=wallx(y,z0,s);k=0
            while k<8:
                k+=1
                if R.random()<.18:continue
                r=R.uniform(.055,.10);rolls.append((x0+s*R.uniform(.12,.55),y-.72+k*.18,z0+r+(.17 if R.random()<.35 else 0),r,s))
g=np.meshgrid(np.linspace(-7,7,int(280*FINE)),np.linspace(-16,38,int(700*FINE)));grid('ground',g[0],g[1],np.array([[.05*nz(x,y,1,.5)+.02*nz(x,y,2,2.)+.05*max(0,abs(x)-2.6)**1.5 for x,y in zip(a,b)] for a,b in zip(*g)]),floor_)
# ---------- pages: paper that lets a little light through, with rows of writing on it
import bpy
def paper():
    im=bpy.data.images.new('writing',256,360);a=np.ones((360,256));r=np.random.default_rng(3)
    for i in range(24):
        y=28+i*13;x=24
        while x<222:
            w=int(r.integers(8,34));w=min(w,232-x)
            if not(i in(6,13,19) and x>120):a[y:y+5,x:x+w]=.16
            x+=w+7
    px=np.ones((360,256,4));px[...,:3]=a[::-1,:,None];im.pixels.foreach_set(px.ravel().astype('f'));im.pack()
    k=M('paper');uv=k.n('ShaderNodeUVMap');t=k.n('ShaderNodeTexImage');t.image=im;k.l(uv.outputs[0],t.inputs[0]);mx=k.n('ShaderNodeMixRGB');mx.inputs[1].default_value=(.10,.055,.035,1);mx.inputs[2].default_value=(.74,.62,.44,1);k.l(t.outputs[0],mx.inputs[0])
    d=k.n('ShaderNodeBsdfDiffuse');tr=k.n('ShaderNodeBsdfTranslucent');m=k.n('ShaderNodeMixShader');m.inputs[0].default_value=.42;k.l(mx.outputs[0],d.inputs[0]);k.l(mx.outputs[0],tr.inputs[0]);k.l(d.outputs[0],m.inputs[1]);k.l(tr.outputs[0],m.inputs[2]);k.l(m.outputs[0],k.out.inputs['Surface']);return k.m
PAP=paper();sheets=[]
for v in range(7):      # seven curls, reused thousands of times
    n=12;u,w=np.meshgrid(np.linspace(-.5,.5,n),np.linspace(0,1,n));c1,c2=R.uniform(-.22,.22),R.uniform(.05,.35)
    X=u*.62;Z=-w*.86;Y=c1*(u*2)**2*.4+c2*np.sin(w*2.6+v)*w*.55+.05*np.sin(u*7+w*3+v)
    o=grid('sheet',X,Y,Z,PAP);o.hide_render=True;me=o.data;L=me.uv_layers.new(name='UVMap');vi=np.empty(len(me.loops),'i');me.loops.foreach_get('vertex_index',vi);L.data.foreach_set('uv',np.stack([(u.ravel()+.5)[vi],1-w.ravel()[vi]],-1).ravel().astype('f'));sheets.append(me)
tv=[];tf=[]
def page(x,y,z,s,yaw,tilt=0):
    o=bpy.data.objects.new('p',R.choice(sheets));col.objects.link(o);o.location=(x,y,z);o.scale=(s,s,s);o.rotation_euler=(tilt,R.uniform(-.09,.09),yaw)
    k=len(tv);w=.0035;tv.extend([(x-w,y,z),(x+w,y,z),(x+w,y,21),(x-w,y,21)]);tf.append((k,k+1,k+2,k+3))
N=0
while N<2300:
    y=R.uniform(-12.5,33);z=1.9+17*R.random()**.85;x=R.uniform(-4.3,4.3)
    if abs(x)>abs(wallx(y,z,1 if x>0 else -1))-.45:continue
    if z<4.1+.045*max(0,14-abs(y))and abs(x)<2.3:continue            # leave the way open
    if y<-6 and z<6.5 and abs(x)<3.1:continue
    page(x,y,z,R.uniform(.7,1.25),R.uniform(-.75,.75)+(math.pi if R.random()<.3 else 0),R.uniform(-.12,.30));N+=1
add('threads',mesh('threads',tv,tf),wood)
rv=[];rf=[]
for x,y,z,r,s in rolls:
    k=len(rv);n=10
    for e in(0,.62):
        for j in range(n):a=2*math.pi*j/n;rv.append((x+s*e,y+r*math.cos(a),z+r*math.sin(a)))
    rf+=[(k+j,k+(j+1)%n,k+n+(j+1)%n,k+n+j) for j in range(n)]+[tuple(range(k,k+n)),tuple(range(k+n,k+2*n))]
roll=surface('roll',(.33,.24,.15),(.62,.50,.34),5,(.7,.95),.2);add('rolls',mesh('rolls',rv,rf),roll)
# ---------- the keeper, with a lantern on a tall staff
ground=lambda x,y:0
exec(re.search(r'(?ms)^def cloaked\(.*?(?=^\S)',st).group(0))
def lamp_glow():
    k=M('glow');e=k.n('ShaderNodeEmission');e.inputs[0].default_value=(1,.55,.20,1);e.inputs[1].default_value=60;k.l(e.outputs[0],k.out.inputs['Surface']);return k.m
who=cloaked(0,-4.2)
for o in list(who.children):
    if o.name.startswith('tail'):o.hide_render=True
B=set(col.objects)
tube([(.40,.10,0),(.385,.10,1.2),(.375,.10,2.32)],[.017,.016,.014],wood,n=10);tube([(.375,.10,2.31),(.46,.13,2.40),(.575,.16,2.34),(.585,.16,2.26)],[.010,.010,.010,.009],brass,n=8)
rings([(.585,.16,1.90,.085,.085),(.585,.16,1.935,.085,.085)],brass,n=24);rings([(.585,.16,2.16,.090,.090),(.585,.16,2.20,.055,.055),(.585,.16,2.26,.012,.012)],brass,n=24)
for i in range(6):a=i*math.pi/3;tube([(.585+.078*math.cos(a),.16+.078*math.sin(a),1.93),(.585+.078*math.cos(a),.16+.078*math.sin(a),2.17)],[.005,.005],brass,n=6)
ball((.585,.16,2.03),(.036,.036,.062),lamp_glow());tube([(.20,.02,1.24),(.30,.07,1.16),(.385,.10,1.14)],[.085,.075,.050],wrap,n=20);ball((.385,.10,1.14),(.036,.036,.045),wrap)
L=bpy.data.lights.new('lamp','POINT');L.energy=420;L.color=(1,.56,.24);L.shadow_soft_size=.06;lo=bpy.data.objects.new('lamp',L);col.objects.link(lo);lo.location=(.585,.10,2.03)
for o in set(col.objects)-B:o.parent=who
# ---------- light: a long cut of sky above, dust in the air
def area(loc,rot,sx,sy,e,c):
    L=bpy.data.lights.new('a','AREA');L.shape='RECTANGLE';L.size=sx;L.size_y=sy;L.energy=e;L.color=c;o=bpy.data.objects.new('a',L);o.location=loc;o.rotation_euler=rot;col.objects.link(o);o.visible_camera=False;return o
SKY=[area((.6,y,24),(0,.05,0),1.7,9,e,(.80,.90,1)) for y,e in((-6,6500),(5,10500),(17,16000),(30,24000))]
END=area((0,40,8),(-math.pi/2,0,0),7,14,2600,(1,.80,.58))
k=M('dust');v=k.n('ShaderNodeVolumePrincipled');v.inputs['Density'].default_value=.020;v.inputs['Color'].default_value=(.95,.86,.76,1);v.inputs['Anisotropy'].default_value=.35;k.l(v.outputs[0],k.out.inputs['Volume']);vol=box((0,12,11),(9.8,56,24),k.m,0)
W_=bpy.data.worlds.new('w');S.world=W_
try:W_.use_nodes=True
except Exception:pass
bg=[n for n in W_.node_tree.nodes if n.type=='BACKGROUND'][0];bg.inputs[0].default_value=(.55,.62,.70,1);bg.inputs[1].default_value=.45
# ---------- camera and render settings
a=st.index('# ---------- camera and render settings');exec(st[a:st.index('# name: camera, target')]);c.volume_bounces=0;c.max_bounces=5;c.volume_step_rate=2 if hasattr(c,'volume_step_rate') else None
SHOT={'hall':((0,-14,1.7),(0,0,3.0),1.75,2.4,1200),'enter':((-1.9,-9.6,.7),(.5,3,4.3),1.1,2.4,640),'wind':((-.6,-9.5,5.2),(1.3,2,8.6),1.5,.82,880),'keeper':((-1.75,-6.5,1.05),(.55,-2.6,2.05),1.35,1.35,900)}
def aim(n):
    ro,ta,F,asp,h=SHOT[n];co.location=ro;co.rotation_euler=(Vector(ta)-Vector(ro)).to_track_quat('-Z','Y').to_euler();cam.lens=F*12/1.08;S.render.resolution_y=round(h*SC);S.render.resolution_x=round(h*SC*asp);S.render.resolution_percentage=100
def shoot(f):S.render.filepath=os.path.join(DIR,f+'.png');t=time.time();bpy.ops.render.render(write_still=True);print('SHOT',f,'%.1fs'%(time.time()-t),flush=True)
for J in JOBS:
    if ':' not in J:aim(J);shoot('ha-'+J)
D=[j[:-6] for j in JOBS if ':depth' in j]
if D:   # depth from 0 to 40 units
    k=M('depth');cd=k.n('ShaderNodeCameraData');mr=k.n('ShaderNodeMapRange');mr.inputs['From Min'].default_value=0;mr.inputs['From Max'].default_value=40;e=k.n('ShaderNodeEmission')
    k.l(cd.outputs['View Z Depth'],mr.inputs['Value']);k.l(mr.outputs[0],e.inputs['Strength']);k.l(e.outputs[0],k.out.inputs['Surface']);vol.hide_render=True
    for me in {o.data for o in col.objects if o.type=='MESH' and o is not vol}:me.materials.clear();me.materials.append(k.m)
    for o in col.objects:
        if o.type=='LIGHT' or o.name.startswith('threads'):o.hide_render=True
    bg.inputs[0].default_value=(1,1,1,1);bg.inputs[1].default_value=1;c.samples=8;c.use_denoising=False;c.max_bounces=0;S.view_settings.view_transform='Raw';S.view_settings.look='None'
    for n in D:aim(n);shoot('ha-'+n+'-depth')
