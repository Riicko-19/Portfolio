# The Door: corridor + Duncan. Same camera as the web page's shield shot, so ink and film line up.
# blender -b --factory-startup -P corridor.py -- out.png width samples shield(0/1) [plate|depth]
# plate and depth are for the web page: 2.4:1 with 8% spare all round
import bpy,sys,math,random,time
from mathutils import Vector,noise
import numpy as np
A=sys.argv[sys.argv.index('--')+1:];OUT,W,SPP,SH=A[0],int(A[1]),int(A[2]),int(A[3])
MODE=A[4] if len(A)>4 else 'still'
random.seed(7);bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;col=S.collection
def add(name,me,mat=None,smooth=False):
    o=bpy.data.objects.new(name,me);col.objects.link(o)
    if mat:me.materials.append(mat)
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    return o
def mesh(n,v,f):
    m=bpy.data.meshes.new(n);m.from_pydata(v,[],f);m.update();return m
def mod(o,t,**k):
    m=o.modifiers.new(t,t)
    for a,b in k.items():setattr(m,a,b)
    return m
def box(c,s,mat,bev=.02,rot=(0,0,0)):
    x,y,z=[q/2 for q in s];v=[(i*x,j*y,k*z) for i in(-1,1) for j in(-1,1) for k in(-1,1)]
    o=add('box',mesh('box',v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]),mat)
    o.location=c;o.rotation_euler=rot
    if bev:mod(o,'BEVEL',width=bev,segments=2)
    return o
# ---------- materials
class M:
    def __init__(s,name):
        s.m=bpy.data.materials.new(name)
        try:s.m.use_nodes=True
        except Exception:pass
        s.t=s.m.node_tree;s.t.nodes.clear();s.out=s.n('ShaderNodeOutputMaterial')
    def n(s,t,**k):
        x=s.t.nodes.new(t)
        for a,b in k.items():
            if hasattr(x,a) and a not in x.inputs:setattr(x,a,b)
            else:x.inputs[a.replace('_',' ')].default_value=b
        return x
    def l(s,a,b):s.t.links.new(a,b)
def surface(name,dark,light,scale,rough,bump,stretch=(1,1,1),metal=0,fine=60,dist=.02):
    k=M(name);tc=k.n('ShaderNodeTexCoord');mp=k.n('ShaderNodeMapping');geo=k.n('ShaderNodeNewGeometry')
    mp.inputs['Scale'].default_value=stretch;k.l(geo.outputs['Position'],mp.inputs['Vector'])
    a=k.n('ShaderNodeTexNoise');a.inputs['Scale'].default_value=scale;a.inputs['Detail'].default_value=9;a.inputs['Roughness'].default_value=.62;k.l(mp.outputs[0],a.inputs['Vector'])
    b=k.n('ShaderNodeTexNoise');b.inputs['Scale'].default_value=fine;b.inputs['Detail'].default_value=5;k.l(mp.outputs[0],b.inputs['Vector'])
    r=k.n('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.32;r.color_ramp.elements[1].position=.7;r.color_ramp.elements[0].color=(*dark,1);r.color_ramp.elements[1].color=(*light,1);k.l(a.outputs[0],r.inputs[0])
    p=k.n('ShaderNodeBsdfPrincipled');k.l(r.outputs[0],p.inputs['Base Color']);p.inputs['Metallic'].default_value=metal
    mr=k.n('ShaderNodeMapRange');mr.inputs['To Min'].default_value=rough[0];mr.inputs['To Max'].default_value=rough[1];mr.inputs['From Min'].default_value=.3;mr.inputs['From Max'].default_value=.7;k.l(a.outputs[0],mr.inputs['Value']);k.l(mr.outputs[0],p.inputs['Roughness'])
    b1=k.n('ShaderNodeBump');b1.inputs['Strength'].default_value=bump;b1.inputs['Distance'].default_value=dist;k.l(a.outputs[0],b1.inputs['Height'])
    b2=k.n('ShaderNodeBump');b2.inputs['Strength'].default_value=bump*.5;b2.inputs['Distance'].default_value=dist*.15;k.l(b.outputs[0],b2.inputs['Height']);k.l(b1.outputs[0],b2.inputs['Normal']);k.l(b2.outputs[0],p.inputs['Normal'])
    k.l(p.outputs[0],k.out.inputs['Surface']);return k.m
stone=surface('stone',(.075,.08,.082),(.21,.215,.21),1.1,(.55,.85),.55,(1,1,.35))
floor=surface('floor',(.05,.055,.058),(.16,.16,.15),.8,(.22,.62),.35)
cloth=surface('cloth',(.018,.02,.022),(.045,.047,.048),9,(.75,.95),.8,(1,1,.25),fine=260,dist=.03)
armor=surface('armor',(.03,.032,.034),(.075,.078,.08),14,(.32,.55),.3,metal=.55,fine=120,dist=.01)
skin=surface('skin',(.20,.115,.08),(.29,.17,.12),16,(.5,.62),.2,fine=200,dist=.004)
hair=surface('hair',(.008,.006,.005),(.022,.016,.012),30,(.4,.6),1.,(1,1,.2),fine=180,dist=.02)
steel=surface('steel',(.42,.44,.46),(.6,.62,.64),30,(.16,.3),.08,metal=1,dist=.002)
# ---------- corridor (x right, y forward, z up)
for side in(-1,1):
    z=0
    for h in(2.1,1.35,2.9,1.7,3.2,2.4):
        y=-3
        while y<12:
            w=random.choice((1.5,3.,3.));box((side*(3.65+random.uniform(-.012,.022)),y+w/2,z+h/2),(.5,w-.018,h-.018),stone,.014);y+=w
        z+=h
    for i in range(5):
        y=-1.5+3*i
        z=0
        for h in(3.0,4.2,6.2):box((side*3.25,y,z+h/2),(.72,.64,h-.014),stone,.03);z+=h
        for zz in(1.7,5.1,8.5):box((side*3.18,y,zz),(1.0,.86,.17),stone,.02)
y=-4
while y<13:
    x=-3.4
    while x<3.3:
        box((x+.85,y+.85,-.1+random.uniform(-.005,.004)),(1.688,1.688,.2),floor,.012,(random.uniform(-.0016,.0016),random.uniform(-.0016,.0016),0));x+=1.7
    y+=1.7
box((0,4,13.2),(8,20,.4),stone,0)
DW,DH=1.05,3.7
for side in(-1,1):
    for z0,z1 in((0,2.2),(2.2,DH)):box((side*(DW+1.5),12.3,(z0+z1)/2),(3.0-.014,.6,z1-z0-.014),stone,.018)
for z0,z1 in((DH,5.4),(5.4,8.2),(8.2,13)):box((0,12.3,(z0+z1)/2),(8,.6,z1-z0-.016),stone,.018)
for q,d in((.16,.10),(.34,.05)):   # stepped frame
    for side in(-1,1):box((side*(DW+q/2),12-d,(DH+q)/2),(q,.14,DH+q),stone,.012)
    box((0,12-d,DH+q/2),(2*DW+2*q,.14,q),stone,.012)
# ---------- Duncan
P=Vector((0,7.5,0));body=[]
def tube(pts,rad,mat,n=28,sq=1.,sub=14,fold=None,caps=True):
    pts=[Vector(p) for p in pts];m=len(pts);C=[];R=[]
    def cr(a,b,c,d,t):return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3)
    for i in range(m-1):
        for j in range(sub if i<m-2 else sub+1):
            t=j/sub;g=lambda L:cr(L[max(i-1,0)],L[i],L[i+1],L[min(i+2,m-1)],t);C.append(g(pts));R.append(max(g(rad),.003))
    v=[];f=[];up=Vector((0,-1,0.01));K=len(C)
    for i,c in enumerate(C):
        d=(C[min(i+1,K-1)]-C[max(i-1,0)]).normalized();s=d.cross(up).normalized();u=s.cross(d).normalized();up=u
        for j in range(n):
            a=2*math.pi*j/n;r=R[i]*(1+(fold(a,i/(K-1)) if fold else 0));v.append(c+s*math.cos(a)*r+u*math.sin(a)*r*sq)
    for i in range(K-1):
        for j in range(n):f.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    if caps:f+= [tuple(range(n))[::-1],tuple(range((K-1)*n,K*n))]
    o=add('t',mesh('t',v,f),mat,True);o.location=P;return o
def rings(rs,mat,n=64,fold=None,cut=None,thick=0,sub=6):
    v=[];f=[];Z=[]
    for i in range(len(rs)-1):
        for j in range(sub):t=j/sub;t=t if thick else t;Z.append([a+(b-a)*t for a,b in zip(rs[i],rs[i+1])])
    Z.append(list(rs[-1]));K=len(Z)
    for i,(cx,cy,z,rx,ry) in enumerate(Z):
        for j in range(n):
            a=2*math.pi*j/n;k=1+(fold(a,i/(K-1)) if fold else 0);v.append((cx+math.cos(a)*rx*k,cy+math.sin(a)*ry*k,z))
    for i in range(K-1):
        for j in range(n):
            if cut and cut(2*math.pi*(j+.5)/n,i/(K-1)):continue
            f.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    if not thick:f+=[tuple(range(n))[::-1],tuple(range((K-1)*n,K*n))]
    o=add('r',mesh('r',v,f),mat,True);o.location=P
    if thick:mod(o,'SOLIDIFY',thickness=thick)
    mod(o,'SUBSURF',levels=1,render_levels=2);return o
def ball(c,s,mat,rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=18,radius=1,location=P+Vector(c),rotation=rot);o=bpy.context.object;o.scale=s;o.data.materials.append(mat);o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons));return o
wr=lambda f,a0:(lambda a,t:a0*noise.noise(Vector((math.cos(a)*1.6,math.sin(a)*1.6,t*f)))+a0*.6*math.sin(t*f*3.1+a*2)*noise.noise(Vector((a,t*4,3))))
ROOM=set(col.objects)
# body: see human.py
import os
HR_=os.path.dirname(os.path.abspath(__file__));exec(open(os.path.join(HR_,'human.py'),encoding='utf-8').read())
def body3(J,cl,ar,turned=False,B=1.):
    out=[]
    for (v,f),m in zip(human(J,B=B),(cl,ar)):
        if turned:v=[(-a,-b,c) for a,b,c in v]
        o=add('body',mesh('body',v,f),m,True);o.location=P;mod(o,'SMOOTH',factor=.5,iterations=3);out.append(o)
    return out
BODY=not globals().get('NOBODY')
if BODY:body3(GUARD,cloth,surface('plate',(.010,.011,.013),(.030,.033,.037),9,(.55,.8),.5,fine=120,dist=.008),B=1.17)
rust=surface('rust',(.10,.028,.010),(.20,.062,.022),9,(.75,.95),.8,(1,1,.25),fine=260,dist=.03)
# split coat tails, hung from the belt behind the legs
def skirt(a,t):return t*(.10*math.sin(a*9+.6)+.055*math.sin(a*17+2)+.10*noise.noise(Vector((math.cos(a)*2,math.sin(a)*2,t*1.5))))
rings([(.021,.032,.965,.192,.146),(.032,.053,.835,.222,.180),(.053,.096,.65,.262,.232),(.096,.16,.42,.305,.276)],rust,n=220,fold=skirt,cut=lambda a,t:abs(a-1.5*math.pi)<1.05+.35*t or abs(a-.5*math.pi)<.10*t,thick=.008,sub=16)
RH,LH=Vector(GUARD['haR']),Vector(GUARD['haL'])
def blade(h,tip,L0,w):
    d=(tip-h).normalized();side=d.cross(Vector((0,1,0))).normalized();n=side.cross(d);ln=(tip-h).length;v=[];f=[];K=16
    for i in range(K+1):
        t=i/K;c=h+d*(L0+(ln-L0)*t)+side*(.05*ln*(t*t-t));k=w*(1-.25*t)*(1 if t<.85 else max((1-t)/.15,.02))
        v+=[c-side*k,c+n*.0045,c+side*k,c-n*.0045]
    for i in range(K):
        for j in range(4):f.append((i*4+j,i*4+(j+1)%4,i*4+4+(j+1)%4,i*4+4+j))
    o=add('blade',mesh('blade',v,f),steel);o.location=P
    tube([h-d*.10,h-d*.03,h+d*.045,h+d*.06],[.018,.014,.015,.024],armor,n=16)
    a=Vector(side)
    ball(h,(.040,.042,.046),skin)
    for i in range(4):
        c=h+d*(-.036+.024*i);tube([c+n*.03+side*.012,c-side*.034,c-n*.034,c+side*.02-n*.018],[.0115,.0115,.011,.009],skin,n=12,sub=5)
blade(RH,Vector((-.34,-.42,2.02)),.06,.017);blade(LH,Vector((-.10,-.50,1.24)),.05,.013)
# head, hair and beard come from the close-up sculpt (face.py ... head)
from mathutils import Matrix
HD=[]
if BODY:
    with bpy.data.libraries.load(os.path.join(HR_,'out','head.blend')) as (src,dst):dst.objects=src.objects
    HD=dst.objects
X=Matrix.Translation(P+Vector((-.037,-.095,1.675)))@Matrix.Rotation(-.12,4,'Z')@Matrix.Rotation(.06,4,'X')@Matrix.Scale(.0107,4)
bpy.context.view_layer.update()
for o in HD:
    col.objects.link(o);bpy.context.view_layer.update();o.matrix_world=X@o.matrix_world
if BODY:
    fold2=lambda a,t:.07*math.sin(t*15+2*math.sin(a+.7))+.04*noise.noise(Vector((math.cos(a)*2,math.sin(a)*2,t*4)))
    rings([(-.028,-.030,1.435,.155,.128),(-.031,-.045,1.475,.128,.116),(-.034,-.055,1.520,.104,.104),(-.036,-.062,1.560,.094,.096)],rust,n=120,fold=fold2,thick=.012,sub=14)   # neck wrap
    rings([(.018,.022,.955,.176,.142),(.012,.018,.995,.172,.136),(.006,.012,1.040,.164,.128)],rust,n=120,fold=fold2,thick=.012,sub=14)   # sash
    tube([(.10,-.125,.99),(.125,-.165,.88),(.12,-.175,.74),(.135,-.165,.62)],[.030,.042,.050,.058],rust,sq=.28,fold=wr(6,.25))
# cold light glancing off the armour from high on each side
# ---------- shield
if SH:
    k=M('shield');lw=k.n('ShaderNodeLayerWeight');lw.inputs['Blend'].default_value=.12;ns=k.n('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=2.3;ns.inputs['Detail'].default_value=3;ns.inputs['Distortion'].default_value=2.5
    ge=k.n('ShaderNodeNewGeometry');k.l(ge.outputs['Position'],ns.inputs['Vector']);mu=k.n('ShaderNodeMath',operation='MULTIPLY_ADD');k.l(lw.outputs['Facing'],mu.inputs[0]);k.l(ns.outputs[0],mu.inputs[1]);mu.inputs[2].default_value=.004
    em=k.n('ShaderNodeEmission');em.inputs['Color'].default_value=(.10,.38,1,1);m2=k.n('ShaderNodeMath',operation='MULTIPLY');m2.inputs[1].default_value=.95;k.l(mu.outputs[0],m2.inputs[0]);k.l(m2.outputs[0],em.inputs['Strength'])
    tr=k.n('ShaderNodeBsdfTransparent');ad=k.n('ShaderNodeAddShader');k.l(tr.outputs[0],ad.inputs[0]);k.l(em.outputs[0],ad.inputs[1]);k.l(ad.outputs[0],k.out.inputs['Surface'])
    ball((0,-.05,1.03),(.98,.98,1.27),k.m)
if 'empty' in A:   # the room with nobody in it
    for o in set(col.objects)-ROOM:bpy.data.objects.remove(o)
# ---------- light, haze, camera
def area(loc,rot,sx,sy,e,c):
    L=bpy.data.lights.new('a','AREA');L.shape='RECTANGLE';L.size=sx;L.size_y=sy;L.energy=e;L.color=c;o=bpy.data.objects.new('a',L);o.location=loc;o.rotation_euler=rot;col.objects.link(o);o.visible_camera=False;return o
area((0,12.75,1.9),(-math.pi/2,0,0),2.0,3.6,620,(.74,.92,1))
for sx,en in((-1,13),(1,6)):   # hard side light, so plates and folds read
    lp=Vector((sx*2.7,6.1,2.7));area(lp,(Vector((0,7.5,1.05))-lp).to_track_quat('-Z','Y').to_euler(),.35,1.5,en,(.74,.92,1));S.collection.objects[-1].data.spread=.9
lp=Vector((-1.5,4.9,2.1));area(lp,(Vector((-.04,7.4,1.62))-lp).to_track_quat('-Z','Y').to_euler(),.5,.5,1.5,(.86,.94,1));S.collection.objects[-1].data.spread=.35   # soft light on the face
area((0,1.0,11.5),(0,0,0),5,6,10,(.45,.72,1))      # faint sky from far above
for sx in(-1,1):area((sx*2.6,9.2,3.4),(Vector((0,7.5,1.3))-Vector((sx*2.6,9.2,3.4))).to_track_quat('-Z','Y').to_euler(),.5,1.6,34,(.70,.9,1))
area((-1.2,4.6,2.6),(Vector((0,7.5,1.2))-Vector((-1.2,4.6,2.6))).to_track_quat('-Z','Y').to_euler(),1.6,1.6,17,(.5,.72,1))
g=M('glow');e=g.n('ShaderNodeEmission');e.inputs['Color'].default_value=(.74,.92,1,1);e.inputs['Strength'].default_value=5;g.l(e.outputs[0],g.out.inputs['Surface'])
o=add('sky',mesh('sky',[(-4,13.4,-1),(4,13.4,-1),(4,13.4,6),(-4,13.4,6)],[(0,1,2,3)]),g.m)
vm=M('haze');vs=vm.n('ShaderNodeVolumeScatter');vs.inputs['Density'].default_value=.013;vs.inputs['Anisotropy'].default_value=.45;vm.l(vs.outputs[0],vm.out.inputs['Volume']);box((0,4.4,6.4),(7.4,16.4,13.4),vm.m,0)
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);col.objects.link(co);S.camera=co
co.location=(0,3.5,1.45);co.rotation_euler=(Vector((0,7.5,1.2))-co.location).to_track_quat('-Z','Y').to_euler()
cam.sensor_fit='VERTICAL';cam.sensor_height=24;cam.lens=1.75*12;cam.clip_start=.05
cam.dof.use_dof=True;cam.dof.focus_distance=4.0;cam.dof.aperture_fstop=2.0
w=bpy.data.worlds.new('w');S.world=w
S.render.engine='CYCLES';cp=bpy.context.preferences.addons['cycles'].preferences;cp.compute_device_type='ONEAPI';cp.get_devices_for_type('ONEAPI')
for d in cp.devices:d.use=d.type=='ONEAPI'
c=S.cycles;c.device='GPU';c.samples=SPP;c.use_adaptive_sampling=True;c.adaptive_threshold=.03;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=5;c.diffuse_bounces=3;c.glossy_bounces=3;c.volume_bounces=1;c.transparent_max_bounces=6;c.sample_clamp_indirect=4;c.caustics_reflective=c.caustics_refractive=False
S.render.resolution_x=W;S.render.resolution_y=W*9//16;S.render.resolution_percentage=100
try:S.view_settings.view_transform='AgX';S.view_settings.look='AgX - High Contrast'
except Exception as x:print('VIEW',x)
S.render.image_settings.file_format='PNG';S.render.filepath=bpy.path.abspath(OUT)
if MODE in('plate','depth'):
    cam.lens/=1.08;S.render.resolution_y=round(W/2.4)
if MODE=='depth':
    box((0,4.4,-.165),(8,18,.3),stone,0)   # close the gaps between slabs so the depth map has no holes
    for q in(-1,1):box((q*3.67,4.4,6),(.5,18,14),stone,0)
    k=M('depth');cd=k.n('ShaderNodeCameraData');mr=k.n('ShaderNodeMapRange');mr.inputs['From Min'].default_value=1;mr.inputs['From Max'].default_value=11;e=k.n('ShaderNodeEmission')
    k.l(cd.outputs['View Z Depth'],mr.inputs['Value']);k.l(mr.outputs[0],e.inputs['Strength']);k.l(e.outputs[0],k.out.inputs['Surface'])
    for o in col.objects:
        if o.type=='LIGHT' or (o.type=='MESH' and vm.m.name in o.data.materials):o.hide_render=True
        elif o.type=='MESH':o.data.materials.clear();o.data.materials.append(k.m)
    cam.dof.use_dof=False;c.use_denoising=False;c.max_bounces=0;S.view_settings.view_transform='Raw';S.view_settings.look='None'
if MODE!='lib':
    if MODE=='still':bpy.ops.wm.save_as_mainfile(filepath=OUT.rsplit('.',1)[0]+'.blend',check_existing=False)
    t=time.time();bpy.ops.render.render(write_still=True);print('RENDERED %.1fs'%(time.time()-t))
