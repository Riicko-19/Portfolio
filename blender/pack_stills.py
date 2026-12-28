# Crop the supplied pictures, and paint a soft depth map for each so the camera can move inside them.
#   python -I blender/pack_stills.py <folder with the supplied pictures>
import sys,os
from PIL import Image,ImageDraw,ImageFilter
D=sys.argv[1]+'/';W='site/img/'
PIC=dict(cover='alsowallpaper.jpg',flight='1393010.jpg',ship='483747-1920x1336-desktop-hd-house-harkonnen-wallpaper-image.jpg',arena='LE23zrVgAHsT2eR9yoSFgm-1200-80.jpg.webp',
 throne='1416481.png',end='1418821.jpg',voice='dune-part-2-lady-jessica-rebecca-ferguson-4k-wallpaper-uhdpaper.com-301@1@o.jpg',fight='482789-1920x1080-desktop-1080p-duncan-idaho-wallpaper-image.jpg')
CROP=dict(arena=(0,88,1200,586),voice=(384,40,3456,1320),fight=(0,0,1920,960));WIDE=dict(cover=2880,flight=2560,ship=1920,arena=1920,throne=2560,end=2400,voice=2200,fight=1920)
def ramp(stops):
    m=Image.new('L',(1,512))
    for y in range(512):
        t=y/511
        for (a,p),(b,q) in zip(stops,stops[1:]):
            if a<=t<=b:m.putpixel((0,y),int(255*(p+(q-p)*(t-a)/max(b-a,1e-6))));break
    return m.resize((910,512))
def shapes(base,blur,*sh):
    for d,pts in sh:
        m=Image.new('L',base.size);ImageDraw.Draw(m).polygon([(x*910,y*512) for x,y in pts],fill=255)
        base.paste(int(255*d),(0,0),m.filter(ImageFilter.GaussianBlur(blur)))
    return base.filter(ImageFilter.GaussianBlur(3))
box=lambda a,b,c,d:[(a,b),(c,b),(c,d),(a,d)]
DEP=dict(
 cover=lambda:shapes(ramp([(0,0),(.79,.03),(.80,.10),(1,1)]),5,(.62,[(.39,.93),(.39,.79),(.47,.75),(.485,.655),(.54,.655),(.545,.75),(.53,.94)])),
 flight=lambda:shapes(ramp([(0,0),(.25,.03),(.45,.18),(.7,.40),(1,.72)]),7,(.42,[(.02,.15),(.19,.17),(.17,.55),(.17,1),(0,1),(0,.6),(.05,.55)]),(.40,[(.51,0),(.66,0),(.65,.4),(.70,.62),(.53,.62),(.56,.4),(.56,.15)]),(.34,[(.81,.12),(.92,.1),(.90,.6),(.80,.6)]),
   (.93,[(.62,.74),(.70,.60),(.72,.52),(.92,.10),(.96,.14),(.80,.52),(1,.34),(1,.40),(.82,.6),(1,.64),(1,.94),(.84,.92),(.72,.88),(.62,.86),(.40,1),(.34,1),(.60,.76),(.24,.80),(.24,.76)])),
 ship=lambda:shapes(ramp([(0,.62),(.2,.55),(.45,.66),(.60,.42),(.66,.14),(.8,.40),(1,1)]),16,(.36,box(.30,.13,.74,.28))),
 arena=lambda:ramp([(0,.05),(.3,.28),(.7,.62),(1,1)]).filter(ImageFilter.GaussianBlur(4)),
 throne=lambda:shapes(ramp([(0,0),(.5,.05),(.62,.2),(1,.4)]),7,(.42,[(.43,0),(1,0),(1,.62),(.46,.62)]),(.60,[(.24,.72),(.30,.4),(.32,.05),(.44,.05),(.48,.4),(.50,.72)]),(.74,[(0,.72),(.08,.58),(.34,.56),(.46,.62),(.46,1),(0,1)]),(.78,[(.80,.56),(1,.54),(1,1),(.76,1)]),(.86,[(.44,1),(.47,.62),(.50,.45),(.52,.25),(.64,.25),(.68,.5),(.76,.7),(.78,1)])),
 end=lambda:shapes(ramp([(0,0),(1,0)]),9,(.9,[(.10,1),(.14,.66),(.20,.58),(.19,.25),(.26,.09),(.40,.09),(.51,.25),(.51,.55),(.42,.68),(.56,1)])))
for n,f in PIC.items():
    i=Image.open(D+f).convert('RGB')
    if n in CROP:i=i.crop(CROP[n])
    w=WIDE[n];i=i.resize((w,round(i.height*w/i.width)),Image.LANCZOS)
    if n=='arena':i=i.filter(ImageFilter.UnsharpMask(1.6,70,2))
    (i.convert('L') if n in('voice','fight') else i).save(W+n+'.webp',quality=84,method=6)
    if n in DEP:DEP[n]().save(W+n+'-depth.webp',quality=92)
    print(n,i.size,round(i.width/i.height,3),os.path.getsize(W+n+'.webp')//1024,'KB')
