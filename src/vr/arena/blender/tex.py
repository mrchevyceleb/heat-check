# Scanned CC0 textures -> the arena's KTX2 files.  python -I tex.py <dl-root> <work-dir> <out-dir>
import site, sys, subprocess, pathlib
sys.path.append(site.getusersitepackages())     # Pillow is a per-user install on the bake machine, which -I leaves out
import numpy as np
from PIL import Image

dl, work, out = (pathlib.Path(a).resolve() for a in sys.argv[1:4])
work.mkdir(parents=True, exist_ok=True); out.mkdir(parents=True, exist_ok=True)
toktx = dl / 'ktx' / 'bin' / 'toktx.exe'

def scan(name, kind, size):
    f = next((dl / name).glob(f'{name}_*_{kind}.jpg'))
    return Image.open(f).convert('RGB').resize(size, Image.LANCZOS)

def ktx(dest, srgb, files, *enc):
    layers = ['--layers', str(len(files))] if len(files) > 1 else []
    subprocess.run([str(toktx), '--t2', '--genmipmap', '--assign_oetf', 'srgb' if srgb else 'linear', *enc, *layers,
                    str(out / dest), *map(str, files)], check=True)

UASTC = ('--encode', 'uastc', '--uastc_quality', '2', '--uastc_rdo_l', '1.0', '--zcmp', '18')
ETC1S = ('--encode', 'etc1s', '--clevel', '4', '--qlevel', '200')

# court maple: colour, with the scan's roughness riding in alpha
wood = scan('Wood095', 'Color', (2048, 1024)).convert('RGBA')
wood.putalpha(scan('Wood095', 'Roughness', (2048, 1024)).convert('L'))
wood.save(work / 'maple.png')
ktx('maple.ktx2', True, [work / 'maple.png'], '--encode', 'uastc', '--uastc_quality', '2', '--uastc_rdo_l', '2.5', '--zcmp', '18')

# the open courts: painted asphalt (the scan's grain as a value around one half, roughness in alpha)
a = (np.asarray(scan('Asphalt031', 'Color', (1024, 1024)), np.float32) / 255) ** 2.2
v = a @ np.float32([.2126, .7152, .0722])
v = np.clip(v * (.5 / float(v.mean())), 0, 1) ** (1 / 2.2)
grain = Image.fromarray((v * 255 + .5).astype(np.uint8)).convert('RGBA')
grain.putalpha(scan('Asphalt031', 'Roughness', (1024, 1024)).convert('L'))
grain.save(work / 'asphalt.png')
ktx('asphalt.ktx2', True, [work / 'asphalt.png'], '--encode', 'uastc', '--uastc_quality', '2', '--uastc_rdo_l', '2.5', '--zcmp', '18')
# a panorama whose two ends were exposed apart stands as a line in the sky: share each row's step over a wide band
# either side of the join, after smoothing it up and down so nothing is streaked
def close(a, n=12, band=384):
    d = (a[:, :n].mean(axis=1) - a[:, -n:].mean(axis=1)).clip(-6, 6)          # (rows, rgb); more than 6 is scenery
    k = np.exp(-.5 * (np.arange(-24, 25) / 8) ** 2)
    d = np.stack([np.convolve(np.pad(c, 24, 'edge'), k / k.sum(), 'valid') for c in d.T], 1)[:, None]
    x = 1 - np.arange(band) / band
    ramp = (x * x * (3 - 2 * x))[None, :, None]
    a[:, :band] -= ramp * d / 2
    a[:, -band:] += ramp[:, ::-1] * d / 2
    return a

# their skies: the upper two thirds of the panorama, all a player can see past the ground that is modelled
for name, photo in (('sky', 'sky/rooftop_night.jpg'), ('sky_street', 'sky_street/suburban_parking_area.jpg'), ('sky_pier', 'sky_pier/spiaggia_di_mondello.jpg')):
    full = np.asarray(Image.open(dl / photo).convert('RGB'))
    pad, (h, w) = 16, full.shape[:2]
    # resized with its own far side round the join, or the filter would see a wall there
    round_ = Image.fromarray(np.pad(full, ((0, 0), (pad, pad), (0, 0)), mode='wrap'))
    small = np.asarray(round_.resize((4096, 2048), Image.LANCZOS, box=(pad, 0, pad + w, h)), np.float32)[:1364].copy()
    Image.fromarray((close(small).clip(0, 255) + .5).astype(np.uint8)).save(work / f'{name}.png')
    ktx(f'{name}.ktx2', True, [work / f'{name}.png'], '--encode', 'etc1s', '--clevel', '4', '--qlevel', '255')

# bowl and prop surfaces, one array layer each (order is the material id in arena.py).
# Albedo is divided by its own mean so the mesh's vertex colour sets the hue.
MATS = ['Concrete034', 'Carpet016', 'Fabric062', 'Leather035D', 'Rubber004', 'PaintedMetal006', 'Wood058', 'Bricks060']
alb, nrm = [], []
for i, m in enumerate(MATS):
    # normalised in linear light, so the shader's "times two" leaves the mesh colour as authored
    a = (np.asarray(scan(m, 'Color', (512, 512)), np.float32) / 255) ** 2.2
    v = a @ np.float32([.2126, .7152, .0722])        # value only: a scan's own hue would repaint the mesh colour
    if m == 'PaintedMetal006':
        v = v * .3 + v.mean() * .7                    # that scan is mostly rust; arena steel is kept up
    a = np.clip(np.repeat(v[..., None], 3, axis=2) * (.5 / max(float(v.mean()), .004)), 0, 1) ** (1 / 2.2)
    Image.fromarray((a * 255 + .5).astype(np.uint8)).save(work / f'a{i}.png'); alb.append(work / f'a{i}.png')
    scan(m, 'NormalGL', (512, 512)).save(work / f'n{i}.png'); nrm.append(work / f'n{i}.png')
ktx('mats.ktx2', True, alb, *ETC1S)
ktx('matn.ktx2', False, nrm, *UASTC)

# the spectators' skins (people.py), and their clothes and shoes (garments.py)
ktx('skins.ktx2', True, [work / 'skins.png'], '--encode', 'etc1s', '--clevel', '4', '--qlevel', '220')
ktx('garments.ktx2', True, [work / 'garments.png'], '--encode', 'etc1s', '--clevel', '4', '--qlevel', '220')
ktx('heads.ktx2', True, [work / 'heads.png'], '--encode', 'etc1s', '--clevel', '4', '--qlevel', '255')      # faces (heads.py)

# lightmaps baked by arena.py (R court light, G house light)
for f in sorted(work.glob('lm_*.png')):
    ktx(f.stem + '.ktx2', False, [f], '--encode', 'uastc', '--uastc_quality', '2', '--uastc_rdo_l', '1.5', '--zcmp', '18')
for f in sorted(out.glob('*.ktx2')):
    print(f.name, f.stat().st_size)
