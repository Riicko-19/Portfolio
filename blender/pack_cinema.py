# Turns the cutscene renders into web pictures. python pack_cinema.py [folder in blender/out] [only,these]
import sys,os,glob
from PIL import Image,ImageFilter
H=os.path.dirname(os.path.abspath(__file__));I=os.path.join(H,'out',sys.argv[1] if len(sys.argv)>1 else 'cf');W=os.path.join(H,'..','site','img')
for n in('sea','cliff','dusk','canyon','city','dunes','gate','hall','close','crowd','crowd-up','elder','aisle','judge','wall','cut','lamp'):
    p=f'{I}/{n}.png'
    if not os.path.exists(p) or len(sys.argv)>2 and n not in sys.argv[2].split(','):continue
    Image.open(p).convert('RGB').save(f'{W}/{n}.webp',quality=88,method=6)
    d=f'{I}/{n}-depth.png'
    if os.path.exists(d):Image.open(d).convert('L').resize((910,381),Image.LANCZOS).filter(ImageFilter.MaxFilter(11 if n=='close' else 3)).filter(ImageFilter.GaussianBlur(7 if n=='close' else 1.4)).save(f'{W}/{n}-depth.webp',quality=90,method=6)
def fit(i,asp,w):   # crop to what is drawn, then centre on a sheet of the right shape
    i=i.convert('RGBA');b=i.getbbox();i=i.crop(b);h=round(w/asp);k=min(w*.98/i.width,h*.98/i.height);i=i.resize((round(i.width*k),round(i.height*k)),Image.LANCZOS);o=Image.new('RGBA',(w,h));o.paste(i,((w-i.width)//2,(h-i.height)//2));return o
if len(sys.argv)<3 and os.path.exists(I+'/ship.png'):fit(Image.open(I+'/ship.png'),3,2100).save(W+'/ship-hull.webp',quality=90,method=6)
if len(sys.argv)<3 and os.path.exists(I+'/tower.png'):fit(Image.open(I+'/tower.png'),.32,512).save(W+'/tower.webp',quality=90,method=6)
for v in('side','rear') if len(sys.argv)<3 else ():   # eight wing positions on one sheet, two rows of four
    F=[Image.open(f'{I}/th-{v}{f}.png').convert('RGBA') for f in range(8)];w,h=F[0].size;w2=800;h2=round(h*w2/w);o=Image.new('RGBA',(w2*4,h2*2))
    for f,i in enumerate(F):o.paste(i.resize((w2,h2),Image.LANCZOS),(f%4*w2,f//4*h2))
    o.save(f'{W}/th-{v}.webp',quality=88,method=6)
print({os.path.basename(f):os.path.getsize(f)//1024 for f in sorted(glob.glob(W+'/*.webp'),key=os.path.getmtime)[-14:]})
