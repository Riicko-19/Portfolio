# Clothed people for the SHAR clips. Bodies, clothes, hair and skins: MPFB and the MakeHuman system assets (CC0). Movement: CMU motion recordings.
import bpy,os,sys,math,numpy as np
from mathutils import Matrix,Vector,Quaternion
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bvh
from bl_ext.user_default.mpfb.services import LocationService,HumanService,TargetService
A=LocationService.get_user_data();REC=os.path.join(os.path.dirname(os.path.abspath(__file__)),'out/dl/bvh/')
def tint(ob,rgb=None,sat=1.,val=1.,mix=0.,rough=None):
    """recolour a garment: rgb is multiplied in, sat and val adjust the cloth's own picture"""
    for m in ob.data.materials:
        if not m or not m.node_tree:continue
        nt=m.node_tree;b=next((n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'),None)
        if not b:continue
        s=b.inputs['Base Color'];h=nt.nodes.new('ShaderNodeHueSaturation');h.inputs['Saturation'].default_value=sat;h.inputs['Value'].default_value=val
        if s.is_linked:nt.links.new(s.links[0].from_socket,h.inputs['Color'])
        else:h.inputs['Color'].default_value=s.default_value
        o=h.outputs[0]
        if rgb:
            x=nt.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;nt.links.new(o,x.inputs[6]);x.inputs[7].default_value=(*rgb,1);o=x.outputs[2]
        nt.links.new(o,s)
        if rough is not None:
            for l in list(b.inputs['Roughness'].links):nt.links.remove(l)
            b.inputs['Roughness'].default_value=rough
def person(name,gender=1.,age=.5,height=.5,weight=.5,muscle=.55,race=(.34,.33,.33),clothes='male_casualsuit01',shoes='shoes01',hair='short01',skin='young_asian_male',tints={}):
    m=TargetService.get_default_macro_info_dict();m.update(gender=gender,age=age,height=height,weight=weight,muscle=muscle);m['race']=dict(asian=race[0],caucasian=race[1],african=race[2])
    b=HumanService.create_human(macro_detail_dict=m);b.name=name;rig=HumanService.add_builtin_rig(b,'cmu_mb',import_weights=True);rig.name=name+'-rig'
    HumanService.set_character_skin(f'{A}/skins/{skin}/{skin}.mhmat',b,skin_type='MAKESKIN')
    out={}
    for kind,n in(('Eyes','low-poly'),('Hair',hair),('Clothes',clothes),('Clothes',shoes)):
        if not n:continue
        o=HumanService.add_mhclo_asset(f'{A}/{kind.lower()}/{n}/{n}.mhclo',b,asset_type=kind,subdiv_levels=0,material_type='MAKESKIN');out[n]=o
        if n in tints:tint(o,**tints[n])
    for o in[b,*out.values()]:
        if o:
            for p in o.data.polygons:p.use_smooth=True
    return rig,b,out
# ---- movement
def quats(G):   # rotation matrices -> quaternions w,x,y,z
    G=np.asarray(G);t=np.trace(G,axis1=-2,axis2=-1);K=np.zeros(G.shape[:-2]+(4,4));m=lambda i,j:G[...,i,j]
    K[...,0,0]=t;K[...,0,1]=K[...,1,0]=m(2,1)-m(1,2);K[...,0,2]=K[...,2,0]=m(0,2)-m(2,0);K[...,0,3]=K[...,3,0]=m(1,0)-m(0,1)
    for i in range(3):
        for j in range(3):K[...,i+1,j+1]=m(i,j)+m(j,i)-(t if i==j else 0)
    w,v=np.linalg.eigh(K);return v[...,-1]
def mats(q):
    w,x,y,z=np.moveaxis(q/np.linalg.norm(q,axis=-1,keepdims=True),-1,0);return np.stack([1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)],-1).reshape(q.shape[:-1]+(3,3))
CACHE={}
class Move:
    """a stretch of a recording at a chosen frame rate: hip path p [n,3], joint rotations q [n,joints,4]"""
    def __init__(s,p,q,names,par,rest,ground):s.p,s.q,s.names,s.par,s.rest,s.ground=p,q,names,par,rest,ground
    @classmethod
    def take(c,name,t0,t1,fps=15,speed=1.):
        if name not in CACHE:
            N,P,X,G=bvh.load(REC+name+'.bvh');CACHE[name]=(N,P,X,G)
        N,P,X,G=CACHE[name];n=max(2,int(round((t1-t0)/speed*fps))+1);f=np.clip(np.linspace(t0*120,t1*120,n),1,len(X)-1).round().astype(int)
        feet=[N.index(k) for k in('LeftToeBase','RightToeBase','LeftFoot','RightFoot')];g=np.percentile(X[1:,feet,2].min(1),4)
        O=np.zeros((len(N),3))   # joint positions in the recording's own T pose
        T=bvh.offsets(REC+name+'.bvh')
        return c(X[f,0]-[0,0,g],quats(G[f]),N,P,T,g)
    def copy(s):return Move(s.p.copy(),s.q.copy(),s.names,s.par,s.rest,s.ground)
    def __len__(s):return len(s.p)
    def heading(s,i=0):   # which way the hips face, as an angle; 0 looks towards -y
        G=mats(s.q[i,0]);d=G@np.array([0,-1.,0]);return math.atan2(d[0],-d[1])
    def turn(s,a,about=None):
        c,k=math.cos(a),math.sin(a);R=np.array([[c,-k,0],[k,c,0],[0,0,1.]]);o=s.p[0].copy() if about is None else np.array([*about,0.]);o[2]=0;s.p=(s.p-o)@R.T+o;s.q=quats(R@mats(s.q));return s
    def at(s,xy,face=None,i=0):   # put frame i at a place, facing a direction
        if face is not None:s.turn(face-s.heading(i),about=s.p[i,:2])
        s.p[:,:2]+=np.array(xy)-s.p[i,:2];return s
    def then(s,o,blend=5,keep=False,face=None):   # carry on with another stretch, cross-fading
        o=o.copy()
        if not keep:o.at(s.p[-blend,:2],s.heading(-blend) if face is None else face)
        k=np.linspace(0,1,blend+2)[1:-1];k=k*k*(3-2*k);a,b=s.q[-blend:],o.q[:blend];sg=np.sign((a*b).sum(-1,keepdims=True));sg[sg==0]=1;m=a*(1-k[:,None,None])+b*sg*k[:,None,None];m/=np.linalg.norm(m,axis=-1,keepdims=True)
        return Move(np.concatenate([s.p[:-blend],s.p[-blend:]*(1-k[:,None])+o.p[:blend]*k[:,None],o.p[blend:]]),np.concatenate([s.q[:-blend],m,o.q[blend:]]),s.names,s.par,s.rest,s.ground)
    def lean(s,joint,axis,amount):   # add a turn (radians per frame) to a joint and everything after it, about a world axis
        ks=[s.names.index(joint)]
        for j,p in enumerate(s.par):
            if p in ks:ks.append(j)
        ax=np.array(axis,float);ax/=np.linalg.norm(ax);h=np.asarray(amount)/2;R=mats(np.concatenate([np.cos(h)[:,None],np.sin(h)[:,None]*ax],1));G=mats(s.q)
        for j in ks:G[:,j]=R@G[:,j]
        s.q=quats(G);return s
def play(rig,mv,first=1,grounded=True):
    """write a movement onto a person"""
    B=rig.data.bones;PB=rig.pose.bones;N=mv.names;order=[n for n in N if n in B] ;al={'LeftHandIndex1':'LeftHandFinger1','RightHandIndex1':'RightHandFinger1'}
    T=mv.rest;ch={j:[k for k,p in enumerate(mv.par) if p==j] for j in range(len(N))};R0,Al={},{}
    for j,n in enumerate(N):
        n=al.get(n,n)
        if n not in B:continue
        R0[n]=np.array(B[n].matrix_local.to_3x3());d1=np.array(B[n].tail_local-B[n].head_local);k=ch[j]
        if not any(k_ in N[j] for k_ in('UpLeg','Leg','LeftArm','RightArm','ForeArm')) :Al[n]=np.eye(3);continue
        want={'Hips':None,'LeftHand':'LeftFingerBase','RightHand':'RightFingerBase','Spine1':'Neck'}.get(N[j],'')
        if N[j]=='Hips' or not k:Al[n]=None;continue
        t=N.index(want) if want else k[0];d0=T[t]-T[j]
        if np.linalg.norm(d0)<1e-6:Al[n]=None;continue
        q=Vector(d1).rotation_difference(Vector(d0));Al[n]=np.array(q.to_matrix())
    # joints without their own direction borrow their parent's correction
    for j,n in enumerate(N):
        n=al.get(n,n)
        if n in R0 and Al[n] is None:
            p=mv.par[j];pn=al.get(N[p],N[p]) if p>=0 else None;Al[n]=Al[pn] if pn in Al and Al[pn] is not None else np.eye(3)
    leg=lambda P,a,b:np.linalg.norm(P[a]-P[b]);src=leg(T,N.index('LeftUpLeg'),N.index('LeftLeg'))+leg(T,N.index('LeftLeg'),N.index('LeftFoot'));h=lambda n:np.array(B[n].head_local);dst=np.linalg.norm(h('LeftUpLeg')-h('LeftLeg'))+np.linalg.norm(h('LeftLeg')-h('LeftFoot'));k=dst/src
    G=mats(mv.q);bpy.context.scene.frame_set(first)
    for pb in PB:pb.rotation_mode='QUATERNION'
    M={}
    for j,n0 in enumerate(N):
        n=al.get(n0,n0)
        if n in R0:M[n]=G[:,j]@Al[n]@R0[n]
    prev={}
    ph=h('Hips');hip=mv.p.copy();hip[:,2]=hip[:,2]*k+ (0.0)
    for n in M:
        p=B[n].parent;pn=p.name if p else None
        L=np.linalg.inv(R0[n])@(R0[pn] if pn in R0 else np.eye(3))@((np.swapaxes(M[pn],1,2)@M[n]) if pn in M else M[n]) if pn in M else np.linalg.inv(R0[n])@M[n]
        q=quats(L);
        for i in range(1,len(q)):
            if q[i]@q[i-1]<0:q[i]=-q[i]
        pb=PB[n]
        for i in range(len(q)):pb.rotation_quaternion=q[i];pb.keyframe_insert('rotation_quaternion',frame=first+i)
        if n=='Hips':
            for i in range(len(q)):pb.location=np.linalg.inv(R0[n])@(hip[i]-ph);pb.keyframe_insert('location',frame=first+i)
    return k

def cycle(name,length,fps=15,speed=1.,lo=.85,hi=1.5):
    """a walk or run repeated smoothly for `length` seconds, in a straight line"""
    Move.take(name,.1,.3);N,P,X,G=CACHE[name];n=len(X);b=None;R=G[:,:,:,:]
    for i in range(12,n-int(lo*120)-6,4):
        for j in range(i+int(lo*120),min(n-6,i+int(hi*120)),4):
            e=((R[i]-R[j])**2).sum()
            if b is None or e<b[0]:b=(e,i,j)
    _,i,j=b;one=Move.take(name,i/120,j/120,fps,speed);d=one.p[-1,:2]-one.p[0,:2];go=math.atan2(d[0],-d[1]);off=one.heading()-go;m=one.copy()
    while len(m)<length*fps+4:
        o=one.copy();e=m.p[-1,:2].copy();o.at(e,m.heading(-1));m=Move(np.concatenate([m.p[:-1],o.p]),np.concatenate([m.q[:-1],o.q]),m.names,m.par,m.rest,m.ground)
    t=np.arange(len(m))/max(1,len(m)-1);d=m.p[-1,:2]-m.p[0,:2];m.turn(-math.atan2(d[0],-d[1]));m.go=0
    k=int(length*fps);return Move(m.p[:k],m.q[:k],m.names,m.par,m.rest,m.ground)
def straight(m,xy,face):   # a cycle() walk, starting at xy and travelling towards an angle
    m=m.copy();m.turn(face);m.p[:,:2]+=np.array(xy)-m.p[0,:2];return m
def steady(m,centre,face,fps=15,hold=.85):
    """keep a restless recording on its spot, facing one way: slow drift is taken out, quick movement stays"""
    from math import pi
    n=len(m);H=np.unwrap([m.heading(i) for i in range(n)]);w=int(fps*1.2);ker=np.exp(-.5*(np.arange(-w*2,w*2+1)/(w*.6))**2);ker/=ker.sum();sm=lambda v:np.convolve(np.pad(v,w*2,mode='edge'),ker,'valid')
    hs=sm(H);xy=np.stack([sm(m.p[:,0]),sm(m.p[:,1])],1);out=m.copy();G=mats(out.q)
    for i in range(n):
        a=(face-hs[i]);c,k=math.cos(a),math.sin(a);R=np.array([[c,-k,0],[k,c,0],[0,0,1.]]);G[i]=R@G[i];r=R[:2,:2]@(m.p[i,:2]-xy[i]);cx=centre[min(i,len(centre)-1)] if np.ndim(centre)>1 else centre;out.p[i,:2]=np.array(cx)+r*hold
    out.q=quats(G);return out
def joint(mv,name,k):   # where a joint is, roughly, for a person whose legs are k times the recording's
    N=mv.names;T=mv.rest;G=mats(mv.q);c=[];j=N.index(name)
    while j>=0:c.append(j);j=mv.par[j]
    x=mv.p*[1,1,k];
    for j in c[-2::-1]:x=x+np.einsum('nab,b->na',G[:,mv.par[j]],T[j]-T[mv.par[j]])*k
    return x

def pair(a,b,xy,face,i=0):   # two people recorded together keep their distance: move both as one, a's hips to xy at frame i
    t=face-a.heading(i);o=a.p[i,:2].copy();a.turn(t,about=o);b.turn(t,about=o);d=np.array(xy)-o;a.p[:,:2]+=d;b.p[:,:2]+=d;return a,b
def before(walk,m,blend=6,face=None):   # lead in to a stretch that is already in place: the walk ends where it begins
    w=walk.copy();w.turn(m.heading(0)-w.heading(-1) if face is None else face,about=(0,0));w.p[:,:2]+=m.p[0,:2]-w.p[-blend,:2];return w.then(m,blend,keep=True)
