# The lamp-bearer: an original cloaked figure, one arm raising a lamp. Stance and feet from fig-man, everything else drawn here.
# python -I blender/lampbearer.py  -> out/fig-lamp.npz
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
O='blender/out/';z=np.load(O+'fig-man.npz');m=z['m'].copy();rgb=z['rgb'].astype(float)/255;H,W=m.shape;Y,X=np.mgrid[:H,:W]/2.
def curve(P,n=14):   # smooth closed outline through the points
    P=np.array(P,float);o=[]
    for i in range(len(P)):
        a,b,c,d=P[i-1],P[i],P[(i+1)%len(P)],P[(i+2)%len(P)]
        for t in np.linspace(0,1,n,endpoint=False):o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return [(x*2,y*2) for x,y in o]
def sh(P,sm=True):i=Image.new('L',(W,H));ImageDraw.Draw(i).polygon(curve(P) if sm else [(x*2,y*2) for x,y in P],fill=255);return np.asarray(i)>127
m&=~((X>462)&(Y>325)&(Y<590));m&=~((X<335)&(Y>300)&(Y<585))
rgb=rgb.mean(-1,keepdims=True)*np.array([.30,.32,.40])
cloak=sh([(372,296),(338,312),(318,360),(300,440),(276,540),(240,640),(196,728),(150,790),(196,800),(236,784),(280,806),(326,782),(366,796),(404,752),(440,770),(470,730),(474,600),(470,470),(482,380),(486,330),(458,306),(420,294)])
hood=sh([(396,208),(366,220),(352,254),(354,288),(366,312),(398,322),(432,312),(446,288),(444,252),(428,220)])
arm=sh([(446,304),(474,304),(506,284),(532,250),(546,206),(552,168),(568,166),(572,206),(566,256),(546,306),(510,344),(478,366),(452,360)]);hand=sh([(551,170),(548,150),(554,136),(566,134),(574,146),(572,170)])
cuff=sh([(540,214),(570,220),(566,262),(556,300),(536,300),(524,268)])
lamp=sh([(546,122),(578,122),(584,104),(578,66),(570,56),(554,56),(546,66),(540,104)],False);ring=((X-562)**2+(Y-50)**2<81)&((X-562)**2+(Y-50)**2>30);post=(abs(X-562)<4)&(Y>118)&(Y<140)
G=np.random.default_rng(3);no=lambda s:nd.gaussian_filter(G.standard_normal((H,W)),s)*s*3.5
ang=(X-405)/np.maximum(Y-150,8);f=.5+.5*np.sin(ang*46+no(40)*1.0+Y*.006);f=.55*f+.45*(.5+.5*np.sin(ang*101+no(30)*1.4));shade=.05+.15*f**1.6+.012*no(1.5)
for g,k in((cloak,1.),(arm,.9),(cuff,1.15),(hood,1.05)):
    ed=np.clip(nd.distance_transform_edt(g)/36,0,1);rgb[g]=((shade*k*(.55+.45*ed))[...,None]*np.array([.80,.92,1.30]))[g]
rgb[hand]=(.20,.13,.09);rgb[lamp]=(1.,.72,.34);bar=lamp&((abs(X-551)<2)|(abs(X-573)<2)|(Y<68)|(Y>116));rgb[bar|ring|post]=(.10,.07,.045)
trim=cloak&~nd.binary_erosion(cloak,iterations=7)&(Y>735);rgb[trim]=(.40,.27,.12)
m|=cloak|hood|arm|cuff|hand|lamp|ring|post;m=nd.gaussian_filter(m.astype(float),2)>.5;rgb=np.clip(rgb,0,1)
i=nd.distance_transform_edt(~nd.binary_erosion(m,iterations=2),return_distances=False,return_indices=True);rgb=rgb[i[0],i[1]]
np.savez_compressed(O+'fig-lamp.npz',rgb=(rgb*255).astype('u1'),m=m,foot=z['foot'],mid=z['mid'],per=z['per'])
s=Image.new('RGB',(W,H),(150,140,125));s.paste(Image.fromarray((rgb**.7*255).astype('u1')),(0,0),Image.fromarray(m));s.resize((W//2,H//2)).save(O+'lamp.png')
# the same man without the lamp, for when he walks away -> out/fig-gone.npz
n=m.copy();n&=~((X>466)&(Y<306));n&=~((X>484)&(Y<390));np.savez_compressed(O+'fig-gone.npz',rgb=(rgb*255).astype('u1'),m=n,foot=z['foot'],mid=z['mid'],per=z['per'])
