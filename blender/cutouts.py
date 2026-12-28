# Turn the supplied figure pictures into clean cut-outs the 3D scenes can stand up:  python -I blender/cutouts.py
# out/fig-hooks.npz (refs/hooks-figure.png), out/fig-raider.npz (same body, helmet and blade), out/fig-duncan.npz (refs/figure.png)
import numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
O='blender/out/'
def poly(size,k,ps):
    m=Image.new('L',(size[0]*k,size[1]*k));d=ImageDraw.Draw(m)
    for p in ps:d.polygon([(x*k,y*k) for x,y in p],fill=255)
    return np.asarray(m)>127
def bleed(rgb,core):   # edge colours from inside, so no backdrop is left on the outline
    i=nd.distance_transform_edt(~core,return_distances=False,return_indices=True);return rgb[i[0],i[1]]
def save(n,rgb,m,foot,mid,per):np.savez_compressed(O+n+'.npz',rgb=(np.clip(rgb,0,1)*255).astype('u1'),m=m,foot=foot,mid=mid,per=per);print(n,m.shape,int(m.sum()))
K=4;src=Image.open('refs/hooks-figure.png').convert('RGB');w,h=src.size
a=np.asarray(src.resize((w*K,h*K),Image.LANCZOS)).astype(float)/255;L=nd.gaussian_filter(a@[.3,.59,.11],1.2);Y,X=np.mgrid[:h*K,:w*K]/K
warm=a[...,0]-a[...,2]
m=(L<.47)|((warm>.10)&(Y<170)&(Y>104)&(X>170)&(X<225))
m&=(Y>104)&(Y<416);m&=~((Y>372)&((X<112)|(X>240)|((X>148)&(X<208))))
c=lambda p:[(x/6+60,y/6+250) for x,y in p]
m|=poly((w,h),K,[c([(372,860),(345,900),(322,935),(326,958),(345,982),(385,994),(430,990),(470,978),(486,950),(497,935),(492,880)]),c([(925,960),(915,1010),(922,1035),(915,1062),(926,1078),(985,1078),(1060,1073),(1100,1066),(1108,1045),(1090,1024),(1055,1006),(1055,940)])])
m=nd.binary_closing(m,iterations=5);lab,n=nd.label(m);sz=nd.sum(m,lab,range(1,n+1));m=lab==(1+np.argmax(sz))
ho=nd.binary_fill_holes(m)&~m;lab,n=nd.label(ho)
for i in range(1,n+1):
    if (lab==i).sum()<500:m[lab==i]=1
m=nd.gaussian_filter(m.astype(float),1.8)>.5;rgb=bleed(a,nd.binary_erosion(m,iterations=5))
save('fig-hooks',rgb,m,425*K,197*K,320*K/1.76)
r=m.copy();r&=~((X<142)&(Y>281)&(Y<326));r&=~((X>126.5)&(X<142)&(Y>266)&(Y<345));r&=~((X>240)&(Y>287)&(Y<345));r&=~((X<264)&(X>243)&(Y>277)&(Y<345))
lab,n=nd.label(r);r=lab==(1+np.argmax(nd.sum(r,lab,range(1,n+1))))
hel=((X-198)/17.5)**2+((Y-133)/22.5)**2<1;hel|=poly((w,h),K,[[(184,142),(212,142),(214,154),(222,161),(174,161),(182,154)]]);r|=hel      # sealed helmet and collar
r|=((abs(X-198)<20)&(Y>158)&(Y<214)&(abs(X-198)<20-(np.clip(163-Y,0,9))))                       # pack on the back
r|=poly((w,h),K,[[(266,262),(270,260.5),(322,372),(324,381),(318,374)]])                                    # long blade
q=rgb.mean(-1,keepdims=True)*np.array([.92,.98,1.0]);hx=(X[hel]-198)/17.5;hy=(Y[hel]-133)/22.5;q[hel]=(.12+.26*np.clip(1-hx**2-hy**2,0,1)**.5*(.8-.35*hy)-.10*(np.abs(hx)<.05)-.12*(np.abs(hy-.78)<.05))[:,None];q=nd.gaussian_filter(q,(1,1,0))
r=nd.gaussian_filter(r.astype(float),1.8)>.5;save('fig-raider',q,r,425*K,197*K,320*K/1.84)
# the same man without the hooks, for the cliff and the great hall
g=m.copy();g&=~((X<127)&(Y>262)&(Y<345)&(X<Y*-.55+262));g&=~((X<142)&(Y>283)&(Y<345));g&=~((X>126.5)&(X<142)&(Y>264)&(Y<345));g&=~((X>240)&(Y>287)&(Y<345));g&=~((X<264)&(X>243)&(Y>277)&(Y<345))
lab,n=nd.label(g);g=lab==(1+np.argmax(nd.sum(g,lab,range(1,n+1))));g=nd.binary_opening(g,iterations=5);lab,n=nd.label(g);g=lab==(1+np.argmax(nd.sum(g,lab,range(1,n+1))));g=nd.gaussian_filter(g.astype(float),2.2)>.5;rm=bleed(a,nd.binary_erosion(g,iterations=11));bl=nd.gaussian_filter(np.clip((rm[...,2]-rm[...,0]+.02)*9,0,1),2)[...,None];rm=rm*(1-bl)+bl*(rm.mean(-1,keepdims=True)*np.array([.42,.38,.33]));save('fig-man',rm,g,425*K,197*K,320*K/1.78)
sh=Image.new('RGB',(500,620),(150,170,185));p=Image.fromarray((np.clip(rgb,0,1)*255).astype('u1'));q=Image.fromarray(g);t=(int(p.width*600/p.height),600);sh.paste(p.resize(t),(0,10),q.resize(t));sh.save(O+'man.png')
# the swordsman: same outline clean-up as place.py
s=open('blender/place.py',encoding='utf-8').read();exec(s[s.index("src=Image.open('refs/figure.png')"):s.index('subprocess.run')].replace('nd.label(hole)','nd.label(hole)'))
al=np.asarray(Image.fromarray(al.astype('f4')).resize((480*K,480*K),Image.BICUBIC));rg=np.stack([np.asarray(Image.fromarray(rgb[...,i].astype('f4')).resize((480*K,480*K),Image.LANCZOS)) for i in range(3)],-1)
save('fig-duncan',rg,al>.5,390*K,247*K,358*K/1.93)
sh=Image.new('RGB',(1500,620),(150,170,185))
for i,n in enumerate(('hooks','raider','duncan')):
    z=np.load(O+'fig-'+n+'.npz');p=Image.fromarray(z['rgb']);g=Image.fromarray(z['m']);t=(int(p.width*600/p.height),600);sh.paste(p.resize(t),(i*500,10),g.resize(t))
sh.save(O+'cutouts.png')
