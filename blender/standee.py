# A supplied figure (see cutouts.py) as a standing shape: one small square per picture dot, coloured from the picture.
# Built in the x/z plane, feet at the origin, seen from -y. Real geometry, so shadows, reflections, haze and depth all work.
import bpy,os,numpy as np
def standee(name,mat,step=3,sx=1.,flip=False,sink=0.):
    z=np.load(os.path.join(HERE,'out','fig-'+name+'.npz'));m=z['m'][::step,::step];rgb=z['rgb'][::step,::step].astype('f4')/255;per=float(z['per'])/step;foot=float(z['foot'])/step;mid=float(z['mid'])/step
    h,w=m.shape;f=np.argwhere(m[:-1,:-1]&m[1:,:-1]&m[:-1,1:]&m[1:,1:]);idx=np.arange(h*w).reshape(h,w)
    F=np.stack([idx[f[:,0]+1,f[:,1]],idx[f[:,0]+1,f[:,1]+1],idx[f[:,0],f[:,1]+1],idx[f[:,0],f[:,1]]],1);u,inv=np.unique(F,return_inverse=True);F=inv.reshape(F.shape)
    r,c=np.divmod(u,w);x=(c-mid)/per*sx*(-1 if flip else 1);V=np.stack([x,np.zeros(len(u)),(foot-r)/per-sink],1).astype('f4')
    me=bpy.data.meshes.new(name);me.vertices.add(len(V));me.vertices.foreach_set('co',V.ravel());me.loops.add(F.size);me.loops.foreach_set('vertex_index',F.ravel().astype('i'));me.polygons.add(len(F));me.polygons.foreach_set('loop_start',(np.arange(len(F))*4).astype('i'));me.update(calc_edges=True)
    at=me.attributes.new('Pic','FLOAT_COLOR','POINT');at.data.foreach_set('color',np.c_[rgb[r,c]**2.2,np.ones(len(u))].astype('f4').ravel());me.materials.append(mat)
    o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);return o
def picmat(k,gain=(1,1,1),ro=.7):   # k: an empty material with n() and l()
    b=k.n('ShaderNodeBsdfPrincipled');a=k.n('ShaderNodeAttribute');a.attribute_name='Pic';v=k.n('ShaderNodeVectorMath');v.operation='MULTIPLY';v.inputs[1].default_value=gain;k.l(a.outputs['Color'],v.inputs[0]);k.l(v.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=ro;b.inputs['Specular IOR Level'].default_value=.25;k.l(b.outputs[0],k.out.inputs[0]);return k.m
