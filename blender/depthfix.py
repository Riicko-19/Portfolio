# fill the holes seen through floor gaps, then grow near things slightly so edges travel with them
import numpy as np
from PIL import Image,ImageFilter
d=Image.open('blender/out/depth.png').convert('L');a=np.asarray(d).astype(float);m=np.asarray(d.filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.MaxFilter(5))).astype(float)
bad=(a<m*.8)&(a<56);a[bad]=m[bad];print('filled',bad.sum())
Image.fromarray(a.astype('uint8')).filter(ImageFilter.MinFilter(5)).save('site/img/door-depth.webp',lossless=True)
