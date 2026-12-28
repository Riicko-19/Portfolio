import bpy,time
print("VER",bpy.app.version_string)
print("ENGINES",[e.identifier for e in bpy.types.RenderSettings.bl_rna.properties['engine'].enum_items])
bpy.context.scene.render.engine='CYCLES'
cp=bpy.context.preferences.addons['cycles'].preferences
for t in ('ONEAPI','CUDA','OPTIX','HIP'):
    try:
        cp.compute_device_type=t; cp.get_devices_for_type(t); print("DEV",t,[(d.name,d.type) for d in cp.devices if d.type==t])
    except Exception as e: print("DEV",t,"no",str(e)[:80])
print("DENOISERS",[e.identifier for e in bpy.types.CyclesRenderSettings.bl_rna.properties['denoiser'].enum_items] if hasattr(bpy.types,'CyclesRenderSettings') else '?')
s=bpy.data.scenes[0]; print("VT",[x.name for x in bpy.types.ColorManagedViewSettings.bl_rna.properties['view_transform'].enum_items] )
print("MODS",[m for m in ('SKIN','CLOTH','REMESH','SUBSURF','DISPLACE','BEVEL') if m in [e.identifier for e in bpy.types.Modifier.bl_rna.properties['type'].enum_items]])
