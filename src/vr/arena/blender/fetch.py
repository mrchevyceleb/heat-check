# CC0 source downloads and build tools, each into its own new directory.  python -I fetch.py <dl-root> [name...]
# Archives are untrusted data: nothing here is executed from inside a download directory.
import os, shutil, subprocess, sys, urllib.request

UA = {'User-Agent': 'asset-fetch'}
SEVENZIP = shutil.which('7z') or os.environ.get('SEVENZIP') or r'C:\Program Files\7-Zip\7z.exe'
AMB = 'https://ambientcg.com/get?file={}_{}-JPG.zip'
SOURCES = {
    'gltfpack': 'https://github.com/zeux/meshoptimizer/releases/download/v1.3/gltfpack-windows.zip',
    'ktx': 'https://github.com/KhronosGroup/KTX-Software/releases/download/v4.4.2/KTX-Software-4.4.2-Windows-x64.exe',
    'mhassets': 'https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip',
    'mpfb': 'https://api.github.com/repos/makehumancommunity/mpfb2/zipball/v2.0.18',
    'Wood095': AMB.format('Wood095', '2K'),
    'Asphalt031': AMB.format('Asphalt031', '1K'),
    # Poly Haven, CC0: each open court's sky as a photo (shown) and as light (baked)
    **{k: f'https://dl.polyhaven.org/file/ph-assets/HDRIs/{d}' for name, sky, hdr in (
        ('rooftop_night', 'sky', 'skyhdr'), ('suburban_parking_area', 'sky_street', 'hdr_street'), ('spiaggia_di_mondello', 'sky_pier', 'hdr_pier'))
       for k, d in ((sky, f'extra/Tonemapped%20JPG/{name}.jpg'), (hdr, f'hdr/1k/{name}_1k.hdr'))},
    **{n: AMB.format(n, '1K') for n in ('Concrete034', 'Carpet016', 'Fabric062', 'Leather035D', 'Rubber004', 'Bricks060', 'PaintedMetal006', 'Wood058')},
}

root = os.path.abspath(sys.argv[1])
for name in sys.argv[2:] or SOURCES:
    out = os.path.join(root, name)
    if os.path.exists(os.path.join(out, '.done')):
        continue
    shutil.rmtree(out, ignore_errors=True)
    os.makedirs(out)
    arc = os.path.join(root, f'{name}.download')
    with urllib.request.urlopen(urllib.request.Request(SOURCES[name], headers=UA), timeout=900) as r, open(arc, 'wb') as f:
        shutil.copyfileobj(r, f, 1 << 20)
    size = os.path.getsize(arc)
    leaf = SOURCES[name].rsplit('/', 1)[1]
    if leaf.endswith(('.jpg', '.hdr')):                     # a picture as it is
        shutil.move(arc, os.path.join(out, leaf))
    else:
        subprocess.run([SEVENZIP, 'x', '-y', f'-o{out}', arc], check=True, stdout=subprocess.DEVNULL)
        os.remove(arc)
    open(os.path.join(out, '.done'), 'w').close()
    print(name, f'{size / 1e6:.1f} MB')
