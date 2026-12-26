# The athlete's large source maps as KTX2 (UASTC), which the headset keeps as ASTC at a quarter of the memory.
#   python -I tools/vr/athlete/ktx.py <toktx> <work-dir>          (from the repo root; needs Pillow)
# Each is flipped first: the game loads its WebP and PNG flipped, and a compressed texture cannot be flipped on load.
import pathlib, site, subprocess, sys
sys.path.append(site.getusersitepackages())     # Pillow is a per-user install on the bake machine, which -I leaves out
from PIL import Image

toktx, work = sys.argv[1], pathlib.Path(sys.argv[2]).resolve()
out = pathlib.Path('assets/vr/athlete/tex').resolve()
work.mkdir(parents=True, exist_ok=True); out.mkdir(parents=True, exist_ok=True)
MAPS = {  # name: (source, sRGB, rate-distortion: higher is smaller and softer)
    'skin_dark': ('assets/tex/skin_dark.webp', True, 1.5), 'skin_light': ('assets/tex/skin_light.webp', True, 1.5),
    'skin_tan': ('assets/tex/skin_tan.webp', True, 1.5), 'masks': ('assets/vr/athlete/masks.png', False, 1.0),
    'jersey_n': ('assets/tex/jersey_n.webp', False, 1.0), 'shorts_n': ('assets/tex/shorts_n.webp', False, 1.0),
}
for name, (src, srgb, rdo) in MAPS.items():
    png = work / f'{name}.png'
    Image.open(src).convert('RGB').transpose(Image.FLIP_TOP_BOTTOM).save(png)
    subprocess.run([toktx, '--t2', '--genmipmap', '--assign_oetf', 'srgb' if srgb else 'linear', '--encode', 'uastc',
                    '--uastc_quality', '2', '--uastc_rdo_l', str(rdo), '--zcmp', '18', str(out / f'{name}.ktx2'), str(png)], check=True)
    print(name, (out / f'{name}.ktx2').stat().st_size // 1024, 'KB')
