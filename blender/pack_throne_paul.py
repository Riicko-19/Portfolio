# The throne scene with Paul.  python -I blender/pack_throne_paul.py  (pack_throne.py makes Abijith's own two, throne and throne-near; the names are in site/cinema.js, and a new name is what makes returning visitors see a new picture at once)
import shutil
from PIL import Image,ImageFilter
SRC='C:/Users/Abijith/Downloads/duen/1416481.png';W='site/img/'
shutil.copyfile('blender/out/old/throne.webp',W+'paul-wide.webp');shutil.copyfile('blender/out/old/throne-depth.webp',W+'paul-wide-depth.webp')
# the close shot is only a tighter crop of the same picture
a=Image.open(SRC).convert('RGB');w,h=a.size;print('source',w,h);cw=w*.40;ch=cw*1004/2400;x0,y0=w*.375,h*.215
near=a.crop((round(x0),round(y0),round(x0+cw),round(y0+ch))).resize((2400,1004),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6,40,2));near.save(W+'paul-close.webp',quality=88,method=6)
# how near each part is (brighter is nearer), so the camera can move past him without bending his face. Points are on an 810 x 339 view of the crop.
from PIL import ImageDraw
d=Image.new('L',(998,418),45);g=ImageDraw.Draw(d);k=998/810;s=lambda P,v:g.polygon([(x*k,y*k) for x,y in P],fill=v)
s([(274,339),(296,288),(342,232),(380,218),(500,196),(530,184),(566,194),(628,222),(654,262),(692,339)],170)
s([(332,165),(334,108),(350,74),(384,55),(420,51),(462,62),(493,94),(503,130),(510,160),(508,198),(495,210),(480,262),(410,292),(378,274),(362,246),(342,206)],200)
d.filter(ImageFilter.GaussianBlur(9)).save(W+'paul-close-depth.webp',quality=92)
