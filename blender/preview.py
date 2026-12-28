# The picture shown when the link is shared. python blender/preview.py -> site/preview.jpg
from PIL import Image,ImageDraw,ImageFont,ImageFilter
i=Image.open('blender/out/cf/aisle.png').convert('RGB');w,h=i.size;cw=round(h*1200/630);x0=int(w*.475-cw/2);i=i.crop((x0,0,x0+cw,h)).resize((1200,630),Image.LANCZOS)
i=i.point([min(255,int(255*(1-(1-v/255)**1.35))) for v in range(256)]*3)
g=Image.linear_gradient('L').resize((1200,360)).transpose(Image.FLIP_TOP_BOTTOM).point(lambda v:int(v*.72))
m=Image.new('L',(1200,630),0);m.paste(g,(0,0));i.paste((8,5,3),(0,0),m)
F=lambda s:ImageFont.truetype('C:/Windows/Fonts/GOTHIC.TTF',s);d=ImageDraw.Draw(i)
def spaced(t,y,f,sp,c):
    W=sum(d.textlength(k,font=f)+sp for k in t)-sp;x=600-W/2
    for k in t:d.text((x,y),k,font=f,fill=c);x+=d.textlength(k,font=f)+sp
spaced('Abijith',48,F(118),24,(255,219,166));spaced('A portfolio you can step inside',198,F(30),1.5,(241,235,222))
i.save('site/preview.jpg',quality=86,optimize=True);print(i.size)
