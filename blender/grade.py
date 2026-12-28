# film finish: glow, cool shadows, vignette, grain
import sys,numpy as np
from PIL import Image,ImageFilter
a=Image.open(sys.argv[1]).convert('RGB');w,h=a.size;x=np.asarray(a,float)/255
L=x@[.3,.6,.1];hot=Image.fromarray((np.clip((x-.62)/.38,0,1)*255).astype('uint8'))
for r,k in((h*.02,.16),(h*.07,.15),(h*.2,.12)):x=1-(1-x)*(1-k*np.asarray(hot.filter(ImageFilter.GaussianBlur(r)),float)/255)
x=np.clip(x,0,1);x=x*.72+x*x*(3-2*x)*.28
L=(x@[.3,.6,.1])[...,None];x=x*(1-(1-L)**2*np.array([.22,.06,0]))
if len(sys.argv)>3:Image.fromarray((np.clip(x,0,1)*255).astype('uint8')).save(sys.argv[2],quality=90);sys.exit()  # the page adds its own vignette and grain
yy,xx=np.mgrid[-1:1:h*1j,-1:1:w*1j];x*=(1-.5*np.clip(np.hypot(xx*.85,yy*.75)-.35,0,1)**1.5)[...,None]
x+=np.random.default_rng(1).normal(0,.011,(h,w,1))
Image.fromarray((np.clip(x,0,1)*255).astype('uint8')).save(sys.argv[2])
