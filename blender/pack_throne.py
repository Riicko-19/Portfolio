# Your two throne pictures for the web.  python -I blender/pack_throne.py
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
W='site/img/';w=Image.open('refs/throne-abijith.webp').convert('RGB');w.resize((2560,1440),Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.4,50,2)).save(W+'throne.webp',quality=88,method=6)
# the square close-up, with the wide picture softly out of focus on both sides so the whole face fits a cinema frame
K=3.95;S=1254;T=2996;L=(T-S)//2;x0=811-L/K;y0=172
b=np.asarray(w.crop((round(x0),y0,round(x0+T/K),round(y0+S/K))).resize((T,S),Image.LANCZOS).filter(ImageFilter.GaussianBlur(7))).astype(float);p=np.asarray(Image.open('refs/throne-closeup.webp').convert('RGB')).astype(float)
x=np.arange(S);f=np.clip(np.minimum(x,S-1-x)/190,0,1);f=(f*f*(3-2*f))[None,:,None];b[:,L:L+S]=b[:,L:L+S]*(1-f)+p*f;Image.fromarray(b.astype('u1')).resize((2400,1004),Image.LANCZOS).save(W+'throne-near.webp',quality=90,method=6)
d=Image.new('L',(T//3,S//3),45);g=ImageDraw.Draw(d);s=lambda P,v:g.polygon([((x+L)/3,y/3) for x,y in P],fill=v)
s([(180,1254),(230,1040),(400,890),(600,1010),(890,750),(1010,740),(1254,830),(1700,1254)],170)
s([(330,440),(350,360),(480,260),(620,205),(760,225),(900,330),(935,450),(910,640),(905,740),(890,900),(620,1015),(470,1015),(400,890),(375,700),(360,590)],200)
d.filter(ImageFilter.GaussianBlur(12)).save(W+'throne-near-depth.webp',quality=92)
