# Three staged incidents seen by a security camera, for the SHAR demo. No real footage: people from people.py, places built here.
# blender -b -P blender/shar.py -- scene outdir width samples first last step
import bpy,sys,os,math,time,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from people import *
a=sys.argv[sys.argv.index('--')+1:];WHAT,OUT,WID,SPP,F0,F1,ST=a[0],a[1],int(a[2]),int(a[3]),int(a[4]),int(a[5]),int(a[6]);FPS=15;pi=math.pi
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
S=bpy.context.scene;COL=S.collection;rng=np.random.default_rng(4)
# ---- materials and pieces
def mat(name,rgb,rough=.6,var=.12,scale=3.,bump=.0,metal=0.,emit=0.,dirt=0.,wet=None,tile=None,grout=(.10,.10,.10),coat=0.):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;N=nt.nodes;L=nt.links;b=N['Principled BSDF'];b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat
    if emit:b.inputs['Emission Color'].default_value=(*rgb,1);b.inputs['Emission Strength'].default_value=emit;b.inputs['Base Color'].default_value=(*rgb,1);return m
    g=N.new('ShaderNodeNewGeometry');n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=9;n.inputs['Roughness'].default_value=.62;L.new(g.outputs['Position'],n.inputs['Vector'])
    r=N.new('ShaderNodeMapRange');r.inputs[1].default_value=.3;r.inputs[2].default_value=.7;r.inputs[3].default_value=1-var;r.inputs[4].default_value=1+var;L.new(n.outputs[0],r.inputs[0]);c=None
    def mul(x,f):
        q=N.new('ShaderNodeMix');q.data_type='RGBA';q.blend_type='MULTIPLY';q.inputs[0].default_value=1
        L.new(x,q.inputs[6]) if not isinstance(x,tuple) else setattr(q.inputs[6],'default_value',(*x,1));L.new(f,q.inputs[7]);return q.outputs[2]
    base=rgb
    if tile:
        bk=N.new('ShaderNodeTexBrick');mp=N.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=tile[3] if len(tile)>3 else (0,0,0);L.new(g.outputs['Position'],mp.inputs[0]);L.new(mp.outputs[0],bk.inputs['Vector']);bk.offset=tile[2];bk.inputs['Scale'].default_value=1;bk.inputs['Brick Width'].default_value=tile[0];bk.inputs['Row Height'].default_value=tile[1];bk.inputs['Mortar Size'].default_value=.006;bk.inputs['Mortar Smooth'].default_value=.3
        bk.inputs['Color1'].default_value=(*rgb,1);bk.inputs['Color2'].default_value=(*[v*.86 for v in rgb],1);bk.inputs['Mortar'].default_value=(*grout,1);base=bk.outputs[0]
    col=mul(base,r.outputs[0])
    if dirt:
        d=N.new('ShaderNodeTexNoise');d.inputs['Scale'].default_value=scale*.22;d.inputs['Detail'].default_value=12;d.inputs['Roughness'].default_value=.7;L.new(g.outputs['Position'],d.inputs['Vector']);e=N.new('ShaderNodeMapRange');e.inputs[1].default_value=.42;e.inputs[2].default_value=.72;e.inputs[3].default_value=1;e.inputs[4].default_value=1-dirt;L.new(d.outputs[0],e.inputs[0]);col=mul(col,e.outputs[0])
    L.new(col,b.inputs['Base Color'])
    if wet:   # puddles: smooth where the slow noise is low
        d=N.new('ShaderNodeTexNoise');d.inputs['Scale'].default_value=wet;d.inputs['Detail'].default_value=5;L.new(g.outputs['Position'],d.inputs['Vector']);e=N.new('ShaderNodeMapRange');e.inputs[1].default_value=.44;e.inputs[2].default_value=.56;e.inputs[3].default_value=.05;e.inputs[4].default_value=rough;L.new(d.outputs[0],e.inputs[0]);L.new(e.outputs[0],b.inputs['Roughness'])
    else:
        e=N.new('ShaderNodeMapRange');e.inputs[3].default_value=max(.03,rough-.12);e.inputs[4].default_value=min(1,rough+.12);L.new(n.outputs[0],e.inputs[0]);L.new(e.outputs[0],b.inputs['Roughness'])
    if bump:
        k=N.new('ShaderNodeBump');k.inputs['Strength'].default_value=bump;k.inputs['Distance'].default_value=.01;f=N.new('ShaderNodeTexNoise');f.inputs['Scale'].default_value=scale*14;f.inputs['Detail'].default_value=6;L.new(g.outputs['Position'],f.inputs['Vector']);L.new(f.outputs[0],k.inputs['Height']);L.new(k.outputs[0],b.inputs['Normal'])
    return m
def box(lo,hi,m,bev=.006,name='box'):
    lo,hi=np.array(lo,float),np.array(hi,float);bpy.ops.mesh.primitive_cube_add(size=1,location=(lo+hi)/2);o=bpy.context.object;o.scale=hi-lo;o.name=name;bpy.ops.object.transform_apply(location=False,scale=True);o.data.materials.append(m)
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=2
    return o
def rod(p,q,r,m,n=14):
    p,q=Vector(p),Vector(q);bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=(q-p).length,location=(p+q)/2,vertices=n);o=bpy.context.object;o.rotation_mode='QUATERNION';o.rotation_quaternion=(q-p).to_track_quat('Z','Y');o.data.materials.append(m)
    for f in o.data.polygons:f.use_smooth=len(f.vertices)==4
    return o
def words(t,loc,size,m,rot=(pi/2,0,0),al='CENTER'):
    c=bpy.data.curves.new(t,'FONT');c.body=t;c.size=size;c.align_x=al;c.align_y='CENTER';c.extrude=.004;o=bpy.data.objects.new(t,c);o.location=loc;o.rotation_euler=rot;c.materials.append(m);COL.objects.link(o);return o
def area(loc,to,size,power,rgb,sy=None,spec=1.):
    l=bpy.data.lights.new('a','AREA');l.specular_factor=spec;l.energy=power;l.color=rgb;l.size=size
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new('a',l);o.location=loc;o.rotation_mode='QUATERNION';o.rotation_quaternion=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y');COL.objects.link(o);return o
def spot(loc,to,power,rgb,ang=1.6,r=.12):
    l=bpy.data.lights.new('s','SPOT');l.energy=power;l.color=rgb;l.spot_size=ang;l.spot_blend=.6;l.shadow_soft_size=r;o=bpy.data.objects.new('s',l);o.location=loc;o.rotation_mode='QUATERNION';o.rotation_quaternion=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y');COL.objects.link(o);return o
def world(rgb,k):w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;b=w.node_tree.nodes['Background'];b.inputs[0].default_value=(*rgb,1);b.inputs[1].default_value=k
def camera(loc,to,lens):
    c=bpy.data.cameras.new('c');c.lens=lens;o=bpy.data.objects.new('c',c);o.location=loc;o.rotation_mode='QUATERNION';o.rotation_quaternion=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y');COL.objects.link(o);S.camera=o
def soft(lo,hi,m,sub=3,pinch=.0):   # a stuffed shape
    o=box(lo,hi,m,0);s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=sub;
    for e in o.data.edges:pass
    o.data.attributes.new('crease_edge','FLOAT','EDGE');at=o.data.attributes['crease_edge']
    for d in at.data:d.value=.55
    for f in o.data.polygons:f.use_smooth=True
    return o
def join(obs,name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:
        o.select_set(True);bpy.context.view_layer.objects.active=o
        for md in list(o.modifiers):bpy.ops.object.modifier_apply(modifier=md.name)
    bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.join();o=bpy.context.object;o.name=name;bpy.ops.object.transform_apply();return o
def backpack(rgb=(.10,.12,.16)):   # origin at the top handle
    m=mat('pack',rgb,.75,.15,30,.4);d=mat('strap',(.02,.02,.022),.7);r=mat('zip',(.55,.12,.05),.6)
    P=[soft((-.17,-.12,-.47),(.17,.10,-.03),m),soft((-.13,-.19,-.42),(.13,-.08,-.19),m),box((-.10,-.195,-.215),(.10,-.185,-.205),r,0)]
    for g in(-1,1):P+=[rod((g*.09,.10,-.07),(g*.11,.14,-.22),.017,d),rod((g*.11,.14,-.22),(g*.13,.10,-.42),.015,d)]
    P+=[rod((-.05,.02,-.05),(-.04,.02,.0),.010,d),rod((.05,.02,-.05),(.04,.02,.0),.010,d),rod((-.04,.02,.0),(.04,.02,.0),.012,d)];return join(P,'pack')
def tote(rgb=(.30,.13,.06)):
    m=mat('tote',rgb,.45,.2,14,.3,coat=.2);d=mat('strap',(.12,.05,.025),.5);P=[soft((-.19,-.07,-.50),(.19,.07,-.20),m)]
    for y in(-.045,.045):P+=[rod((-.10,y,-.23),(-.05,y*.4,.0),.009,d),rod((.10,y,-.23),(.05,y*.4,.0),.009,d),rod((-.05,y*.4,0),(.05,y*.4,0),.009,d)]
    return join(P,'tote')
def carry(o,pts,first=1,yaw=None,tilt=None):   # pts: one position per frame
    o.rotation_mode='XYZ'
    for i,p in enumerate(pts):
        o.location=p;o.keyframe_insert('location',frame=first+i)
        o.rotation_euler=(tilt[i][0] if tilt is not None else 0,tilt[i][1] if tilt is not None else 0,yaw[i] if yaw is not None else 0);o.keyframe_insert('rotation_euler',frame=first+i)
def wear(rig,kind,rgb):   # a cap or a hood, fixed to the head
    b=rig.data.bones['Head'];h=np.array(b.head_local);m=mat('hat',rgb,.85,.12,40,.3)
    if kind=='cap':
        bpy.ops.mesh.primitive_uv_sphere_add(segments=28,ring_count=16,radius=1);o=bpy.context.object;o.scale=(.088,.108,.085);o.location=(0,h[1]-.012,h[2]+.125);bpy.ops.object.transform_apply()
        import bmesh;bm=bmesh.new();bm.from_mesh(o.data);z0=h[2]+.125;bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<z0-.002],context='VERTS');bm.to_mesh(o.data);bm.free();o.data.materials.append(m)
        bpy.ops.mesh.primitive_cylinder_add(radius=.085,depth=.008,location=(0,h[1]-.085,z0+.006),vertices=28);v=bpy.context.object;v.scale=(.95,1.15,1);v.rotation_euler=(.16,0,0);v.data.materials.append(m);o=join([o,v],'cap')
    else:   # hood: a shell round the head, open at the face, with a loose collar
        X,Y,Z=np.mgrid[-.17:.17:.006,-.20:.20:.006,-.20:.20:.006]
        import openvdb as vdb
        e=lambda c,r:(np.sqrt(((X-c[0])/r[0])**2+((Y-c[1])/r[1])**2+((Z-c[2])/r[2])**2)-1)*min(r)
        shell=np.maximum(e((0,.022,.025),(.118,.145,.158)),-e((0,.0,.01),(.103,.125,.140)));face=e((0,-.15,.0),(.080,.11,.115));D=np.maximum(shell,-face);cl=np.maximum(e((0,.02,-.125),(.150,.135,.062)),-e((0,.0,-.12),(.085,.080,.10)));k=.03;q=np.clip(.5+.5*(cl-D)/k,0,1);D=cl*(1-q)+D*q-k*q*(1-q);D+=.0012*np.sin(Z*60+7*np.sin(X*30))
        g=vdb.FloatGrid(1.);g.copyFromArray(np.clip(D,-.02,.02).astype('f4'));v,f=g.convertToQuads(0.);v=v*.006+[-.17,-.20,-.20]+[0,h[1]-.005,h[2]+.095]
        me=bpy.data.meshes.new('hood');me.from_pydata(v.tolist(),[],[tuple(int(i) for i in t[::-1]) for t in f]);o=bpy.data.objects.new('hood',me);COL.objects.link(o);me.materials.append(m)
    for f in o.data.polygons:f.use_smooth=True
    g=o.vertex_groups.new(name='Head');g.add(range(len(o.data.vertices)),1,'REPLACE');o.parent=rig;md=o.modifiers.new('a','ARMATURE');md.object=rig;return o
LEG={}
def cast(name,mv,hat=None,**k):
    rig,b,o=person(name,**k)
    if hat:wear(rig,*hat)
    LEG[name]=play(rig,mv);return rig
def rest(mv,n):   # hold the last frame, so nobody freezes early: repeat it with a little sway
    if len(mv)>=n:return mv
    k=n-len(mv);m=mv.copy();m.p=np.concatenate([m.p,np.repeat(m.p[-1:],k,0)]);m.q=np.concatenate([m.q,np.repeat(m.q[-1:],k,0)]);return m
def late(mv,sec):   # wait off camera first
    k=int(sec*FPS);m=mv.copy();m.p=np.concatenate([np.repeat(m.p[:1],k,0),m.p]);m.q=np.concatenate([np.repeat(m.q[:1],k,0),m.q]);return m
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'shar_'+WHAT+'.py'),encoding='utf-8').read())
# ---- render
S.render.engine='BLENDER_EEVEE';S.render.fps=FPS;S.render.resolution_x=WID;S.render.resolution_y=int(WID*.5625);S.eevee.taa_render_samples=SPP;S.view_settings.view_transform='AgX';S.render.image_settings.file_format='PNG'
try:S.eevee.use_raytracing=True;S.eevee.ray_tracing_options.resolution_scale='2'
except Exception as e:print('note',e)
os.makedirs(OUT,exist_ok=True)
for f in range(F0,F1+1,ST):
    t=time.time();S.frame_set(f);S.render.filepath=os.path.join(os.path.abspath(OUT),f'{WHAT}-{f:04d}.png');bpy.ops.render.render(write_still=True);print(f'SHOT {WHAT} {f} {time.time()-t:.1f}s',flush=True)
