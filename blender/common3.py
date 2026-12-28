import bpy,math,random,os,time,sys
import numpy as np
from mathutils import Vector,noise
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;col=S.collection
def link(o):col.objects.link(o);return o
def mesh(name,V,F,mat=None,smooth=True):
    me=bpy.data.meshes.new(name);V=np.asarray(V,'f');F=np.asarray(F,'i');n=F.shape[1]
    me.vertices.add(len(V));me.vertices.foreach_set('co',V.ravel());me.loops.add(F.size);me.loops.foreach_set('vertex_index',F.ravel());me.polygons.add(len(F));me.polygons.foreach_set('loop_start',(np.arange(len(F))*n).astype('i'))
    me.update(calc_edges=True);me.validate()
    me.polygons.foreach_set('use_smooth',np.full(len(me.polygons),bool(smooth)))
    if mat:me.materials.append(mat)
    return link(bpy.data.objects.new(name,me))
def quads(h,w,wrap=False):
    i=np.arange(h*w).reshape(h,w)
    if wrap:i=np.concatenate([i,i[:,:1]],1)
    return np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
class Mat:
    def __init__(s,name):
        s.m=bpy.data.materials.new(name)
        try:s.m.use_nodes=True
        except Exception:pass
        s.t=s.m.node_tree;s.t.nodes.clear();s.out=s.n('ShaderNodeOutputMaterial')
    def n(s,k):return s.t.nodes.new(k)
    def l(s,a,b):s.t.links.new(a,b)
def rough(name,c1,c2,scale=3,ro=.85,bump=.5,dist=.05,stretch=(1,1,1),fine=30,sheen=0,clear=0):
    k=Mat(name);b=k.n('ShaderNodeBsdfPrincipled');k.l(b.outputs[0],k.out.inputs[0]);b.inputs['Roughness'].default_value=ro
    g=k.n('ShaderNodeNewGeometry');mp=k.n('ShaderNodeMapping');mp.inputs['Scale'].default_value=stretch;k.l(g.outputs['Position'],mp.inputs[0])
    a=k.n('ShaderNodeTexNoise');a.inputs['Scale'].default_value=scale;a.inputs['Detail'].default_value=9;a.inputs['Roughness'].default_value=.62;k.l(mp.outputs[0],a.inputs['Vector'])
    f=k.n('ShaderNodeTexNoise');f.inputs['Scale'].default_value=fine;f.inputs['Detail'].default_value=6;k.l(mp.outputs[0],f.inputs['Vector'])
    r=k.n('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.32;r.color_ramp.elements[1].position=.70;r.color_ramp.elements[0].color=(*c1,1);r.color_ramp.elements[1].color=(*c2,1);k.l(a.outputs[0],r.inputs[0]);k.l(r.outputs[0],b.inputs['Base Color'])
    ad=k.n('ShaderNodeMath');ad.operation='MULTIPLY_ADD';k.l(f.outputs[0],ad.inputs[0]);ad.inputs[1].default_value=.45;k.l(a.outputs[0],ad.inputs[2])
    u=k.n('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=dist;k.l(ad.outputs[0],u.inputs['Height']);k.l(u.outputs[0],b.inputs['Normal'])
    if sheen:b.inputs['Sheen Weight'].default_value=sheen
    return k.m
def glow(c,e):
    k=Mat('glow');x=k.n('ShaderNodeEmission');x.inputs[0].default_value=(*c,1);x.inputs[1].default_value=e;k.l(x.outputs[0],k.out.inputs[0]);return k.m
def fogbox(loc,size,dens,colr=(.9,.9,.9),aniso=.3,noisy=0,scale=.2):
    k=Mat('fog');v=k.n('ShaderNodeVolumePrincipled');v.inputs['Color'].default_value=(*colr,1);v.inputs['Anisotropy'].default_value=aniso;v.inputs['Density'].default_value=dens
    if noisy:
        g=k.n('ShaderNodeNewGeometry');t=k.n('ShaderNodeTexNoise');t.inputs['Scale'].default_value=scale;t.inputs['Detail'].default_value=5;k.l(g.outputs['Position'],t.inputs['Vector']);m=k.n('ShaderNodeMapRange');m.inputs['From Min'].default_value=noisy;m.inputs['From Max'].default_value=.75;m.inputs['To Max'].default_value=dens;k.l(t.outputs[0],m.inputs[0]);k.l(m.outputs[0],v.inputs['Density'])
    k.l(v.outputs[0],k.out.inputs['Volume']);x,y,z=[q/2 for q in size]
    V=[(a*x,b*y,c*z) for a in(-1,1) for b in(-1,1) for c in(-1,1)];o=mesh('fog',V,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],k.m,False);o.location=loc;return o
def area(loc,ta,sx,sy,e,c,seen=False):
    L=bpy.data.lights.new('a','AREA');L.shape='RECTANGLE';L.size=sx;L.size_y=sy;L.energy=e;L.color=c;o=link(bpy.data.objects.new('a',L));o.location=loc;o.rotation_euler=(Vector(ta)-Vector(loc)).to_track_quat('-Z','Y').to_euler();o.visible_camera=seen;return o
def sun(d,e,c,ang=.01):
    L=bpy.data.lights.new('s','SUN');L.energy=e;L.color=c;L.angle=ang;o=link(bpy.data.objects.new('s',L));o.rotation_euler=(-Vector(d)).to_track_quat('-Z','Y').to_euler();return o
W=bpy.data.worlds.new('w');S.world=W
try:W.use_nodes=True
except Exception:pass
if not W.node_tree.nodes:
    bg=W.node_tree.nodes.new('ShaderNodeBackground');wo=W.node_tree.nodes.new('ShaderNodeOutputWorld');W.node_tree.links.new(bg.outputs[0],wo.inputs[0])
bg=[n for n in W.node_tree.nodes if n.type=='BACKGROUND'][0]
def world(c,e):bg.inputs[0].default_value=(*c,1);bg.inputs[1].default_value=e
cam=bpy.data.cameras.new('c');co=link(bpy.data.objects.new('c',cam));S.camera=co;cam.sensor_width=36;cam.clip_end=5000
def look(ro,ta,lens,w,h,roll=0):
    co.location=ro;q=(Vector(ta)-Vector(ro)).to_track_quat('-Z','Y');co.rotation_euler=q.to_euler();co.rotation_euler.rotate_axis('Z',roll);cam.lens=lens;S.render.resolution_x=int(w);S.render.resolution_y=int(h);S.render.resolution_percentage=100
S.render.engine='CYCLES';cp=bpy.context.preferences.addons['cycles'].preferences;cp.compute_device_type='ONEAPI';cp.get_devices_for_type('ONEAPI')
for d in cp.devices:d.use=d.type=='ONEAPI'
C=S.cycles;C.device='GPU';C.use_adaptive_sampling=True;C.adaptive_threshold=.03;C.use_denoising=True;C.denoiser='OPENIMAGEDENOISE';C.max_bounces=5;C.volume_bounces=1;C.transparent_max_bounces=12;C.sample_clamp_indirect=4
S.render.image_settings.file_format='PNG';S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
def shoot(p,sp,clear=False):
    C.samples=sp;S.render.film_transparent=clear;S.render.image_settings.color_mode='RGBA' if clear else 'RGB';S.render.filepath=os.path.abspath(p);t=time.time();bpy.ops.render.render(write_still=True);print('SHOT',p,'%.1fs'%(time.time()-t),flush=True)
def depth(p,near,far):
    k=Mat('depth');cd=k.n('ShaderNodeCameraData');mr=k.n('ShaderNodeMapRange');mr.inputs['From Min'].default_value=near;mr.inputs['From Max'].default_value=far;mr.inputs['To Min'].default_value=1;mr.inputs['To Max'].default_value=0;e=k.n('ShaderNodeEmission');k.l(cd.outputs['View Z Depth'],mr.inputs[0]);k.l(mr.outputs[0],e.inputs['Strength']);k.l(e.outputs[0],k.out.inputs[0])
    for o in col.objects:
        if o.name.startswith('fog') or o.type=='LIGHT' or o.name.startswith('skip'):o.hide_render=True
    bpy.context.view_layer.material_override=k.m;world((0,0,0),0);S.view_settings.view_transform='Raw';S.view_settings.look='None';C.use_denoising=False;shoot(p,8)
