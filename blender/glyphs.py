# Rows of an invented alphabet, for the carved law in cinema_hall.py. python blender/glyphs.py -> out/glyphs-31.npy, out/glyphs-58.npy
import random,os
import numpy as np
H=os.path.dirname(os.path.abspath(__file__))
def script(w,h,rows,seed,cols=26,only=None):   # rows of an invented alphabet as a height picture: 1 is untouched stone, 0 is the bottom of a cut
    from PIL import Image as I_,ImageDraw as D_,ImageFilter as F_
    i=I_.new('L',(w,h),255);d=D_.Draw(i);q=random.Random(seed);rh=h/rows
    for r in range(rows):
        x=w*.03
        while x<w*.96:
            cw=rh*q.uniform(.30,.62)
            if q.random()<.13:x+=cw*.8;continue
            y0=r*rh+rh*.22;y1=r*rh+rh*.78;t=max(2,int(rh*.055));P=[(x+cw*u,y0+(y1-y0)*v) for u in(0,.5,1) for v in(0,.5,1)]
            if only is None or r==only:
                for _ in range(q.randint(2,4)):
                    k=q.random();a_,b_=q.sample(P,2)
                    if k<.62:d.line([a_,b_],fill=0,width=t)
                    elif k<.88:d.arc([min(a_[0],b_[0]),y0,min(a_[0],b_[0])+cw*.9+2,y1],q.choice((0,90,180,270)),q.choice((360,400,450)),fill=0,width=t)
                    else:d.ellipse([a_[0]-t,a_[1]-t,a_[0]+t,a_[1]+t],fill=0)
            else:[q.random() for _ in range(3)]
            x+=cw+rh*.13
    return np.asarray(i.filter(F_.GaussianBlur(max(1,h/rows*.010))),'f4')/255
for w,h,rows,seed in((2600,1105,11,31),(2900,1213,3,58)):np.save(os.path.join(H,'out','glyphs-%d.npy'%seed),script(w,h,rows,seed))
