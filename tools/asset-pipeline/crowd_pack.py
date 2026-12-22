from PIL import Image; import numpy as np
from scipy.ndimage import gaussian_filter
c=np.asarray(Image.open('_tmp/crowd_c.png').convert('RGBA')).astype(np.float32)/255; m=np.asarray(Image.open('_tmp/crowd_m.png').convert('RGBA')).astype(np.float32)/255
a=c[...,3:]; rgb=c[...,:3]; acc=np.stack([gaussian_filter(rgb[...,k]*a[...,0],4) for k in range(3)],-1)/np.maximum(gaussian_filter(a[...,0],4)[...,None],1e-3); out=np.where(a>.5,rgb,np.clip(acc,0,1))
Image.fromarray((out*255).astype(np.uint8)).save('assets/tex/crowd_c.webp',quality=86); mk=np.stack([a[...,0],m[...,0]*m[...,3],a[...,0]*0],-1); Image.fromarray((mk*255).astype(np.uint8)).save('assets/tex/crowd_m.webp',quality=88)
Image.fromarray(((rgb*a+.25*(1-a))*255).astype(np.uint8)[:672]).save('_tmp/crowd_v.png')
