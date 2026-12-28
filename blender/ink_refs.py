# Prepare the two supplied pictures for the page's ink look: enlarge, even out the light, add pen lines.
import numpy as np
from PIL import Image,ImageFilter
def blur(a,s):
    r=int(s*3)+1;k=np.exp(-.5*(np.arange(-r,r+1)/s)**2);k/=k.sum()
    for ax in(0,1):
        b=np.pad(a,[(r,r) if q==ax else (0,0) for q in(0,1)],mode='edge');a=np.apply_along_axis(lambda v:np.convolve(v,k,'valid'),ax,b)
    return a.astype('f4')
def go(src,dst,lo,hi,gam,loc,line):
    im=Image.open(src).convert('RGB');im=im.resize((im.width*4,im.height*4),Image.LANCZOS)
    a=np.asarray(im).astype('f4')/255;L=a@np.array([.3,.59,.11],'f4')
    L=blur(L,2.2)
    L=np.clip((L-lo)/(hi-lo),0,1)**gam
    L=np.clip(L+loc*(L-blur(L,60)),0,1)                 # lift detail out of the shadows
    d=blur(L,2.5)-.985*blur(L,5.5);e=np.clip(-d*line-.12,0,1)   # pen lines where it turns dark quickly
    L=L*(1-e);L=np.clip(L+.8*(L-blur(L,3)),0,1)
    Image.fromarray((L*255).astype('u1')).save(dst,quality=88)
go('refs/closeup.png','site/img/closeup.webp',.03,.80,.72,.75,16)
go('refs/fight.png','site/img/fight.webp',.035,.52,.62,.8,14)
