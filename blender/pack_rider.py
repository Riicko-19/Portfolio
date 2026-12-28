# Pack the sisters, the worm and Chani for the page:  python -I blender/pack_rider.py
import os
import numpy as np
from PIL import Image,ImageFilter,ImageOps
O='blender/out/';W='site/img/'
def save(i,n,q=84):i.save(W+n+'.webp',quality=q,method=6);print(n,i.size,os.path.getsize(W+n+'.webp')//1024,'KB')
def dep(n,out,blur):Image.open(O+n+'-depth.png').convert('L').resize((910,455 if n=='sisters' else 512)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(blur)).save(W+out+'-depth.webp',quality=92)
save(Image.open(O+'sisters.png').convert('RGB'),'sisters',86);dep('sisters','sisters',7)
def grade(i,c=1.35,g=1.28):
    a=np.asarray(i)/255.;a=a**g;a=np.clip((a-.40)*c+.40,0,1);l=a@np.array([.3,.59,.11]);return Image.fromarray((np.clip(l[...,None]+(a-l[...,None])*1.12,0,1)*255).astype('u1'))
r=grade(Image.open(O+'n/worm-rise.png').convert('RGB'));save(r,'worm-rise',86);dep('n/worm-rise','worm-rise',4)
save(r.convert('L').resize((1920,1080)),'rise-ink')
def sky(w,h,top,low):
    y=np.linspace(0,1,h)[:,None,None];a=np.array(top)*(1-y)+np.array(low)*y;n=np.random.default_rng(2).random((9,16));n=np.array(Image.fromarray((n*255).astype('u1')).resize((w,h),Image.BICUBIC))/255-.5
    return Image.fromarray(np.clip(np.repeat(a,w,1)+n[...,None]*46,0,255).astype('u1'))
m=Image.open(O+'worm-mouth.png');save(m,'worm-mouth',84)
b=sky(1500,1500,(150,140,125),(215,200,175));b.paste(m,(0,0),m);save(b.convert('L'),'maw')
k=Image.open(O+'worm-back.png');save(k,'worm-back',84)
b=sky(2400,1000,(120,110,100),(225,210,185));b.paste(k,(0,-200),k);save(b.convert('L'),'back')
c=ImageOps.autocontrast(Image.open('refs/paul-chani.png').convert('L').crop((378,62,738,329)),cutoff=.5).resize((1440,1068),Image.LANCZOS)
# cut her from the plain sky and stand her in front of the worm
from PIL import ImageDraw
t=c.filter(ImageFilter.GaussianBlur(5)).convert('L');q=Image.fromarray(np.where(np.asarray(t)>150,255,0).astype('u1'));q=q.copy()
for pt in((1400,40),(1400,900),(900,60)):ImageDraw.floodfill(q,pt,128)
if q.getpixel((3,3))==255:ImageDraw.floodfill(q,(3,3),128)
mask=Image.fromarray(np.where(np.asarray(q)==128,0,255).astype('u1'));ImageDraw.Draw(mask).ellipse((128,120,326,412),fill=255);ImageDraw.Draw(mask).polygon([(170,360),(300,360),(330,470),(150,470)],fill=255);mask=mask.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(2))
bgd=sky(1440,1068,(120,110,95),(205,190,165)).convert('L').convert('RGB');M=m.resize((1700,1700),Image.LANCZOS);bgd.paste(M,(130,-420),M);bgd=Image.eval(bgd.convert('L'),lambda v:int(28+v*.80))
bgd.paste(c,(0,0),mask);c=bgd;save(c,'chani')
# a ready-inked copy for the moment she steps in
w,h=1080,801;L=np.asarray(c.resize((w,h)))/255.;yy,xx=np.mgrid[:h,:w];X=(xx+yy)*.7071/7;Y=(yy-xx)*.7071/7
def dots(v,o=0):return np.clip((np.sqrt(np.clip(v,0,1))*.72-np.hypot((X+o)%1-.5,(Y+o)%1-.5))/.24+.5,0,1)[...,None]
g=L*1.35;q=np.array([11,13,14.])*np.ones((h,w,3));a=dots((g-.17)*1.9);q=q*(1-a)+np.array([178,102,51])*a;a=dots((g-.6)*2.2,.5);q=q*(1-a)+np.array([231,223,204])*a;save(Image.fromarray(q.astype('u1')),'chani-ink',82)
