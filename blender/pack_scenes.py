# grade and pack the pictures of the newer scenes for the page:  python blender/pack_scenes.py [name ...]
import subprocess,sys,os
from PIL import Image,ImageFilter
O='blender/out/';W='site/img/'
for n,web in(('front','listen'),('far','far'),('carve','carve'),('low','low'),('hall','hall'),('enter','enter'),('wind','wind'),('keeper','keeper')):
    pre='ha-' if n in('hall','enter','wind','keeper') else 'st-'
    if sys.argv[1:] and n not in sys.argv[1:] or not os.path.exists(O+pre+f'{n}.png'):continue
    subprocess.run([sys.executable,'blender/grade.py',O+pre+f'{n}.png',O+pre+f'{n}_g.png','web'],check=True)
    i=Image.open(O+pre+f'{n}_g.png');(i if n in('front','hall') else i.convert('L')).save(W+web+'.webp',quality=88)
    d=O+pre+f'{n}-depth.png'
    if os.path.exists(d):Image.open(d).convert('L').resize((i.width//2,i.height//2),Image.NEAREST).filter(ImageFilter.MinFilter(7 if n in('front','hall') else 3)).save(W+web+'-depth.webp',lossless=True)
    print(n,i.size,os.path.getsize(W+web+'.webp')//1024,'KB')
