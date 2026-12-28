# The Listening Stone (AbiLang). An original place: a broken wall alone in the desert, one cloaked person in front of it.
# blender -b --factory-startup -P stone.py -- outdir scale samples shot,shot:depth,...     shots: front carve low
import sys,os,re,time
HERE=os.path.dirname(os.path.abspath(__file__));args=sys.argv[sys.argv.index('--')+1:];DIR,SC,SP,JOBS=args[0],float(args[1]),int(args[2]),args[3].split(',')
sys.argv=['x','--','none.png','100',str(SP),'0','lib'];src=open(os.path.join(HERE,'corridor.py'),encoding='utf-8').read()
exec(src[:src.index('# ---------- corridor')])
for d in('tube','rings','ball'):exec(re.search(r'(?ms)^def %s\(.*?(?=^\S)'%d,src).group(0))
P=Vector((0,0,0));FINE=1 if SC>.8 else .45;R=random.Random(11);nz=lambda x,y,z=0,s=1.:noise.noise(Vector((x*s,y*s,z)))
def haze(m,far=150.,tint=(.80,.52,.32)):
    """distance fades into warm dust"""
    t=m.node_tree;out=[n for n in t.nodes if n.type=='OUTPUT_MATERIAL'][0];sh=out.inputs['Surface'].links[0].from_socket
    cd=t.nodes.new('ShaderNodeCameraData');a=t.nodes.new('ShaderNodeMath');a.operation='DIVIDE';a.inputs[1].default_value=-far;t.links.new(cd.outputs['View Distance'],a.inputs[0])
    e=t.nodes.new('ShaderNodeMath');e.operation='EXPONENT';t.links.new(a.outputs[0],e.inputs[0]);em=t.nodes.new('ShaderNodeEmission');em.inputs[0].default_value=(*tint,1);em.inputs[1].default_value=.8
    mx=t.nodes.new('ShaderNodeMixShader');t.links.new(e.outputs[0],mx.inputs[0]);t.links.new(em.outputs[0],mx.inputs[1]);t.links.new(sh,mx.inputs[2]);t.links.new(mx.outputs[0],out.inputs['Surface']);return m
sand=haze(surface('sand',(.36,.215,.12),(.56,.36,.21),.5,(.85,1.),.35,(1,1,1),fine=70,dist=.05))
rock=surface('rock',(.040,.034,.031),(.125,.100,.083),.9,(.6,.92),.9,(.45,1,1.5),fine=22,dist=.06)
def cracks(m):
    t=m.node_tree;p=[n for n in t.nodes if n.type=='BSDF_PRINCIPLED'][0];g=t.nodes.new('ShaderNodeNewGeometry');n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1.3;n.inputs['Detail'].default_value=9
    ad=t.nodes.new('ShaderNodeVectorMath');ad.operation='MULTIPLY_ADD';ad.inputs[1].default_value=(1.1,1.1,1.1);t.links.new(g.outputs['Position'],n.inputs['Vector']);t.links.new(n.outputs['Color'],ad.inputs[0]);t.links.new(g.outputs['Position'],ad.inputs[2])
    v=t.nodes.new('ShaderNodeTexVoronoi');v.feature='DISTANCE_TO_EDGE';v.inputs['Scale'].default_value=.42;t.links.new(ad.outputs[0],v.inputs['Vector'])
    k=t.nodes.new('ShaderNodeMapRange');k.inputs['From Max'].default_value=.011
    # only some of the cracks show: the rest fade out
    n2=t.nodes.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=.33;n2.inputs['Detail'].default_value=3;t.links.new(g.outputs['Position'],n2.inputs['Vector']);f2=t.nodes.new('ShaderNodeMapRange');f2.inputs['From Min'].default_value=.47;f2.inputs['From Max'].default_value=.56;f2.inputs['To Max'].default_value=.05;t.links.new(n2.outputs[0],f2.inputs['Value'])
    a2=t.nodes.new('ShaderNodeMath');t.links.new(v.outputs['Distance'],a2.inputs[0]);t.links.new(f2.outputs[0],a2.inputs[1]);t.links.new(a2.outputs[0],k.inputs['Value'])
    old=p.inputs['Normal'].links[0].from_socket;b=t.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=1;b.inputs['Distance'].default_value=.10;t.links.new(k.outputs[0],b.inputs['Height']);t.links.new(old,b.inputs['Normal']);t.links.new(b.outputs[0],p.inputs['Normal'])
    c0=p.inputs['Base Color'].links[0].from_socket;x=t.nodes.new('ShaderNodeMixRGB');x.blend_type='MULTIPLY';x.inputs[0].default_value=.75;t.links.new(c0,x.inputs[1]);t.links.new(k.outputs[0],x.inputs[2]);t.links.new(x.outputs[0],p.inputs['Base Color']);return m
haze(cracks(rock))
wrap=surface('wrap',(.045,.030,.026),(.11,.072,.055),7,(.8,1.),.7,(1,1,.2),fine=230,dist=.02)
# ---------- ground: long dunes, wind ripples, a drift banked against the stone
def ground(x,y):
    far=min(max((y-5)/40,0),1);d=1.5*nz(x*.5,y,3,.055)+.45*nz(x,y*.6,9,.17)
    near=min(math.hypot(x,y+6)/16,1)**2;z=d*near+far*(6.5*(.5+.5*math.sin(y*.05+x*.018+2.2*nz(x,y,5,.013)))-1.6)
    z+=1.15*math.exp(-((y+.3)/1.7)**2)*math.exp(-((abs(x)-7.0)/3.0)**2)+.30*math.exp(-((y+.2)/1.1)**2)*(abs(x)<9)
    w=x*.35+y+.8*nz(x,y,1,.35)+.5*nz(x,y,2,.12);z+=.020*(1-abs(math.sin(w*9.5)))*max(0,1-math.hypot(x,y+7)/26)*(.45+.55*nz(x,y,4,.3))
    return z
def patch(x0,x1,y0,y1,nx,ny,power=1):
    nx,ny=int(nx*FINE),int(ny*FINE);X=np.linspace(x0,x1,nx);Y=y0+(y1-y0)*np.linspace(0,1,ny)**power
    v=[(x,y,ground(x,y)) for y in Y for x in X];f=[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)];return add('sand',mesh('sand',v,f),sand,True)
patch(-13,13,-15,4,900,760);patch(-190,190,3.9,330,420,420,2.2)
if 'far' in ''.join(JOBS):patch(-75,75,-75,-14.95,700,620)
for s in(-1,1):patch(min(s*12.9,s*60),max(s*12.9,s*60),-15,4,160,100)
# ---------- the stone: one slab, its top broken away
OUT_=[(-8,-1.2),(8,-1.2),(8.05,3.3),(7.5,3.9),(7.3,4.9),(6.3,5.35),(5.9,6.5),(4.7,6.9),(4.3,7.9),(2.6,8.15),(1.7,8.0),(-3.2,8.35),(-5.4,8.2),(-6.1,8.5),(-7.6,8.3),(-8.1,7.6)]
def slab(poly,y0,y1,vox,amp,seed):
    n=len(poly);o=add('slab',mesh('slab',[(x,y0,z) for x,z in poly]+[(x,y1,z) for x,z in poly],[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)]),rock)
    bpy.context.view_layer.objects.active=o;mod(o,'REMESH',mode='VOXEL',voxel_size=vox);dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));o.modifiers.clear();o.data=me
    V=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',V);V=V.reshape(-1,3);N=np.array([v.normal[:] for v in me.vertices])
    for i,(p,q) in enumerate(zip(V,N)):
        flat=abs(q[1]);k=.05*nz(p[0],p[2],seed,.4)+.022*nz(p[0]*.35,p[2],seed+4,2.2)+(1-flat)*(.32*nz(p[0],p[1]+p[2],seed+8,1.1)+.12*nz(p[0]+p[1],p[2],seed+2,3.4))
        V[i]=p+q*k*amp
    me.vertices.foreach_set('co',V.ravel());me.materials.clear();me.materials.append(rock);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.update();return o
wall=slab(OUT_,0,1.7,.055,1,1)
for i in range(16):   # what fell off it
    a=R.uniform(.25,1.15);x=R.choice((R.uniform(4.5,9.8),R.uniform(4.5,9.8),R.uniform(-10.5,-7.2)));y=R.uniform(-3.2,-.3);n=R.randint(5,7)
    o=slab([(a*math.cos(2*math.pi*k/n)*R.uniform(.7,1.1),a*.75*math.sin(2*math.pi*k/n)*R.uniform(.7,1.1)) for k in range(n)],-a*.45,a*.45,.055,.6,i+20);o.location=(x,y,ground(x,y)+a*.12);o.rotation_euler=(R.uniform(-.5,.5),R.uniform(-.6,.6),R.uniform(0,6))
for x,y,w,h in((-70,165,17,15),(-52,190,8,10),(88,210,24,13),(58,175,6,17)):   # far ruins, almost lost in the dust
    o=box((x,y,h/2-3),(w,7,h+6),rock,.5);o.rotation_euler=(0,.03,R.uniform(-.3,.3))
# ---------- the person: hood and long cloak, blown a little to the right
def cloaked(px,py,face=0.):
    before=set(col.objects);H=lambda a,t:(1-t)**.8*(.10*math.sin(a*9+2*math.sin(a*2))+.045*math.sin(a*17+1.3+3*t))+.02*math.sin(a*5+6*t)
    rings([(.05,.02,-.05,.43,.36),(.04,.01,.25,.365,.30),(.02,0,.62,.30,.235),(.005,0,.98,.262,.195),(0,0,1.22,.262,.178),(0,0,1.36,.232,.158),(0,.005,1.44,.158,.128),(0,.01,1.49,.108,.108)],wrap,n=220,fold=H,sub=14)
    rings([(0,.0,1.43,.150,.150),(0,.0,1.49,.128,.140),(0,.012,1.57,.121,.146),(0,.018,1.65,.120,.146),(0,.012,1.72,.104,.128),(0,-.004,1.775,.068,.088),(0,-.018,1.80,.022,.032)],wrap,n=120,fold=lambda a,t:.022*math.sin(a*7+4*t)+.012*math.sin(a*13),sub=10)
    rings([(0,0,1.335,.262,.190),(0,0,1.40,.226,.178),(0,.004,1.455,.165,.150),(0,.006,1.50,.128,.128)],wrap,n=160,fold=lambda a,t:.035*math.sin(a*6+7*t)+.02*math.sin(a*11+9*t),sub=10)
    # a loose end of the cloak in the wind
    nx,ny=60,50;v=[]
    for j in range(ny):
        for i in range(nx):
            s,t=i/(nx-1),j/(ny-1);v.append((.17+s*(.30+.42*t),-.12-.10*s+.055*math.sin(s*9+t*3)*(s**.7),1.30-t*1.02-.14*s*(1-t)+.05*math.sin(s*7+2*t)*s))
    q=add('tail',mesh('tail',v,[(j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i) for j in range(ny-1) for i in range(nx-1)]),wrap,True);mod(q,'SOLIDIFY',thickness=.012)
    e=bpy.data.objects.new('person',None);col.objects.link(e)
    for o in set(col.objects)-before-{e}:o.parent=e
    e.location=(px,py,ground(px,py)-.02);e.rotation_euler=(0,0,face);return e
who=cloaked(0,-5)
# ---------- real AbiLang, cut into the stone for the close shot (height picture made by carving.py)
def engrave():
    m=rock.copy();m.name='carved';t=m.node_tree;p=[n for n in t.nodes if n.type=='BSDF_PRINCIPLED'][0];g=t.nodes.new('ShaderNodeNewGeometry');sp=t.nodes.new('ShaderNodeSeparateXYZ');cb=t.nodes.new('ShaderNodeCombineXYZ');t.links.new(g.outputs['Position'],sp.inputs[0])
    for i,(o_,sc,off) in enumerate(((0,1/16,.5),(2,1/8.6,0))):
        q=t.nodes.new('ShaderNodeMath');q.operation='MULTIPLY_ADD';q.inputs[1].default_value=sc;q.inputs[2].default_value=off;t.links.new(sp.outputs[o_],q.inputs[0]);t.links.new(q.outputs[0],cb.inputs[i])
    im=t.nodes.new('ShaderNodeTexImage');im.image=bpy.data.images.load(os.path.join(HERE,'out','carving.png'));im.image.colorspace_settings.name='Non-Color';im.extension='EXTEND';im.interpolation='Cubic';t.links.new(cb.outputs[0],im.inputs['Vector'])
    old=p.inputs['Normal'].links[0].from_socket;b=t.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=1;b.inputs['Distance'].default_value=.09;t.links.new(im.outputs[0],b.inputs['Height']);t.links.new(old,b.inputs['Normal']);t.links.new(b.outputs[0],p.inputs['Normal'])
    c0=p.inputs['Base Color'].links[0].from_socket;k=t.nodes.new('ShaderNodeMapRange');k.inputs['To Min'].default_value=.16;t.links.new(im.outputs[0],k.inputs['Value']);x=t.nodes.new('ShaderNodeMixRGB');x.blend_type='MULTIPLY';x.inputs[0].default_value=1;t.links.new(c0,x.inputs[1]);t.links.new(k.outputs[0],x.inputs[2]);t.links.new(x.outputs[0],p.inputs['Base Color']);return m
carved=engrave() if 'carve' in JOBS else None
# ---------- low sun from the left, warm sky, blue shade
sun=bpy.data.lights.new('sun','SUN');sun.energy=7;sun.angle=.012;sun.color=(1,.70,.42);so=bpy.data.objects.new('sun',sun);col.objects.link(so)
def sunfrom(x,y,z):so.rotation_euler=Vector((x,y,z)).to_track_quat('Z','Y').to_euler()
W_=bpy.data.worlds.new('w');S.world=W_
try:W_.use_nodes=True
except Exception:pass
t=W_.node_tree;t.nodes.clear();N_=t.nodes.new;g=N_('ShaderNodeTexCoord');sx=N_('ShaderNodeSeparateXYZ');r=N_('ShaderNodeValToRGB');bg=N_('ShaderNodeBackground');wo=N_('ShaderNodeOutputWorld')
t.links.new(g.outputs['Generated'],sx.inputs[0]);t.links.new(sx.outputs[2],r.inputs[0]);t.links.new(r.outputs[0],bg.inputs[0]);t.links.new(bg.outputs[0],wo.inputs[0]);bg.inputs[1].default_value=.8
el=r.color_ramp.elements;el[0].position=0;el[0].color=(.84,.53,.31,1);el[1].position=1;el[1].color=(.05,.09,.15,1)
for p_,c_ in((.09,(.72,.47,.30,1)),(.25,(.36,.31,.29,1)),(.5,(.13,.17,.22,1))):q=el.new(p_);q.color=c_
# ---------- camera and render settings
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);col.objects.link(co);S.camera=co;cam.sensor_fit='VERTICAL';cam.sensor_height=24;cam.clip_start=.05;cam.clip_end=900
S.render.engine='CYCLES';cp=bpy.context.preferences.addons['cycles'].preferences;cp.compute_device_type='ONEAPI';cp.get_devices_for_type('ONEAPI')
for d in cp.devices:d.use=d.type=='ONEAPI'
c=S.cycles;c.device='GPU';c.samples=SP;c.use_adaptive_sampling=True;c.adaptive_threshold=.03;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=4;c.sample_clamp_indirect=4
S.render.use_persistent_data=True;S.render.image_settings.file_format='PNG'
try:S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
except Exception as e:print(e)
# name: camera, target, lens, shape, height, sun direction
SHOT={'far':((-13,-46,2.6),(3.5,0,5.2),2.3,2.4,600,(-1,.20,.27)),'front':((0,-14,1.7),(0,0,3.0),1.75,2.4,1200,(-1,.20,.27)),'carve':((-6.6,-4.3,2.5),(-4.15,0,4.75),1.35,1.9,760,(-1,-.30,.55)),'low':((.95,-7.7,.75),(-.35,0,4.1),1.25,1.35,900,(-1,.16,.24))}
def aim(n):
    ro,ta,F,asp,h,s=SHOT[n];co.location=ro;co.rotation_euler=(Vector(ta)-Vector(ro)).to_track_quat('-Z','Y').to_euler();cam.lens=F*12/1.08;sunfrom(*s)
    S.render.resolution_y=round(h*SC);S.render.resolution_x=round(h*SC*asp);S.render.resolution_percentage=100
    if carved:wall.data.materials[0]=carved if n=='carve' else rock
def shoot(f):S.render.filepath=os.path.join(DIR,f+'.png');t=time.time();bpy.ops.render.render(write_still=True);print('SHOT',f,'%.1fs'%(time.time()-t),flush=True)
for J in JOBS:
    if ':' not in J:aim(J);shoot('st-'+J)
D=[j[:-6] for j in JOBS if ':depth' in j]
if D:   # depth from 0 to 40 units
    carved=None   # so aim() leaves the depth material on the wall
    k=M('depth');cd=k.n('ShaderNodeCameraData');mr=k.n('ShaderNodeMapRange');mr.inputs['From Min'].default_value=0;mr.inputs['From Max'].default_value=40;e=k.n('ShaderNodeEmission')
    k.l(cd.outputs['View Z Depth'],mr.inputs['Value']);k.l(mr.outputs[0],e.inputs['Strength']);k.l(e.outputs[0],k.out.inputs['Surface'])
    for o in col.objects:
        if o.type=='LIGHT':o.hide_render=True
        elif o.type=='MESH':o.data.materials.clear();o.data.materials.append(k.m)
    r.color_ramp.elements[0].color=(1,1,1,1)
    for q in list(r.color_ramp.elements):q.color=(1,1,1,1)
    bg.inputs[1].default_value=1;c.samples=8;c.use_denoising=False;c.max_bounces=0;S.view_settings.view_transform='Raw';S.view_settings.look='None'
    for n in D:mr.inputs['From Max'].default_value=80 if n=='far' else 40;aim(n);shoot('st-'+n+'-depth')
