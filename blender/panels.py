# The other four panels of The Door, shot in the same corridor with the raiders in it.
# blender -b --factory-startup -P panels.py -- outdir scale samples job,job,...     jobs: wide face guard drop (add :depth for a depth map, drop:N for N frames)
import sys,os
HERE=os.path.dirname(os.path.abspath(__file__));args=sys.argv[sys.argv.index('--')+1:];DIR,SC,SP,JOBS=args[0],float(args[1]),int(args[2]),args[3].split(',')
sys.argv=['x','--','none.png','100',str(SP),'0','lib','empty'];NOBODY=True;exec(open(os.path.join(HERE,'corridor.py'),encoding='utf-8').read())
R=random.Random(3)
exec(open(os.path.join(HERE,'standee.py'),encoding='utf-8').read())
DUNCAN=standee('duncan',picmat(M('pic1'),(.50,.54,.58)));DUNCAN.location=(0,7.5,0)
# more corridor behind the camera for the wide shot
for side in(-1,1):
    z=0
    for h in(2.1,1.35,2.9,1.7,3.2,2.4):
        y=-10.5
        while y<-3:w=min(R.choice((1.5,3.)),-3-y);box((side*(3.65+R.uniform(-.012,.022)),y+w/2,z+h/2),(.5,w-.018,h-.018),stone,.014);y+=w
        z+=h
    for y in(-4.5,-7.5):
        z=0
        for h in(3.0,4.2,6.2):box((side*3.25,y,z+h/2),(.72,.64,h-.014),stone,.03);z+=h
        for zz in(1.7,5.1,8.5):box((side*3.18,y,zz),(1.0,.86,.17),stone,.02)
for i in range(4):
    for j in range(4):box((-3.4+1.7*i+.85,-4-1.7*j-.85,-.1),(1.688,1.688,.2),floor,.012)
for o in col.objects:
    if o.type=='MESH' and vm.m.name in o.data.materials:o.scale=(1,1.9,1);o.location.y=-1.5;vol=o
# ---------- raiders: the supplied figure seen from behind, with a helmet and a long blade. Five slightly different builds.
PM=picmat(M('pic2'),(.42,.44,.46),.55)
MEN=[standee('raider',PM,3,w,f,.02) for w,f in((1.,False),(.93,True),(.97,True),(1.04,False),(.95,False))]
def face_cam(o):d=co.location-o.location;o.rotation_euler=(0,o.rotation_euler[1],math.atan2(d.x,-d.y))
SPOT=[(-1.6,4.4),(1.9,5.4),(-2.15,6.9),(2.2,3.5),(.35,5.9)]
def place(k,fifth=None):
    """k None: nobody. 0..1: how far they have fallen. fifth: ground spot for the last one."""
    for i,o in enumerate(MEN):
        x,y=SPOT[i] if not(fifth and i==4) else fifth
        q=0 if k is None else min(max(k*1.7-i*.16,0),1);q=1-(1-q)**2;top=8+i*.9;end=3.9 if i==4 and not fifth else 0
        z=max(top+(end-top)*q,0);o.location=(x,y,z);o.scale=(1,1,1.03-.05*i%.08);o.rotation_euler=(0,min(z,1)*.07*math.sin(i*2+q*3),0);face_cam(o);o.hide_render=k is None
    face_cam(DUNCAN)
SHOT={'wide':((0,-4.75,1.2),(0,12,3.0),1.55,2.4,600,None,None),'face':((1.2,1.2,1.55),(0,7.5,1.35),1.7,1.6,660,1,(2.35,7.4)),
      'guard':((-1.3,5.3,.45),(.05,7.5,1.25),1.45,1.9,560,None,None),'drop':((0,.6,.5),(0,8,4.9),.98,.8,620,0,None)}
S.render.use_persistent_data=True
# only for the falling shot: a cold shaft high at the far end, so they come down as shapes against lit haze
def lamp(l,t,sx,sy,e):area(l,(Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler(),sx,sy,e,(.70,.9,1));o=S.collection.objects[-1];o.hide_render=True;return o
SHAFT=[lamp((0,11.6,10.6),(0,5,6.0),3.4,3.2,1000),lamp((0,1.5,11),(0,5,6),4,2,120)]
def aim(n):
    ro,ta,F,asp,h,k,fifth=SHOT[n];co.location=ro;co.rotation_euler=(Vector(ta)-Vector(ro)).to_track_quat('-Z','Y').to_euler();cam.lens=F*12/1.08
    cam.dof.focus_distance=(Vector((0,7.5,1.2))-Vector(ro)).length;cam.dof.aperture_fstop=5.6;S.render.resolution_y=round(h*SC);S.render.resolution_x=round(h*SC*asp);place(k,fifth)
    for o in SHAFT:o.hide_render=n!='drop'
def shoot(f):S.render.filepath=os.path.join(DIR,f+'.png');t=time.time();bpy.ops.render.render(write_still=True);print('SHOT',f,'%.1fs'%(time.time()-t),flush=True)
for J in [j for j in JOBS if ':depth' not in j]:
    n,_,cnt=J.partition(':');aim(n)
    if cnt:
        for i in range(int(cnt)):place(i/(int(cnt)-1));shoot('%s%02d'%(n,i))
    else:
        if n=='drop':place(.62)
        shoot(n)
D=[j[:-6] for j in JOBS if ':depth' in j]
if D:   # depth: 0 to 20 units, no light, no haze
    box((0,1,-.165),(8,26,.3),stone,0)
    for q in(-1,1):box((q*3.67,1,6),(.5,26,14),stone,0)
    k=M('depth');cd=k.n('ShaderNodeCameraData');mr=k.n('ShaderNodeMapRange');mr.inputs['From Min'].default_value=0;mr.inputs['From Max'].default_value=20;e=k.n('ShaderNodeEmission')
    k.l(cd.outputs['View Z Depth'],mr.inputs['Value']);k.l(mr.outputs[0],e.inputs['Strength']);k.l(e.outputs[0],k.out.inputs['Surface'])
    vol.hide_render=True
    for o in col.objects:
        if o.type=='LIGHT':o.hide_render=True
        elif o.type=='MESH' and o is not vol:o.data.materials.clear();o.data.materials.append(k.m)
    c.samples=8;c.use_denoising=False;c.max_bounces=0;S.view_settings.view_transform='Raw';S.view_settings.look='None'
    for n in D:aim(n);cam.dof.use_dof=False;shoot(n+'-depth')
