# Frames to the clip the page plays. 1) python -I blender/shar_pack.py look  gives them the lens and softness of a security camera.
# 2) blender -b --factory-startup -P blender/shar_pack.py -- encode  writes site/video/<name>.mp4 with Blender's own encoder.
import sys,os,glob
OUT={'theft':'platform','robbery':'street','fight':'court'};SRC,MID='blender/out/shf','blender/out/shp';W,H,FPS=960,540,15
if 'look' in sys.argv:
    import numpy as np
    from PIL import Image,ImageFilter
    from concurrent.futures import ThreadPoolExecutor
    os.makedirs(MID,exist_ok=True);os.makedirs('site/video',exist_ok=True)
    y,x=np.mgrid[0:H,0:W].astype(np.float32);u,v=(x+.5)/W*2-1,((y+.5)/H*2-1)*H/W;r2=u*u+v*v;k=(1+.075*r2)/(1+.075*(1+(H/W)**2)) # edges bend outwards a little, corners stay filled
    sx,sy=(u*k+1)/2*W-.5,(v*k*W/H+1)/2*H-.5;x0,y0=np.clip(np.floor(sx).astype(int),0,W-2),np.clip(np.floor(sy).astype(int),0,H-2);fx,fy=np.clip(sx-x0,0,1)[...,None],np.clip(sy-y0,0,1)[...,None];vg=(1-.34*np.clip(r2/1.3,0,1)**1.4)[...,None]
    def one(p):
        n=os.path.basename(p);a=np.asarray(Image.open(p).convert('RGB').resize((W,H)),np.float32)
        b=(a[y0,x0]*(1-fx)+a[y0,x0+1]*fx)*(1-fy)+(a[y0+1,x0]*(1-fx)+a[y0+1,x0+1]*fx)*fy
        i=Image.fromarray(np.uint8(np.clip(b*vg,0,255)));s=np.asarray(i.filter(ImageFilter.GaussianBlur(1.0)),np.float32);glow=np.asarray(i.resize((W//8,H//8)).filter(ImageFilter.GaussianBlur(3)).resize((W,H),Image.BICUBIC),np.float32)
        c=np.asarray(i,np.float32)*.45+s*.55;c=c+np.clip(glow-120,0,255)*.10;g=c.mean(2,keepdims=True);c=g+(c-g)*.86;c=c*.955+7
        Image.fromarray(np.uint8(np.clip(c,0,255))).save(f'{MID}/{n}',compress_level=1)
    want=[w for w in OUT if w in sys.argv] or list(OUT)
    with ThreadPoolExecutor(6) as ex:
        for w in want:
            F=sorted(glob.glob(f'{SRC}/{w}-*.png'));list(ex.map(one,F));Image.open(f'{MID}/{os.path.basename(F[0])}').save(f'site/video/{OUT[w]}.jpg',quality=80,optimize=True);print(w,len(F))
elif 'encode' in sys.argv:
    import bpy
    for w,n in OUT.items():
        F=sorted(glob.glob(f'{MID}/{w}-*.png'))
        if not F or not(w in sys.argv or not any(q in sys.argv for q in OUT)):continue
        S=bpy.data.scenes.new(n);S.render.resolution_x,S.render.resolution_y,S.render.fps=W,H,FPS;S.view_settings.view_transform='Standard';ed=S.sequence_editor_create()
        st=ed.strips.new_image(name=n,filepath=os.path.abspath(F[0]),channel=1,frame_start=1)
        for f in F[1:]:st.elements.append(os.path.basename(f))
        st.frame_final_duration=len(F);S.frame_start,S.frame_end=1,len(F);R=S.render
        try:R.image_settings.media_type='VIDEO'
        except Exception as e:print('NOTE',e)
        R.image_settings.file_format='FFMPEG';q=R.ffmpeg;q.format='MPEG4';q.codec='H264';q.constant_rate_factor='MEDIUM';q.ffmpeg_preset='BEST';q.gopsize=30;q.audio_codec='NONE'
        R.use_sequencer=True;R.filepath=os.path.abspath(f'site/video/{n}.mp4');R.use_file_extension=False;bpy.ops.render.render(animation=True,scene=S.name);print('DONE',n,len(F),os.path.getsize(R.filepath))
