# A human body sculpted as a distance field: muscles, joints, creased cloth and fitted plates. Metres, facing -y.
import numpy as np
try:import openvdb as vdb
except ImportError:import pyopenvdb as vdb
def human(J,plates=True,q=.0085,B=1.):   # B: how heavily built
    """J: joints 'hipR kneeR ankR toeR shR elR haR' and L, plus 'pel','chest'. Returns (cloth verts,faces),(armour verts,faces)."""
    J={k:np.array(v,float) for k,v in J.items()};pts=np.array(list(J.values()));lo=pts.min(0)-.19;hi=pts.max(0)+.19;hi[2]=max(hi[2],1.52)
    X,Y,Z=[a.astype('f4') for a in np.mgrid[lo[0]:hi[0]:q,lo[1]:hi[1]:q,lo[2]:hi[2]:q]]
    def ell(c,r):
        r=[w*B for w in r]
        a,b,d=X-c[0],Y-c[1],Z-c[2];k0=np.sqrt((a/r[0])**2+(b/r[1])**2+(d/r[2])**2);k1=np.sqrt((a/r[0]**2)**2+(b/r[1]**2)**2+(d/r[2]**2)**2)+1e-5;return k0*(k0-1)/k1
    def cp(a,b,r,s):
        r,s=r*B,s*B
        d=b-a;h=np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1]+(Z-a[2])*d[2])/max(d@d,1e-6),0,1);return np.sqrt((X-a[0]-d[0]*h)**2+(Y-a[1]-d[1]*h)**2+(Z-a[2]-d[2]*h)**2)-(r+(s-r)*h)
    def un(a,b,k):h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
    def limb(D,a,b,prof,k,off=np.zeros(3)):
        for (t0,r0,o0),(t1,r1,o1) in zip(prof,prof[1:]):D=un(D,cp(a+(b-a)*t0+off*o0,a+(b-a)*t1+off*o1,r0,r1),k)
        return D
    V=np.array;pe,ch=J['pel'],J['chest'];mid=(pe+ch)/2
    D=ell(pe,(.150,.112,.115));D=un(D,ell(mid+V((0,-.004,0)),(.128,.094,.17)),.07);D=un(D,ell(ch,(.166,.112,.185)),.07)
    D=un(D,ell(ch+V((0,-.045,.055)),(.142,.075,.085)),.05)
    back=V((0,1.,0))
    for s in'RL':
        g=1 if s=='R' else -1;sh,el,ha,hp,kn,an,to=[J[n+s] for n in('sh','el','ha','hip','knee','ank','toe')]
        D=un(D,cp(ch+V((g*.05,.0,.135)),sh+V((0,0,.012)),.058,.056),.06)                      # collarbone to shoulder
        D=un(D,cp(ch+V((g*.03,.02,.24)),sh+V((-g*.04,.012,.03)),.040,.036),.06)                # neck muscle
        D=un(D,cp(ch+V((g*.125,.03,.06)),mid+V((g*.085,.02,.0)),.062,.045),.05)                # flank
        D=un(D,ell(pe+V((g*.075,.062,-.045)),(.082,.075,.085)),.05)
        A=ell(sh+(el-sh)*.12+V((g*.010,0,.0)),(.066,.068,.078))
        A=limb(A,sh,el,[(0,.058,0),(.30,.053,0),(.62,.052,-1),(1,.040,0)],.035,back*.010);A=limb(A,el,ha,[(0,.041,0),(.28,.047,0),(.65,.038,0),(1,.028,0)],.03)
        D=un(D,A,.035)
        Lg=limb(np.full(X.shape,9.,'f4'),hp,kn,[(0,.090,0),(.35,.086,-1),(.75,.067,-1),(1,.056,0)],.05,back*.014)
        Lg=limb(Lg,kn,an,[(0,.054,0),(.28,.061,1),(.62,.049,.8),(1,.039,0)],.04,back*.020)
        ft=to-an;Lg=un(Lg,cp(an+V((0,0,-.03))-ft*V((.18,.18,0)),an+ft*.45+V((0,0,-.012)),.043,.041),.03);Lg=un(Lg,cp(an+ft*.45+V((0,0,-.012)),to,.043,.030),.03)
        D=un(D,Lg,.05)
    D=np.maximum(D,-Z+.004)
    # creases gather where the cloth bends
    W=np.zeros_like(X)
    for n,r in(('kneeR',.13),('kneeL',.13),('elR',.10),('elL',.10),('hipR',.15),('hipL',.15),('shR',.10),('shL',.10)):
        c=J[n];d=np.sqrt((X-c[0])**2+(Y-c[1])**2+(Z-c[2])**2);W+=np.exp(-(d/r)**2)
    cre=np.sin(Z*150+7*np.sin(X*21+Y*17)+4*np.sin(Y*33))*(.5+.5*np.sin(X*27-Y*31+Z*12));C=D-.006-.0055*cre*np.minimum(W,1.2)-.0015*np.sin(Z*70+X*60)
    def tomesh(F):
        F=np.clip(F,-3*q,3*q);g=vdb.FloatGrid(3*q);g.copyFromArray(F.astype('f4'));v,f=g.convertToQuads(0.);return (v*q+lo).tolist(),[tuple(int(i) for i in t[::-1]) for t in f]
    out=[tomesh(C)]
    if plates:
        R=np.full(X.shape,9.,'f4');add=lambda r:np.minimum(R,r)
        cc=ch+V((0,-.02,.03));R=add(np.maximum(np.abs(X-cc[0])-.140*B-.20*(Z-cc[2]),np.abs(Z-cc[2])-.105))   # cuirass, front and back
        R=np.maximum(R,-(np.abs(X-cc[0])-.004+.0*Z));R=np.maximum(R,-(np.abs(Z-cc[2]+.045+.10*np.abs(X-cc[0]))-.005))
        for k in range(3):z=mid[2]+.055-.058*k;R=add(np.maximum(np.abs(Z-z+.12*np.abs(X-mid[0]))-.024,np.abs(X-mid[0])-.118*B))
        R=add(np.abs(Z-pe[2]-.055)-.020)                                                                          # belt
        def seg(a,b,t0,t1,side=None,wide=.0,rad=.115):
            rad=rad*B
            d=b-a;h=((X-a[0])*d[0]+(Y-a[1])*d[1]+(Z-a[2])*d[2])/(d@d);r=np.sqrt((X-a[0]-d[0]*h)**2+(Y-a[1]-d[1]*h)**2+(Z-a[2]-d[2]*h)**2)
            m=np.maximum(np.maximum(t0-h,h-t1)*np.sqrt(d@d),r-rad)
            if side is not None:m=np.maximum(m,wide-((X-a[0]-d[0]*h)*side[0]+(Y-a[1]-d[1]*h)*side[1]+(Z-a[2]-d[2]*h)*side[2]))
            return m
        for s in'RL':
            g=1 if s=='R' else -1;sh,el,ha,hp,kn,an=[J[n+s] for n in('sh','el','ha','hip','knee','ank')]
            c=sh+(el-sh)*.10
            for k in range(3):cz=c+(el-sh)*(.0+.17*k);R=add(seg(sh,el,-.22+.19*k,-.055+.19*k,V((g*.8,0,.6)),-.012))
            R=add(seg(el,ha,.16,.50));R=add(seg(el,ha,.54,.86))
            R=add(seg(hp,kn,.30,.60,V((g*.75,-.65,0)),.012,.13));R=add(seg(hp,kn,.64,.82,V((g*.5,-.85,0)),.016,.13))
            R=add(np.sqrt((X-kn[0])**2+(Y-kn[1]+.05)**2+((Z-kn[2])*.8)**2)-.052)
            R=add(seg(kn,an,.18,.52,V((0,-1.,0)),-.02));R=add(seg(kn,an,.56,.90))
        th=.008-.004*np.clip(R/.012+1,0,1);S=np.maximum(D-th-.004,R);out.append(tomesh(S))
    return out
GUARD=dict(pel=(.03,.03,.835),chest=(-.03,-.035,1.18),hipR=(.122,.045,.79),kneeR=(.315,-.10,.455),ankR=(.43,.045,.095),toeR=(.57,-.075,.035),hipL=(-.062,.01,.79),kneeL=(-.235,-.21,.455),ankL=(-.335,-.13,.095),toeL=(-.42,-.31,.035),
 shR=(.165,.045,1.345),elR=(.395,-.055,1.225),haR=(.345,-.275,1.395),shL=(-.215,-.085,1.285),elL=(-.42,-.13,1.095),haL=(-.315,-.355,1.03))
RAIDER=dict(pel=(0,0,.90),chest=(0,-.01,1.23),hipR=(.09,0,.86),kneeR=(.17,-.07,.49),ankR=(.20,.03,.10),toeR=(.25,-.15,.035),hipL=(-.09,0,.86),kneeL=(-.20,-.02,.49),ankL=(-.26,.10,.10),toeL=(-.33,-.07,.035),
 shR=(.20,0,1.365),elR=(.37,.05,1.16),haR=(.40,-.10,.93),shL=(-.20,0,1.365),elL=(-.38,.04,1.17),haL=(-.43,-.20,1.02))
FALLING=dict(RAIDER,kneeR=(.13,-.12,.47),ankR=(.12,.06,.09),toeR=(.13,-.02,.03),kneeL=(-.12,-.05,.46),ankL=(-.12,.13,.08),toeL=(-.13,.06,.02),elR=(.41,.06,1.20),haR=(.46,-.04,.96),haL=(-.40,-.14,.98))
# the guard is taller and broader: 1.07 in height, shoulders and arms set wider still
GUARD={k:(x*1.07+(.030 if k[-1]=='R' else -.030)*(k[:2] in('sh','el','ha')),y*1.07,z*1.07) for k,(x,y,z) in GUARD.items()}
