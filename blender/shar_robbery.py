# A side street at night, by a cash machine. A stranger walking the other way takes hold of a bag, and will not let go.
world((.12,.16,.28),.42)
asph=mat('asphalt',(.045,.046,.05),.55,.25,2.4,.6,wet=.55);pave=mat('pave',(.17,.165,.155),.5,.15,2.4,.3,tile=(.5,.5,.5),grout=(.05,.05,.05),dirt=.5);kerb=mat('kerb',(.24,.23,.21),.7,.2,4,.4,dirt=.4);plaster=mat('plaster',(.30,.25,.20),.85,.18,1.6,.5,dirt=.6);brick=mat('brick',(.23,.095,.06),.85,.25,3,.5,tile=(.24,.08,.5,(pi/2,0,0)),grout=(.17,.15,.13),dirt=.5);dark=mat('dark',(.035,.036,.04),.45,.2,6);steel=mat('steel',(.42,.43,.45),.35,.15,8,metal=1);shut=mat('shutter',(.16,.20,.22),.45,.2,5,metal=.7,dirt=.5);door=mat('door',(.05,.09,.07),.5,.2,5,dirt=.4);screen=mat('screen',(.25,.60,1.),emit=5);sign=mat('sign',(.75,.90,1.),emit=6);red=mat('red',(1.,.10,.05),emit=5);paint=mat('paint',(.55,.55,.52),.6,.25,8,dirt=.5);bag_=mat('bin',(.03,.035,.03),.35,.2,9,.3,coat=.4)
box((-16,-12,-.35),(16,-.02,-.14),asph,0);box((-16,-.04,-.35),(16,.14,.0),kerb,.02);box((-16,.14,-.3),(16,2.6,0),pave,0)
for x in np.arange(-15,16,2.6):box((x,-3.6,-.139),(x+1.3,-3.48,-.136),paint,0)
box((-16,2.6,-.2),(-2.6,3,7),plaster,0);box((-2.6,2.6,-.2),(4.6,3,7),brick,0);box((4.6,2.6,-.2),(16,3,7),plaster,0)
def shutter(x0,x1,h):
    box((x0-.08,2.54,0),(x1+.08,2.62,h+.38),dark,.01);n=int(h/.085)
    for i in range(n):box((x0,2.50,.03+i*h/n),(x1,2.55,.03+(i+.86)*h/n),shut,.012)
    box((x0-.05,2.40,h+.04),(x1+.05,2.56,h+.34),steel,.02)
shutter(-7.4,-3.4,2.5);shutter(5.3,9.4,2.5)
# cash machine
box((-.75,2.46,0),(.75,2.62,2.55),dark,.02);box((-.62,2.38,.75),(.62,2.50,1.95),steel,.03);box((-.36,2.365,1.22),(.20,2.385,1.62),screen,0);box((-.36,2.33,1.02),(.20,2.40,1.10),dark,.01);box((.32,2.36,1.2),(.50,2.385,1.5),dark,.01);box((-.70,2.30,2.12),(.70,2.48,2.48),dark,.02);words('ATM',(0,2.285,2.30),.27,sign);area((0,1.95,2.25),(0,.6,0),.9,55,(.62,.82,1.),.25);area((-.08,2.3,1.42),(-.08,.5,1.2),.5,14,(.35,.65,1.),.35)
# door, pipe, boxes, bins
box((2.3,2.52,0),(3.4,2.62,2.25),door,.01);box((2.2,2.48,-.02),(3.5,2.62,.12),kerb,.02);rod((3.28,2.50,1.02),(3.28,2.50,1.16),.018,steel);rod((4.4,2.50,0),(4.4,2.50,7),.055,dark);rod((-2.75,2.50,0),(-2.75,2.50,7),.045,dark)
box((2.45,2.25,3.0),(3.3,2.6,3.55),steel,.03);box((2.1,2.50,2.5),(3.6,2.56,2.75),dark,.01);words('CLOSED',(2.85,2.49,2.625),.15,red)
for x,y,h in((-3.05,2.05,.62),(-2.55,2.15,.5),(-2.85,1.65,.42)):soft((x-.27,y-.25,0),(x+.27,y+.25,h),bag_,2)
for x in(-6.,-1.9,2.2,6.3):rod((x,.36,0),(x,.36,.92),.055,dark,20);rod((x,.36,.74),(x,.36,.80),.058,paint,20)
spot((-4.6,-1.0,6.2),(-1.2,.6,0),1500,(1.,.60,.26),1.9,.10);spot((7.6,-1.0,6.2),(6.4,.6,0),1100,(1.,.60,.26),1.8,.10);area((1,-9,7),(0,1,1),5,170,(.40,.52,.85),spec=0.);S.view_settings.exposure=.55;spot((1.6,-1.2,6.2),(1.2,.8,0),700,(1.,.66,.34),1.9,.10)
N=int(10.6*FPS);t0,t1=.45,4.55
A_=Move.take('18_03',t0,t1,FPS);B_=Move.take('19_03',t0,t1,FPS);nt=len(A_);dv=(B_.p[:,:2]-A_.p[:,:2])[int(nt*.25):int(nt*.9)].mean(0);tt=-pi/2+.12-math.atan2(dv[0],-dv[1]);pair(A_,B_,(0,0),A_.heading(0)+tt);md=(A_.p[:,:2]+B_.p[:,:2])[int(nt*.25):].mean(0)/2
for m_ in(A_,B_):m_.p[:,:2]+=np.array([-.05,1.12])-md
inA=cycle('02_01',3.7,FPS,1.12);inB=cycle('07_01',3.7,FPS);man=before(inA,A_,8,-pi/2);own=before(inB,B_,8,pi/2);ma=len(man)-nt;gone=ma+int(nt*.90)
man=man.then(Move.take('40_10',7.8,9.3,FPS,1.5),7);man=man.then(cycle('09_01',2.9,FPS,.85,lo=.55,hi=.9),7,face=pi/2-.10);own=own.then(Move.take('19_10',1.2,1.9,FPS),8,face=pi/2);own=own.then(cycle('16_35',2.8,FPS,.85,lo=.55,hi=.95),7,face=pi/2-.02)
print('NOTE',len(man),len(own),N,'meet',ma,'gone',gone,'dist',np.linalg.norm(A_.p[:,:2]-B_.p[:,:2],axis=1)[::8].round(2),'ends',man.p[-1].round(1),own.p[-1].round(1),man.p[0].round(1),own.p[0].round(1))
man,own=rest(man,N),rest(own,N)
cast('man',man,hat=('hood',(.035,.037,.042)),clothes='male_casualsuit05',shoes='shoes02',hair='short02',skin='young_caucasian_male',height=.6,weight=.55,tints={'male_casualsuit05':dict(sat=.2,val=.45)})
cast('owner',own,gender=0.,height=.5,clothes='female_casualsuit01',shoes='shoes03',hair='bob01',skin='young_asian_female',tints={'female_casualsuit01':dict(sat=.1,val=1.1,rgb=(.80,.72,.55))})
ka,kb=LEG['man'],LEG['owner'];J=lambda m,n,k:joint(m,n,k);aR,aL,bR,bL=J(man,'RightHand',ka),J(man,'LeftHand',ka),J(own,'RightHand',kb),J(own,'LeftHand',kb);mid=slice(ma+8,gone)
D={(i,j):np.linalg.norm(x[mid]-y[mid],axis=1).mean() for i,x in(('aR',aR),('aL',aL)) for j,y in(('bR',bR),('bL',bL))};best=min(D,key=D.get);print('NOTE grip',{k:round(v,2) for k,v in D.items()},best)
ah=dict(aR=aR,aL=aL)[best[0]];bh=dict(bR=bR,bL=bL)[best[1]];f=np.arange(N)[:,None];g1=np.clip((f-(ma+3))/5,0,1);g2=np.clip((f-gone)/2,0,1);g1=g1*g1*(3-2*g1)
P=bh*(1-.55*g1)+ah*.55*g1;P=P*(1-g2)+ah*g2;P[:,2]-=.03;dr=ah-bh;tl=np.zeros((N,2));tl[:,1]=(g1[:,0]*(1-g2[:,0]))*.35*np.sign(dr[:,0]);yaw=np.full(N,.1)
bt=tote((.42,.13,.04));carry(bt,P,1,yaw=yaw+pi/2*0,tilt=tl)
cast('far',straight(cycle('08_01',N/FPS,FPS),(9.6,-6.2),-pi/2-.02),clothes='male_casualsuit03',shoes='shoes01',hair='short04',skin='middleage_asian_male',age=.6,tints={'male_casualsuit03':dict(sat=.4,val=.7)})
camera((3.7,-5.4,3.9),(.10,1.15,.72),27)
