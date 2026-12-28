# Put the supplied figure picture (refs/figure.png, cut out as out/cut.png) into the empty corridor render.
import numpy as np,subprocess,sys
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
O='blender/out/';W='site/img/'
src=Image.open('refs/figure.png').convert('RGB');al=np.asarray(Image.open(O+'cut.png'))[...,3].astype(float)/255
big=Image.new('L',(480*4,480*4));d=ImageDraw.Draw(big)
for poly in([(137,349),(130,360),(127,367),(120,370),(114,373),(110,376),(114,380),(120,382),(128,381.5),(140,380),(149,375),(152,365),(155,357),(161,350)],
            [(303,338),(302,350),(298,362),(294,379),(300,384),(312,387),(322,388),(330,392),(342,395.5),(350,396.5),(355,392),(356,387),(348,380),(338,375),(332,368),(327.5,360),(328,345),(328,338)]):d.polygon([(x*4,y*4) for x,y in poly],fill=255)
boots=np.asarray(big.resize((480,480),Image.BOX)).astype(float)/255
al[352:]=0;al=np.maximum(al,boots)
hole=nd.binary_fill_holes(al>.5)&~(al>.5);lab,n=nd.label(hole)
for i in range(1,n+1):
    if (lab==i).sum()<30:al[lab==i]=1                       # pinholes only, not real gaps
al=np.clip((nd.gaussian_filter(al,.55)-.28)/.6,0,1)
rgb=np.asarray(src).astype(float)/255
# pull edge colours in from inside so no grey backdrop is left on the outline
core=al>.93;idx=nd.distance_transform_edt(~core,return_distances=False,return_indices=True);rgb=np.where(core[...,None],rgb,rgb[idx[0],idx[1]])
bootsat=boots[...,None];g=rgb.mean(-1,keepdims=True);rgb=rgb*(1-bootsat*.8)+g*bootsat*.8
subprocess.run([sys.executable,'blender/grade.py',O+'empty.png',O+'empty_g.png','web'],check=True)
room=np.asarray(Image.open(O+'empty_g.png').convert('RGB')).astype(float)/255;H,WW=room.shape[:2]
px=lambda vx,vy:((vx/1.08/2.4*.5+.5)*WW,(.5-vy/1.08*.5)*H)
s=(.86/1.08*.5*H)/358;x0,y0=px(0,-.615);nw=round(480*s)
up=lambda a,m:np.stack([np.asarray(Image.fromarray(a[...,c].astype('f4')).resize((nw,nw),m)) for c in range(a.shape[-1])],-1)
f=np.clip(up(rgb,Image.LANCZOS),0,1);A=np.clip(up(al[...,None],Image.BICUBIC)[...,0],0,1)
f=np.clip(f+.5*(f-nd.gaussian_filter(f,(1.6,1.6,0))),0,1)
# light: dark and cool from the front, doorway light wrapping the outline
L=(f@[.3,.59,.11])[...,None];f=(f*.62+L*.38);f=f**1.18*np.array([.66,.74,.80])
yy=np.linspace(0,1,nw)[:,None,None];f*=1.08-.38*yy
inner=1-nd.gaussian_filter(A,5*s);rim=np.clip(inner*2.2-.25,0,1)[...,None]*A[...,None];f=1-(1-f)*(1-rim*np.array([.34,.42,.46]))
def lay(base,img,a,ox,oy):
    ox,oy=int(round(ox)),int(round(oy));h,w=a.shape;x1,y1=max(ox,0),max(oy,0);x2,y2=min(ox+w,WW),min(oy+h,H);q=a[y1-oy:y2-oy,x1-ox:x2-ox,None];base[y1:y2,x1:x2]=base[y1:y2,x1:x2]*(1-q)+img[y1-oy:y2-oy,x1-ox:x2-ox]*q
ox,oy=x0-247*s,y0-397*s;out=room.copy()
# reflection on the polished floor, then soft contact shadows
R=A[::-1].copy();foot=int((480-397)*s);R[:foot]=0;R=nd.gaussian_filter(R,(9*s,3*s))*np.clip(1-(np.arange(nw)-foot)/(150*s),0,1)[:,None]*.62
lay(out,nd.gaussian_filter(f[::-1],(9*s,3*s,0))*.35,R,ox,y0-foot-15*s)
sh=np.zeros((nw,nw));Y,X=np.mgrid[0:nw,0:nw]/s
for cx,cy,rx,ry in((134,381,27,4.5),(326,391,36,5.5)):sh=np.maximum(sh,.8*np.exp(-(((X-cx)/rx)**2+((Y-cy)/ry)**2)*1.4))
lay(out,np.zeros((nw,nw,3))+np.array([.02,.03,.035]),sh,ox,oy)
lay(out,f,A,ox,oy)
Image.fromarray((np.clip(out,0,1)*255).astype('u1')).save(W+'door.webp',quality=88)
# depth: the empty room, with him standing four units from the camera
subprocess.run([sys.executable,'-c',"s=open('blender/depthfix.py').read().replace('out/depth.png','out/empty-depth.png');exec(s)"],check=True)
D=np.asarray(Image.open(W+'door-depth.webp').convert('L')).astype(float);dh,dw=D.shape
M=np.zeros((H,WW,3));lay(M,np.ones((nw,nw,3)),A,ox,oy);M=np.asarray(Image.fromarray((M[...,0]*255).astype('u1')).resize((dw,dh),Image.BOX).filter(ImageFilter.MaxFilter(3)))
D[M>90]=76;Image.fromarray(D.astype('u1')).save(W+'door-depth.webp',lossless=True)
c=out[int(H*.2):int(H*.9),int(WW*.36):int(WW*.64)];Image.fromarray((np.clip(c,0,1)*255).astype('u1')).save('blender/figure-preview.png');print(c.shape)
