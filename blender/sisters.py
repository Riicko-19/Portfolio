# Veiled sisters walking out of the fog and rain. blender -b --factory-startup -P sisters.py -- outdir width samples
import os,sys
A=sys.argv[sys.argv.index('--')+1:];OUT,WD,SP=A[0],int(A[1]),int(A[2])
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'common3.py')).read())
R=random.Random(5)
veil=Mat('veil');b=veil.n('ShaderNodeBsdfPrincipled');b.inputs['Base Color'].default_value=(.010,.010,.012,1);b.inputs['Roughness'].default_value=.62;b.inputs['Sheen Weight'].default_value=.35;b.inputs['Sheen Roughness'].default_value=.35
tr=veil.n('ShaderNodeBsdfTransparent');lw=veil.n('ShaderNodeLayerWeight');lw.inputs[0].default_value=.35;mr=veil.n('ShaderNodeMapRange');mr.inputs['To Min'].default_value=.62;mr.inputs['To Max'].default_value=1.;veil.l(lw.outputs['Facing'],mr.inputs[0]);mx=veil.n('ShaderNodeMixShader');veil.l(mr.outputs[0],mx.inputs[0]);veil.l(tr.outputs[0],mx.inputs[1]);veil.l(b.outputs[0],mx.inputs[2]);veil.l(mx.outputs[0],veil.out.inputs[0])
gown=rough('gown',(.004,.004,.005),(.012,.012,.014),6,.8,.2,.01,fine=200)
def lathe(prof,mat,n=48,sq=.78):
    a=np.linspace(0,2*np.pi,n,endpoint=False);V=[(r*math.cos(t),r*sq*math.sin(t),z) for z,r in prof for t in a];return mesh('body',V,quads(len(prof),n,True),mat)
PROF=[[(0,.32),(.5,.29),(1.0,.23),(1.28,.25),(1.42,.235),(1.50,.175),(1.57,.140),(1.66,.142),(1.78,.150),(1.88,.146),(1.97,.120),(2.03,.075),(2.06,.002)],
      [(0,.30),(.5,.27),(1.0,.21),(1.30,.23),(1.44,.22),(1.50,.12),(1.54,.07),(1.60,.09),(1.70,.112),(1.78,.115),(1.86,.09),(1.89,.002)],                         # bare head
      [(0,.32),(.5,.29),(1.0,.22),(1.30,.24),(1.45,.23),(1.52,.13),(1.56,.075),(1.62,.09),(1.72,.115),(1.80,.17),(1.86,.27),(1.90,.28),(1.95,.17),(2.05,.13),(2.09,.002)]] # wide hat, for the one in front
made=[]
for i in range(6):
    p=PROF[[0,1,0,1,0,2][i]];bod=lathe([(a+(c-a)*t,b+(d-b)*(3*t*t-2*t**3)) for (a,b),(c,d) in zip(p,p[1:]) for t in(0,.25,.5,.75)]+[p[-1]],gown);bod.modifiers.new('c','COLLISION');bod.collision.thickness_outer=.012;bod.collision.cloth_friction=12
    top=p[-1][0];rad=top+.12;n=110;u=np.linspace(-rad,rad,n);X,Y=np.meshgrid(u,u);rr=np.sqrt(X*X+Y*Y)+1e-6;m=np.maximum(abs(X),abs(Y))/rr;X,Y=X*m,Y*m
    rng=np.random.default_rng(i);Z=np.full_like(X,top+.03)+.02*np.sin(3*np.arctan2(Y,X)+i)*rr
    cl=mesh('veil',np.stack([X,Y,Z],-1).reshape(-1,3),quads(n,n),veil.m);cm=cl.modifiers.new('cloth','CLOTH');s=cm.settings;s.quality=7;s.mass=.18;s.tension_stiffness=12;s.compression_stiffness=12;s.shear_stiffness=4;s.bending_stiffness=.05;s.air_damping=1.0;cm.collision_settings.distance_min=.008;cm.collision_settings.use_self_collision=False;cm.point_cache.frame_end=80
    bpy.ops.object.effector_add(type='WIND',location=(-3,-.6,1),rotation=(0,math.pi/2,.25));w=bpy.context.object;w.field.strength=[420,520,360,600,470,90][i];w.field.noise=2.2;w.field.flow=.2
    fl=mesh('ground',[(-4,-4,0),(4,-4,0),(4,4,0),(-4,4,0)],[(0,1,2,3)]);fl.modifiers.new('c','COLLISION');fl.collision.cloth_friction=30
    for f in range(1,81):S.frame_set(f)
    dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(cl.evaluated_get(dg));bd=bpy.data.meshes.new_from_object(bod.evaluated_get(dg));bd.materials.clear();bd.materials.append(gown);me.materials.clear();me.materials.append(veil.m)
    for o in(cl,bod,fl,w):bpy.data.objects.remove(o)
    made.append((me,bd));print('veil',i,flush=True)
S.frame_set(1)
def sister(i,x,y,s=1,yaw=None):
    yaw=R.uniform(-.5,.5) if yaw is None else yaw
    for j,me in enumerate(made[i]):
        o=link(bpy.data.objects.new('sister',me));o.location=(x,y,0);o.rotation_euler=(R.uniform(-.015,.015),0,yaw);o.scale=(s,s,s)
        if j==0:q=o.modifiers.new('s','SUBSURF');q.levels=q.render_levels=1
sister(5,0,0,1.0,0)
for r in range(7):
    y=1.7+r*1.75
    for sd in(-1,1):
        for cx in(1.15,2.35,3.6,5.0):
            if r<1 and cx>4:continue
            sister(R.randint(0,4),sd*(cx+R.uniform(-.14,.14)+r*.10),y+cx*.35+R.uniform(-.3,.3),R.uniform(.94,1.04))
# wet stone floor
k=Mat('wet');b=k.n('ShaderNodeBsdfPrincipled');b.inputs['Base Color'].default_value=(.020,.022,.024,1);g=k.n('ShaderNodeNewGeometry');t=k.n('ShaderNodeTexNoise');t.inputs['Scale'].default_value=1.1;t.inputs['Detail'].default_value=8;k.l(g.outputs['Position'],t.inputs['Vector']);r=k.n('ShaderNodeMapRange');r.inputs['From Min'].default_value=.38;r.inputs['From Max'].default_value=.62;r.inputs['To Min'].default_value=.04;r.inputs['To Max'].default_value=.45;k.l(t.outputs[0],r.inputs[0]);k.l(r.outputs[0],b.inputs['Roughness'])
t2=k.n('ShaderNodeTexNoise');t2.inputs['Scale'].default_value=9;t2.inputs['Detail'].default_value=6;k.l(g.outputs['Position'],t2.inputs['Vector']);u=k.n('ShaderNodeBump');u.inputs['Strength'].default_value=.12;u.inputs['Distance'].default_value=.02;k.l(t2.outputs[0],u.inputs['Height']);k.l(u.outputs[0],b.inputs['Normal']);k.l(b.outputs[0],k.out.inputs[0])
mesh('floor',[(-60,-20,0),(60,-20,0),(60,60,0),(-60,60,0)],[(0,1,2,3)],k.m,False)
# landing lights in the fog, high behind them, and one hard beam from the right
def spot(loc,ta,e,ang,rad=.25,c=(.80,.91,1)):
    L=bpy.data.lights.new('sp','SPOT');L.energy=e;L.spot_size=ang;L.spot_blend=.5;L.shadow_soft_size=rad;L.color=c;o=link(bpy.data.objects.new('sp',L));o.location=loc;o.rotation_euler=(Vector(ta)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
for x,z in((-4.6,5.9),(4.6,5.9)):
    spot((x,19,z),(x*.35,0,0),30000,1.15);n=28;V=[(x+.26*math.cos(i*2*math.pi/n),18.9,z+.26*math.sin(i*2*math.pi/n)) for i in range(n)];me=bpy.data.meshes.new('skip');me.from_pydata(V,[],[tuple(range(n))]);me.materials.append(glow((.86,.94,1),60));link(bpy.data.objects.new('skip lamp',me))
spot((15,9,8.5),(-4,1.5,.2),52000,.42);area((-7,-6,5),(0,0,1.3),3,3,70,(.50,.68,.85));area((6,-5,2.6),(0,0,1.5),1.2,2.4,45,(.75,.86,1))
fogbox((0,14,6),(60,36,12.4),.030,(.78,.88,.95),.5);world((.06,.10,.14),.05)
look((0,-7.2,1.28),(0,4,1.82),40,WD,WD*.5)
shoot(OUT+'/sisters.png',SP);depth(OUT+'/sisters-depth.png',5.5,24)
