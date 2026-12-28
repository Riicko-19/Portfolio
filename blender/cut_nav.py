# Cut the supplied guide picture out of its background
import numpy as np
from PIL import Image
from scipy import ndimage as nd
a=np.asarray(Image.open('refs/navigator.png').convert('RGB')).astype(float)/255;h,w,_=a.shape
L=a@[.3,.59,.11];red=a[...,0]-a[...,1];x=np.arange(w)[None,:]
m=((L<.33)|((red>.18)&(L<.45)))&(x>160)&(x<325);m=nd.binary_opening(m,iterations=2)
lab,n=nd.label(m);m=lab==(1+np.argmax(nd.sum(m,lab,range(1,n+1))));m=nd.binary_fill_holes(m)
m=nd.binary_opening(np.pad(m,((0,30),(0,0)),mode='edge'),nd.iterate_structure(nd.generate_binary_structure(2,1),7))[:h]
ys,xs=np.nonzero(m);print('box',xs.min(),ys.min(),xs.max(),ys.max(),w,h)
b=(max(xs.min()-6,0),max(ys.min()-6,0),min(xs.max()+7,w),h);S=3
core=nd.binary_erosion(np.pad(m,((0,9),(0,0)),mode='edge'),iterations=3)[:h];i=nd.distance_transform_edt(~core,return_distances=False,return_indices=True);c=np.where(core[...,None],a,a[i[0],i[1]])
al=nd.gaussian_filter(np.pad(m.astype(float),((0,9),(0,0)),mode='edge'),1.3)[:h]
c=np.clip(c*1.25,0,1)
o=Image.fromarray((np.dstack([c,al])*255).astype('u1')).crop(b);o=o.resize((o.width*S,o.height*S),Image.LANCZOS);p=np.asarray(o).copy();p[...,3]=(np.clip((p[...,3]/255.-.40)/.2,0,1)*255).astype('u1')
o=Image.fromarray(p);o.save('site/img/navigator.webp',quality=88);print(o.size)
v=Image.new('RGB',(o.width*2,o.height),(231,223,204));v.paste((70,110,115),(o.width,0,o.width*2,o.height));v.paste(o,(0,0),o);v.paste(o,(o.width,0),o);v.save('blender/out/csheet.png')
