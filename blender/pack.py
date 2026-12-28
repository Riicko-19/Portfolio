# grade the panel renders and pack them for the page
import subprocess,sys,numpy as np
from PIL import Image,ImageFilter
O='blender/out/n/';W='site/img/'
for n in('wide','face'):
    subprocess.run([sys.executable,'blender/grade.py',O+n+'.png',O+n+'_g.png','web'],check=True)
    Image.open(O+n+'_g.png').convert('L').save(W+n+'.webp',quality=86)
    Image.open(O+n+'-depth.png').convert('L').filter(ImageFilter.MinFilter(3)).save(W+n+'-depth.webp',lossless=True)
F=[]
for i in range(18):
    subprocess.run([sys.executable,'blender/grade.py',O+f'drop{i:02d}.png',O+'g.png','web'],check=True);F.append(Image.open(O+'g.png').convert('L'))
w,h=F[0].size;A=Image.new('L',(w*6,h*3))
for i,f in enumerate(F):A.paste(f,(i%6*w,i//6*h))
A.save(W+'drop.webp',quality=80);print(w,h,A.size)
subprocess.run([sys.executable,'blender/place.py'],check=True)   # the doorway scene uses the supplied figure
