# A fenced court in the afternoon. An argument between two people turns into blows; others keep back.
world((.52,.66,.90),.55)
ground=mat('ground',(.20,.255,.235),.85,.10,1.2,.5,dirt=.35);line=mat('line',(.66,.66,.62),.75,.18,7,.2,dirt=.35);red=mat('redzone',(.36,.105,.065),.85,.12,1.4,.5,dirt=.35);conc=mat('conc',(.40,.385,.355),.88,.15,2,.5,dirt=.4);wall=mat('wall',(.50,.43,.34),.88,.10,1.3,.4,dirt=.45);dark=mat('dark',(.05,.052,.06),.4,.2,6);steel=mat('steel',(.42,.44,.45),.4,.15,8,metal=.9);glass=mat('glass',(.05,.075,.09),.08,.1,2);wood=mat('wood',(.26,.15,.08),.6,.3,7,.2);green=mat('green',(.05,.15,.09),.5,.1,5);white=mat('white',(.72,.72,.70),.6,.08,4,dirt=.3)
box((-16,-12,-.2),(16,5.2,0),ground,0);box((-16,5.2,-.2),(16,9.4,.02),conc,0)
box((-7,-1.6,.001),(-1.8,3.6,.004),red,0)
for a in(((-9,3.6),(9,3.68)),((-9,-9),(-8.92,3.6)),((8.92,-9),(9,3.6)),((-7,-1.6),(-1.8,-1.53)),((-1.87,-1.6),(-1.8,3.6)),((-7,-1.6),(-6.93,3.6)),((1.2,-9),(1.28,3.6))):box((*a[0],.002),(*a[1],.007),line,0)
bpy.ops.mesh.primitive_torus_add(major_radius=1.8,minor_radius=.036,location=(1.24,-3.4,-.028),major_segments=96);bpy.context.object.data.materials.append(line)
# fence
m=bpy.data.materials.new('mesh');m.use_nodes=True;nt=m.node_tree;Nn,L=nt.nodes,nt.links;b=Nn['Principled BSDF'];b.inputs['Base Color'].default_value=(.35,.40,.38,1);b.inputs['Metallic'].default_value=.7;b.inputs['Roughness'].default_value=.45;g=Nn.new('ShaderNodeNewGeometry');sp=Nn.new('ShaderNodeSeparateXYZ');L.new(g.outputs['Position'],sp.inputs[0])
def mth(op,x,y=0.):
    q=Nn.new('ShaderNodeMath');q.operation=op
    for i,v in enumerate((x,y)):
        if isinstance(v,(int,float)):q.inputs[i].default_value=v
        else:L.new(v,q.inputs[i])
    return q.outputs[0]
sc=9.;u=mth('MULTIPLY',mth('ADD',sp.outputs[0],sp.outputs[2]),sc);v=mth('MULTIPLY',mth('SUBTRACT',sp.outputs[0],sp.outputs[2]),sc);w=lambda q:mth('LESS_THAN',mth('ABSOLUTE',mth('SUBTRACT',mth('FRACT',q),.5)),.055);L.new(mth('MAXIMUM',w(u),w(v)),b.inputs['Alpha'])
bpy.ops.mesh.primitive_plane_add(size=1,location=(0,5.1,1.75),rotation=(pi/2,0,0));o=bpy.context.object;o.scale=(32,3.5,1);o.data.materials.append(m)
for x in np.arange(-15,16,2.5):rod((x,5.12,0),(x,5.12,3.55),.035,steel)
for z in(.06,1.8,3.5):rod((-16,5.12,z),(16,5.12,z),.025,steel)
# the building behind
box((-16,9.4,0),(16,10,9),wall,0);box((-16,9.32,0),(16,9.42,.5),conc,0)
for x in(-9.5,-6.2,-2.9,.4,3.7,7.0,10.3):
    box((x-.85,9.33,1.15),(x+.85,9.42,2.75),white,.01);box((x-.76,9.31,1.24),(x-.03,9.35,2.66),glass,0);box((x+.03,9.31,1.24),(x+.76,9.35,2.66),glass,0);box((x-.95,9.22,1.03),(x+.95,9.42,1.12),conc,.01)
    box((x-.85,9.33,4.3),(x+.85,9.42,5.9),white,.01);box((x-.76,9.31,4.4),(x+.76,9.35,5.8),glass,0)
# bench, bags, bin, hoop post
for i in range(3):box((3.0,4.25+i*.13,.42),(5.4,4.36+i*.13,.455),wood,.008)
for x in(3.25,5.15):box((x-.04,4.27,0),(x+.04,4.62,.42),dark,.01)
rod((6.4,4.4,0),(6.4,4.4,.85),.23,green,28);pk=backpack((.05,.12,.25));pk.location=(4.4,4.42,.93);pk.rotation_euler=(-.12,0,.3)

# afternoon sun through a tree that is out of frame
l=bpy.data.lights.new('sun','SUN');l.energy=4.6;l.color=(1.,.86,.66);l.angle=.012;so=bpy.data.objects.new('sun',l);D=Vector((-.62,.42,-.66)).normalized();so.rotation_mode='QUATERNION';so.rotation_quaternion=D.to_track_quat('-Z','Y');COL.objects.link(so)
lm=bpy.data.materials.new('leaf');lm.use_nodes=True;lm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.03,.05,.02,1);bpy.ops.mesh.primitive_plane_add(size=1);lf=bpy.context.object;lf.data.materials.append(lm);q=np.random.default_rng(8);V,Fc=[],[]
for c in range(46):
    cc=np.array([q.normal(-2.5,3.2),q.normal(1.2,1.5),q.normal(0,.7)])
    for k in range(95):
        a=cc+q.normal(0,.55,3);d=q.normal(0,1,3);d/=np.linalg.norm(d);e=np.cross(d,q.normal(0,1,3));e/=np.linalg.norm(e);s=.10;i=len(V);V+=[a-d*s,a+e*s*.5,a+d*s,a-e*s*.5];Fc.append((i,i+1,i+2,i+3))
me=bpy.data.meshes.new('leaves');me.from_pydata([tuple(v-np.array(D)*13+np.array([0,0,.5])) for v in V],[],Fc);me.materials.append(lm);lo=bpy.data.objects.new('leaves',me);COL.objects.link(lo);bpy.data.objects.remove(lf);lo.visible_camera=False
N=int(10.4*FPS)
Q0,Q1=4.6,8.0;A_=Move.take('18_10',Q0,Q1,FPS);B_=Move.take('19_10',Q0,Q1,FPS);C=np.array([.1,.7]);nq=len(A_)
mid=lambda i:(A_.p[i,:2]+B_.p[i,:2])/2
d=B_.p[-1,:2]-A_.p[-1,:2];ang=math.atan2(d[0],-d[1]);o=mid(-1).copy()
for m_ in(A_,B_):m_.turn(pi/2-ang,about=o);m_.p[:,:2]+=C-o
n2=N-nq+7;gap=.98;t=np.arange(n2)/FPS;sway=np.stack([.16*np.sin(t*.9)+.05*np.sin(t*2.3),.10*np.sin(t*.7+1)],1)
bx=lambda nm,t0,sp:Move.take(nm,t0,t0+n2/FPS*sp+.2,FPS,sp)
F1_=steady(bx('14_01',24.6,1.15),C+sway-[gap/2,0],pi/2,FPS,.9);F2_=steady(bx('13_17',14.5,1.15),C+sway+[gap/2,0],-pi/2,FPS,.9);F1_.p,F1_.q,F2_.p,F2_.q=F1_.p[:n2],F1_.q[:n2],F2_.p[:n2],F2_.q[:n2]
def reach(m):   # how far each fist is thrown forward
    c=joint(m,'Spine1',.95);return np.maximum(*[np.linalg.norm((joint(m,h_,.95)-c)[:,:2],axis=1) for h_ in('RightHand','LeftHand')])
def hits(m,first=0):
    r=reach(m);p=[i for i in range(2,len(r)-2) if r[i]==r[i-2:i+3].max() and r[i]>.52];o=[]
    for i in p:
        if not o or i-o[-1]>9:o.append(i)
    return o
def jolt(m,at,ax,s=1.):   # head and chest snap back when a blow lands
    k=np.zeros(len(m))
    for i in at:
        x=np.arange(len(m))-i;k+=np.where(x>=0,np.exp(-x/3.2)*np.sin(np.clip(x/2.2,0,pi/2)),0)
    k=np.clip(k,0,1.2)*s;m.lean('LowerBack',ax,k*.22);m.lean('Neck',ax,k*.30);return m
h1,h2=hits(F1_),hits(F2_);print('NOTE hits',h1,h2);jolt(F2_,h1,(0,1,0));jolt(F1_,h2,(0,-1,0))
one=A_.then(F1_,7,keep=True);two=B_.then(F2_,7,keep=True);print('NOTE',len(one),len(two),N)
one,two=rest(one,N),rest(two,N)
cast('one',one,clothes='male_casualsuit06',shoes='shoes02',hair='short02',skin='young_asian_male',tints={'male_casualsuit06':dict(val=.95)})
cast('two',two,clothes='male_casualsuit04',shoes='shoes01',hair='short01',skin='young_caucasian_male',weight=.55,tints={'male_casualsuit04':dict(sat=.30,val=.42)})
see=steady(Move.take('40_11',12,12+N/FPS+.2,FPS),np.stack([np.linspace(3.0,3.35,N+4),np.linspace(2.7,3.0,N+4)],1)[:N+4],-pi/2-.6,FPS,.8) if False else steady(Move.take('40_11',12,12+N/FPS+.2,FPS),(3.3,2.9),-pi/2+.5,FPS,.8)
cast('see',see,gender=0.,clothes='female_casualsuit02',shoes='shoes05',hair='long01',skin='young_asian_female',tints={'female_casualsuit02':dict(sat=.1,val=1.1,rgb=(.85,.80,.62))})
runs=cycle('16_35',4.2,FPS,.9,lo=.55,hi=.95);runs=straight(runs,(0,0),pi/2-.35);st_=Move.take('77_04',.9,6.4,FPS);comes=runs.then(st_,9);comes.p[:,:2]+=np.array([-2.7,2.2])-comes.p[len(runs),:2];comes=rest(late(comes,1.0),N)
comes.p,comes.q=comes.p[:N],comes.q[:N];cast('comes',comes,clothes='male_casualsuit01',shoes='shoes03',hair='short03',skin='middleage_asian_male')
camera((1.5,-5.7,3.95),(.15,1.05,.78),30)
