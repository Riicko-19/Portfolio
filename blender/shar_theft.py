# A railway platform. Someone waits with their back to the bench; someone else picks up the bag on it.
world((.55,.65,.75),.10)
tile=mat('tile',(.42,.42,.40),.28,.10,2.2,.05,tile=(.6,.6,0.),grout=(.16,.16,.15),dirt=.35);yel=mat('yellow',(.72,.47,.04),.55,.12,5,.3,dirt=.3);wht=mat('white',(.70,.70,.67),.5,.1,4,dirt=.3)
wall=mat('wall',(.62,.66,.64),.30,.08,2,.03,tile=(.30,.15,.5,(pi/2,0,0)),grout=(.30,.31,.30),dirt=.45);ball=mat('ballast',(.10,.09,.08),.95,.6,22,1.);rail=mat('rail',(.35,.30,.27),.35,.3,8,metal=1);dark=mat('dark',(.05,.055,.06),.45,.2,6);steel=mat('steel',(.55,.56,.57),.32,.1,8,metal=1);blue=mat('blue',(.02,.09,.26),.4,.08,4);ceil=mat('ceil',(.45,.46,.46),.8,.1,2,dirt=.3);lampm=mat('tube',(.93,.98,1.),emit=9);wood=mat('wood',(.20,.11,.055),.5,.35,7,.2);poster=[mat('po%d'%i,c,emit=.28) for i,c in enumerate([(.42,.09,.05),(.04,.12,.20),(.60,.55,.42)])];concrete=mat('conc',(.30,.29,.27),.85,.2,3,.5,dirt=.5)
box((-14,-9,-.3),(14,3.2,0),tile,0);box((-14,3.02,-.02),(14,3.22,.006),wht,0);box((-14,2.25,0),(14,2.65,.008),yel,0)
for x in np.arange(-9,9,.2):
    for y in(2.35,2.45,2.55):pass
box((-14,3.2,-1.3),(14,8.2,-1.05),ball,0);box((-14,3.2,-1.2),(14,3.3,-.3),concrete,0)
for y in(4.6,6.05):box((-14,y-.035,-1.0),(14,y+.035,-.86),rail,.01)
for x in np.arange(-13,13,.65):box((x,4.1,-1.06),(x+.24,6.5,-.98),concrete,.01)
box((-14,8.1,-1.2),(14,8.4,5),wall,0);box((-14,8.04,1.95),(14,8.1,2.30),blue,0);words('PLATFORM  2',(1.4,8.03,2.12),.24,wht);words('PLATFORM  2',(-7,8.03,2.12),.24,wht)
for i,x in enumerate((-4.6,.2,5.4)):box((x-.05,8.02,.12),(x+1.75,8.09,1.62),steel,.01);box((x,8.0,.17),(x+1.70,8.03,1.57),poster[i],0)
for t,x,z,s_ in(('NIGHT',-3.75,1.22,.36),('TRAINS',-3.75,.90,.36),('every hour',-3.75,.50,.17),('MIND',1.05,1.24,.40),('THE GAP',1.05,.86,.40)):words(t,(x,7.985,z),s_,wht)
box((.2,7.985,.34),(1.9,8.0,.50),yel,0);rod((-3.15,7.985,.40),(-3.15,8.0,.40),.10,yel,24)
for c,P in((blue,[(5.55,.5),(6.0,.5),(6.4,.95),(7.0,.95)]),(poster[0],[(5.6,1.35),(6.1,1.35),(6.4,.95),(6.4,.35)]),(dark,[(5.55,.8),(6.1,.8),(6.7,1.4),(7.0,1.4)])):
    for a,b in zip(P,P[1:]):rod((a[0],7.985,a[1]),(b[0],7.985,b[1]),.022,c)
    for a in P:rod((a[0],7.95,a[1]),(a[0],7.97,a[1]),.038,wht,16)
box((-14,-9,4.4),(14,8.4,4.6),ceil,0)
for y in(-3.,.6,2.9,6.8):
    for x in np.arange(-11,12,3.2):box((x,y-.05,4.24),(x+2.2,y+.05,4.32),lampm,0);area((x+1.1,y,4.2),(x+1.1,y,0),2.2,62,(.90,.97,1.),.12)
for x in(-6.4,6.6):
    box((x-.28,.9,0),(x+.28,1.46,4.4),wht,.03);box((x-.29,.89,1.35),(x+.29,1.47,1.75),blue,.03);box((x-.31,.87,0),(x+.31,1.49,.16),dark,.02)
def bench(x,y):
    for i in range(4):box((x-.95,y-.22+i*.12,.42),(x+.95,y-.12+i*.12,.45),wood,.008)
    for i in range(3):box((x-.95,y-.30-i*.02,.56+i*.12),(x+.95,y-.27-i*.02,.65+i*.12),wood,.008)
    for g in(-.8,.8):rod((x+g,y-.25,.0),(x+g,y-.32,.9),.022,steel);rod((x+g,y+.22,.0),(x+g,y+.22,.42),.022,steel);rod((x+g,y-.27,.40),(x+g,y+.24,.40),.018,steel)
bench(-.75,1.05);bench(-4.6,1.05)
# a bin and a hanging sign
rod((3.6,.9,0),(3.6,.9,.82),.21,steel,28);rod((3.6,.9,.82),(3.6,.9,.86),.22,dark,28);box((13.6,-9,-1.3),(14,8.4,4.6),dark,0);box((-14,-9,-1.3),(-13.6,8.4,4.6),dark,0)
rod((-1.2,1.1,3.55),(-1.2,1.1,4.4),.015,dark);rod((1.2,1.1,3.55),(1.2,1.1,4.4),.015,dark);box((-1.5,1.06,3.1),(1.5,1.14,3.55),blue,.01);words('Way out',(0,1.05,3.32),.26,wht)
N=int(10.4*FPS)
# who
wait_=Move.take('40_10',13.5,13.5+N/FPS+.2,FPS);wait_=steady(wait_,(1.55,1.72),pi+.35,hold=1.)
cast('owner',wait_,gender=0.,age=.45,clothes='female_casualsuit01',shoes='shoes03',hair='ponytail01',skin='young_asian_female',tints={'female_casualsuit01':dict(sat=.15,val=.9,rgb=(.85,.42,.38))})
SP=1.12;grab=Move.take('69_69',.35,3.85,FPS,SP);g0=int((2.62-.35)/SP*FPS)   # the frame where the hands close
walk=cycle('07_01',2.3,FPS);pre=straight(walk,(0,0),0.);thief=pre.then(grab,6);gf=len(pre)-6+g0
h=lambda m,k:(joint(m,'RightHand',k)+joint(m,'LeftHand',k))/2
hp=h(thief,.95)[gf];BAG=np.array([1.0,.55]);thief.turn(pi/2+pi/2-thief.heading(gf)+0.,about=(0,0));hp=h(thief,.95)[gf];thief.p[:,:2]+=BAG-hp[:2];print('NOTE hands',h(thief,.95)[gf],'starts',thief.p[0],'ends',thief.p[-1],'heading',thief.heading(0),len(thief),N)
turn_=Move.take('40_10',7.75,9.35,FPS,1.15);thief=thief.then(turn_,8);tf=len(thief);go=cycle('02_01',3.6,FPS,1.15);thief=thief.then(go,8,face=.38);thief=rest(thief,N);print('NOTE turn',tf,len(thief),thief.p[-1]);r=cast('thief',thief,hat=('cap',(.03,.03,.035)),age=.5,clothes='male_casualsuit05',shoes='shoes02',hair='short02',skin='young_caucasian_male',tints={'male_casualsuit05':dict(sat=.5,val=.75)})
k=LEG['thief'];H=h(thief,k);one_=np.clip((np.arange(N)-tf+6)/8,0,1)[:,None];H=H*(1-one_)+joint(thief,'RightHand',k)*one_;pk=backpack((.36,.07,.05));top=np.array([BAG[0],BAG[1],.475]);P=np.repeat(top[None],N,0);up=np.clip((np.arange(N)-gf)/4,0,1)[:,None];P=P*(1-up)+(H+[0,0,-.02])*up;hd=np.array([thief.heading(i) for i in range(N)]);yaw=np.where(np.arange(N)<gf,.15,0)+up[:,0]*(np.unwrap(hd)-0)*1.;carry(pk,P,1,yaw=yaw)
for i,(nm,t,xy,f,sp,kw) in enumerate([('w1','08_01',(1.9,-1.9),pi/2+.30,1.,dict(clothes='male_elegantsuit01',shoes='shoes04',hair='short03',skin='middleage_asian_male',age=.62)),('w2','02_01',(-9.6,-.25),pi/2,1.,dict(gender=0.,clothes='female_casualsuit02',shoes='shoes05',hair='long01',skin='young_asian_female',tints={'female_casualsuit02':dict(sat=.2,val=.8,rgb=(.6,.75,.6))}))]):
    cast(nm,straight(cycle(t,N/FPS,FPS,sp),xy,f),**kw)
camera((-3.6,-5.6,3.75),(.55,1.15,.72),27)
