import bpy, numpy as np, math, os, sys
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def yup(v): # game (Y up, +Z fwd) -> blender (Z up, -Y fwd)
    v=np.asarray(v,float); return np.stack([v[...,0],-v[...,2],v[...,1]],-1)
def zup(v): v=np.asarray(v,float); return np.stack([v[...,0],v[...,2],-v[...,1]],-1)
def mesh(name,v,f,uv=None,uvi=None,smooth=True):
    m=bpy.data.meshes.new(name); m.from_pydata(yup(v).tolist(),[],[list(map(int,x)) for x in f]); 
    if uv is not None:
        l=m.uv_layers.new(name='UVMap'); idx=np.concatenate([np.asarray(x) for x in uvi]); l.data.foreach_set('uv',np.asarray(uv)[idx].astype(np.float32).ravel())
    if smooth: m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
    m.update(); o=bpy.data.objects.new(name,m); bpy.context.scene.collection.objects.link(o); return o
def mat(name,color=(.8,.8,.8),rough=.5,metal=0,img=None,emit=None,strength=1):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes.get('Principled BSDF'); b.inputs['Base Color'].default_value=(*color,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if img: 
        t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(os.path.abspath(img)); m.node_tree.links.new(t.outputs['Color'],b.inputs['Base Color'])
    if emit: b.inputs['Emission Color'].default_value=(*emit,1); b.inputs['Emission Strength'].default_value=strength
    return m
def area(loc,target,size,power,color=(1,1,1)):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=power; l.color=color; o=bpy.data.objects.new('a',l); o.location=yup(loc); look(o,target); bpy.context.scene.collection.objects.link(o); return o
def look(o,target):
    from mathutils import Vector
    d=Vector(yup(target))-o.location; o.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
def cam(loc,target,fov=35,ortho=None):
    c=bpy.data.cameras.new('c'); c.angle=math.radians(fov); o=bpy.data.objects.new('c',c); o.location=yup(loc); bpy.context.scene.collection.objects.link(o); look(o,target); bpy.context.scene.camera=o
    if ortho: c.type='ORTHO'; c.ortho_scale=ortho
    return o
def setup(w,h,samples=32,bg=(.05,.055,.07),strength=1,transparent=False,engine='CYCLES'):
    s=bpy.context.scene; s.render.engine=engine; s.render.resolution_x=w; s.render.resolution_y=h; s.render.film_transparent=transparent
    if engine=='CYCLES':
        p=bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type='OPTIX'; p.refresh_devices()
        for d in p.devices: d.use=d.type=='OPTIX'
        s.cycles.device='GPU'; s.cycles.samples=samples; s.cycles.use_denoising=True
    w_=bpy.data.worlds.new('w'); s.world=w_; w_.use_nodes=True; w_.node_tree.nodes['Background'].inputs[0].default_value=(*bg,1); w_.node_tree.nodes['Background'].inputs[1].default_value=strength
    s.view_settings.view_transform='AgX' if transparent is False else 'Standard'
def render(path): bpy.context.scene.render.filepath=os.path.abspath(path); bpy.ops.render.render(write_still=True)
