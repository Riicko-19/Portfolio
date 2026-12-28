# The Doorkeeper, close. An original character: sculpted as a distance field, then given hair, beard and armour. Units are centimetres.
# blender -b --factory-startup -P face.py -- out.png height samples [depth]
import sys,os
HERE=os.path.dirname(os.path.abspath(__file__));args=sys.argv[sys.argv.index('--')+1:];FOUT,FH,FS=args[0],int(args[1]),int(args[2]);DEPTH=len(args)>3 and args[3]=='depth';HEAD=len(args)>3 and args[3]=='head'
sys.argv=['x','--','none.png','100',str(FS),'0','lib'];NOBODY=True;exec(open(os.path.join(HERE,'corridor.py'),encoding='utf-8').read())
from mathutils.bvhtree import BVHTree
for o in list(bpy.data.objects):
    if o is not co:bpy.data.objects.remove(o)
P=Vector((0,0,0));R=random.Random(11)
# ---------- sculpt
q=.2;X,Y,Z=np.mgrid[-11:11:q,-14:13:q,-23:14.5:q].astype('f4');AX=np.abs(X)
def ell(c,r,x=X):
    a,b,d=(x-c[0]),(Y-c[1]),(Z-c[2]);k0=np.sqrt((a/r[0])**2+(b/r[1])**2+(d/r[2])**2);k1=np.sqrt((a/r[0]**2)**2+(b/r[1]**2)**2+(d/r[2]**2)**2)+1e-6;return k0*(k0-1)/k1
def cp(a,b,r,s,x=X):
    d=[b[i]-a[i] for i in range(3)];pa=(x-a[0],Y-a[1],Z-a[2]);h=np.clip(sum(pa[i]*d[i] for i in range(3))/sum(e*e for e in d),0,1);return np.sqrt(sum((pa[i]-d[i]*h)**2 for i in range(3)))-(r+(s-r)*h)
def un(a,b,k):h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def cut(a,b,k):return -un(-a,b,k)
D=ell((0,1.6,3.4),(7.5,9.5,8.7))
D=un(D,ell((0,-2.4,-2.6),(6.5,6.6,8.6)),2.5)
D=un(D,ell((0,-1.4,-.6),(7.15,7.3,8.2)),2.)
D=un(D,ell((0,-6.0,4.6),(5.6,3.0,4.0)),2.5)
D=un(D,cp((6.0,.4,-5.2),(5.0,-2.6,-8.6),1.7,1.8,AX),2.);D=un(D,cp((5.0,-2.6,-8.6),(1.6,-6.6,-10.6),1.8,1.7,AX),1.6);D=un(D,ell((0,-7.5,-10.4),(2.5,1.8,1.7)),1.4)
D=un(D,ell((4.7,-5.5,-2.5),(2.0,1.7,1.2),AX),2.2)
D=un(D,cp((1.2,-8.7,1.0),(3.3,-8.45,1.65),1.0,1.0,AX),1.3);D=un(D,cp((3.3,-8.45,1.65),(5.2,-6.4,1.2),1.0,.7,AX),1.6)
D=cut(D,ell((3.2,-9.3,-.15),(1.95,1.75,1.15),AX),.8)
D=cut(D,ell((5.6,-7.5,-6.0),(1.3,1.3,2.0),AX),2.)          # hollow cheek
D=un(D,cp((0,-8.7,.9),(0,-10.9,-3.4),.72,.92),.9);D=un(D,ell((0,-11.1,-3.9),(1.15,1.05,.95)),.7);D=un(D,ell((1.35,-9.9,-4.25),(.85,1.05,.8),AX),.5)
D=cut(D,ell((.72,-10.7,-4.95),(.42,.62,.4),AX),.25)
D=un(D,ell((0,-7.0,-6.9),(3.3,2.3,2.5)),1.4)
D=un(D,cp((2.3,-8.5,-7.0),(.5,-9.35,-6.5),.36,.5,AX),.45);D=un(D,cp((1.9,-8.5,-7.55),(0,-9.15,-7.75),.42,.62,AX),.45)
D=cut(D,cp((2.5,-8.95,-7.15),(0,-9.95,-7.08),.16,.2,AX),.25)
D=cut(D,cp((2.0,-9.6,-4.6),(3.4,-8.3,-7.2),.25,.35,AX),.9)
D=cut(D,cp((.55,-9.75,1.5),(.45,-9.7,3.0),.12,.10,AX),.5)       # frown
for z0 in(5.0,6.5):D=cut(D,cp((3.0,-8.35-.12*(5-z0),z0),(0,-9.25-.2*(5-z0),z0-.25),.04,.04,AX),.5)
ec=(3.15,-7.05,-.1);sp_=lambda r:np.sqrt((AX-ec[0])**2+(Y-ec[1])**2+(Z-ec[2])**2)-r
tl=Z-ec[2]+.10*(AX-ec[0])                                      # lids, half closed
D=un(D,np.maximum(sp_(1.72),-.12-tl),.35);D=un(D,np.maximum(sp_(1.66),tl+.62),.35)
D=un(D,cp((0,2.2,-7),(0,3.4,-23),5.7,6.4),2.);D=un(D,cp((5.4,2.6,-7),(1.7,-2.6,-22),1.2,1.3,AX),1.2);D=un(D,ell((0,-3.0,-15.2),(1.3,1.3,1.8)),1.)
D=un(D,ell((8.0,1.8,-1.4),(.75,1.9,3.1),AX),.5);D=cut(D,ell((8.7,1.2,-1.2),(.5,1.0,2.0),AX),.4)
D=cut(D,cp((3.9,-8.2,-2.6),(5.7,-5.9,-6.2),.09,.09,-X),.35)      # old scar on one cheek
try:import openvdb as vdb
except ImportError:import pyopenvdb as vdb
g=vdb.FloatGrid(3.);g.copyFromArray(D);v,f=g.convertToQuads(0.)
v=v*q+np.array([-11,-14,-23]);me=mesh('head',v.tolist(),[tuple(int(i) for i in t[::-1]) for t in f])
hm=surface('face',(.15,.085,.060),(.25,.150,.108),.35,(.46,.66),.55,fine=9,dist=.07)
head=add('head',me,hm,True);mod(head,'SMOOTH',factor=.5,iterations=2);B=BVHTree.FromPolygons([Vector(p) for p in v],[tuple(int(i) for i in t) for t in f])
print('HEAD',len(v))
# eyes
em=surface('white',(.42,.41,.40),(.5,.49,.48),1,(.1,.15),.0,dist=.001);im=surface('iris',(.035,.022,.012),(.10,.06,.03),3,(.08,.1),.0,dist=.001);pm=surface('pupil',(.001,.001,.001),(.002,.002,.002),1,(.03,.04),.0,dist=.001)
gaze=Vector((-24,-68,-9.))
for s in(-1,1):
    c=Vector((s*ec[0],ec[1],ec[2]));d=(gaze-c).normalized();ball(c,(1.5,1.5,1.5),em)
    rot=d.to_track_quat('Z','Y').to_euler();ball(c+d*1.30,(.70,.70,.30),im,rot);ball(c+d*1.50,(.32,.32,.13),pm,rot)
# ---------- hair: strands that follow the skull back to a knot
hm2=surface('hairs',(.006,.004,.003),(.030,.019,.012),.8,(.28,.45),.2,dist=.01)
def strands(L,r):
    cu=bpy.data.curves.new('h','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=1;cu.materials.append(hm2)
    for pts in L:
        sp=cu.splines.new('POLY');sp.points.add(len(pts)-1);n=len(pts)
        for i,p in enumerate(pts):sp.points[i].co=(*p,1);sp.points[i].radius=1 if i<n*.6 else max(1-(i/n-.6)/.4*.85,.12)
    o=bpy.data.objects.new('h',cu);col.objects.link(o);return o
def near(p):
    a,nn,_,_=B.find_nearest(p);n2=(a-Vector((0,1,0))).normalized();return a,(nn if nn.dot(n2)>0 else -nn)
V=[Vector(p) for p in v];KN=Vector((0,12.2,5.5));L=[]
scalp=[p for p in V if (p.z>7.0-.42*max(0,abs(p.x)-3.2) if p.y<-3 else p.z>3.6-.75*(p.y+3) if p.y<3 else p.z>-4)]
for i in range(6400):
    p=R.choice(scalp).copy();lift=.15+.55*R.random();clump=noise.noise(p*.55)*.9;pts=[];side=Vector((noise.noise(p*.35),0,noise.noise(p*.35+Vector((9,0,0)))))
    for k in range(18):
        a,n=near(p);pts.append(a+n*(lift*min(k/3,1)+.02+max(clump,0)*.6*min(k/4,1)));d=(KN-a);d-=n*d.dot(n)
        if (KN-a).length<2.2:break
        p=a+(d.normalized()+side*.22).normalized()*1.15
    if len(pts)>3:L.append(pts)
strands(L,.055)
L=[]
for i in range(700):                                            # knot and tail
    a=R.random()*6.28;r=1.9*math.sqrt(R.random());c=KN+Vector((math.cos(a)*r,.4,math.sin(a)*r));L.append([c+Vector((.35*math.sin(k*.5+a),.9*math.sin(k*.28),-k*1.0)) for k in range(14)])
for s,x0,n in((-1,-5.6,30),(1,5.4,20)):                          # loose locks: off the hairline, then falling past the cheek
    for i in range(n):
        p=Vector((x0+R.uniform(-.6,.6),-4.4+R.uniform(-.8,.8),7.0+R.uniform(-.5,.5)));w=i%3;pts=[]
        for k in range(15+R.randrange(6)):
            a,nn=near(p)
            if (p-a).dot(nn)<.45:p=a+nn*(.45+.25*R.random())
            pts.append(p.copy());p=p+Vector((s*(.55*math.exp(-k*.3)-.10*math.sin(k*.42+w*.8)),-.30*math.exp(-k*.25)+.05*math.sin(k*.5+w),-.92))
        L.append(pts)
strands(L,.05)
# beard, moustache, brows, lashes
def grow(pick,n,ln,dirf,lift=.35,curl=.25):
    S2=[p for p in V if pick(p)];out=[]
    for i in range(n):
        p=R.choice(S2)+Vector((R.uniform(-.12,.12),R.uniform(-.12,.12),R.uniform(-.12,.12)));a,nn=near(p);l=ln(a)*R.uniform(.65,1.15);d=dirf(a).normalized();j=Vector((R.gauss(0,.16),R.gauss(0,.12),R.gauss(0,.12)));c=a.copy();pts=[a-nn*.05]
        for k in range(6):
            t=(k+1)/6;c=c+(d+nn*lift*(1-t)+j+Vector((curl*noise.noise(a*.7+Vector((0,0,t*2))),0,0))).normalized()*l/6
            h,hn=near(c)
            if (c-h).dot(hn)<.08:c=h+hn*.10
            pts.append(c.copy())
        out.append(pts)
    return out
jawline=lambda p:p.y<1.5 and p.z>-13 and ((abs(p.x)>3.1 and p.z<-4.6-.9*max(0,5.6-abs(p.x)) and p.z>-13) or (p.z<-8.7) ) and p.z<-4.2 or (abs(p.x)>6.0 and -1.<p.y<1.2 and -5<p.z<2.5)
bd=grow(jawline,9500,lambda a:.38+.45*max(0,min(1,(-a.z-6)/4.5)),lambda a:Vector((a.x*.05,-.25,-1.)))
bd+=grow(lambda p:abs(p.x)<.9 and -9.2<p.z<-8.5 and p.y<-7,240,lambda a:.42,lambda a:Vector((0,-.2,-1)))
bd+=grow(lambda p:abs(p.x)<3.2 and -6.35-.10*abs(p.x)<p.z<-5.1-.18*abs(p.x) and p.y<-7.4,1500,lambda a:.62,lambda a:Vector((a.x*.55+.05,-.15,-.75)),.25)
bd+=grow(lambda p:3.0<abs(p.x)<4.4 and -9.2<p.z<-6.2 and p.y<-6,1100,lambda a:.55,lambda a:Vector((a.x*.04,-.2,-1)))
bd+=grow(lambda p:abs(p.x)<3.4 and -9.6<p.z<-8.05 and p.y<-6.5,1500,lambda a:.5,lambda a:Vector((a.x*.05,-.2,-1)))
strands(bd,.030)
br=grow(lambda p:1.0<abs(p.x)<5.6 and abs(p.z-(.78+1.25*math.sin(min(max((abs(p.x)-1)/4.6,0),1)*2.0)))<.30-.03*abs(p.x) and p.y<-6,620,lambda a:.80,lambda a:Vector((math.copysign(1,a.x),.15,.35-.12*abs(a.x))),.15,.05);strands(br,.042)
if HEAD:   # hand the finished head, hair and beard to the full figure, then stop
    keep={o for o in col.objects if o.type in('MESH','CURVE')}
    for i,o in enumerate(sorted(keep,key=lambda o:o.name)):o.name='HEAD%02d'%i
    bpy.data.libraries.write(FOUT,keep);print('SHOT head saved',len(keep));sys.exit(0)
# ---------- collar, armour, blade
sc=lambda rs:[tuple(rs_) for rs_ in rs]
rings([(0,2.6,-24,12.5,11.5),(0,2.4,-19,9.8,9.4),(0,2.6,-16.6,9.1,8.8),(0,2.8,-15.4,9.5,9.2)],cloth,n=200,thick=.5,sub=12)
rings([(0,3,-34,27,14),(0,3,-28,25,13),(0,3,-24.5,17,11.5),(0,3,-22,11.5,10.5)],cloth,n=96,fold=wr(6,.05))
for s in(-1,1):
    for k in range(3):ball((s*(17+3.4*k),2.5,-24.5-2.6*k),(8.2-.5*k,9.2-.4*k,4.6),armor,(0,s*(.35+.16*k),0))
rings([(0,-1,-36,17,13),(0,-1.5,-30,16,13),(0,-1,-26.5,12.5,12)],armor,n=96)
blade(Vector((5.6,-20,-34)),Vector((-1.2,-21,19)),1,1.15)
# ---------- light: the door behind, one hard cold key from the side
def lamp(l,t,sx,sy,e,c=(.74,.92,1)):area(l,(Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler(),sx,sy,e,c)
lamp((-62,-14,16),(0,-4,-2),12,34,60000);lamp((-58,-44,12),(0,-6,-2),10,30,52000);lamp((34,38,14),(2,0,-2),18,50,90000);lamp((-30,42,20),(0,0,0),18,40,60000);lamp((30,-60,-10),(3,-20,0),6,60,9000);lamp((16,-60,-26),(0,-6,-4),40,30,4200,(.5,.72,1))
g=M('glow2');e=g.n('ShaderNodeEmission');e.inputs['Color'].default_value=(.74,.92,1,1);e.inputs['Strength'].default_value=3.2;g.l(e.outputs[0],g.out.inputs['Surface'])
add('dr',mesh('dr',[(26,150,-120),(84,150,-120),(84,150,64),(26,150,64)],[(0,1,2,3)]),g.m)
g2=M('wall2');e=g2.n('ShaderNodeEmission');e.inputs['Color'].default_value=(.05,.075,.085,1);e.inputs['Strength'].default_value=.55;g2.l(e.outputs[0],g2.out.inputs['Surface'])
add('bk',mesh('bk',[(-400,152,-300),(400,152,-300),(400,152,300),(-400,152,300)],[(0,1,2,3)]),g2.m)
w=bpy.data.worlds.new('w2');S.world=w
co.location=(-24,-68,-9);co.rotation_euler=(Vector((.6,0,-3.0))-co.location).to_track_quat('-Z','Y').to_euler();cam.lens=3.75*12/1.08;cam.dof.focus_distance=66;cam.dof.aperture_fstop=.012;cam.clip_end=2000
S.render.resolution_y=FH;S.render.resolution_x=round(FH*2.4);S.render.filepath=FOUT
if DEPTH:
    k=M('depth');cd=k.n('ShaderNodeCameraData');mr=k.n('ShaderNodeMapRange');mr.inputs['From Min'].default_value=40;mr.inputs['From Max'].default_value=240;e=k.n('ShaderNodeEmission')
    k.l(cd.outputs['View Z Depth'],mr.inputs['Value']);k.l(mr.outputs[0],e.inputs['Strength']);k.l(e.outputs[0],k.out.inputs['Surface'])
    for o in col.objects:
        if o.type=='LIGHT':o.hide_render=True
        elif o.type in('MESH','CURVE'):o.data.materials.clear();o.data.materials.append(k.m)
    cam.dof.use_dof=False;cy=S.cycles;cy.samples=8;cy.use_denoising=False;cy.max_bounces=0;S.view_settings.view_transform='Raw';S.view_settings.look='None'
t=time.time();bpy.ops.render.render(write_still=True);print('SHOT face %.1fs'%(time.time()-t))
