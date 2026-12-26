# Turns the bake into what ships in assets/vr/arena: KTX2 textures, meshopt GLBs, data files, basis transcoder.
#   python -I pack.py <dl-root> <work-dir> <bake-out-dir> <asset-dir> <three-package-dir>
import sys, subprocess, pathlib, shutil

dl, work, baked, out, three = (pathlib.Path(a).resolve() for a in sys.argv[1:6])
here = pathlib.Path(__file__).resolve().parent
out.mkdir(parents=True, exist_ok=True)

subprocess.run([sys.executable, '-I', str(here / 'tex.py'), str(dl), str(work), str(out)], check=True)
# positions 16 bit, colours 8 bit (their alpha is the material id), texture coordinates left as floats
for name in (*(f'bowl_{k}' for k in ('arena', 'hall', 'gym', 'roof', 'street', 'pier')), 'hoop', 'props'):
    subprocess.run([str(dl / 'gltfpack' / 'gltfpack.exe'), '-i', str(work / f'{name}.glb'), '-o', str(out / f'{name}.glb'),
                    '-cc', '-kn', '-km', '-kv', '-vtf', '-vp', '16', '-vc', '8'], check=True)
for f in ('people.bin', 'people.json', 'heads.bin', 'heads.json', *(f'meta_{k}.json' for k in ('arena', 'hall', 'gym', 'roof', 'street', 'pier'))):
    shutil.copy(baked / f, out / f)
(out / 'basis').mkdir(exist_ok=True)
for f in ('basis_transcoder.js', 'basis_transcoder.wasm'):
    shutil.copy(three / 'examples' / 'jsm' / 'libs' / 'basis' / f, out / 'basis' / f)

total = 0
for f in sorted(p for p in out.rglob('*') if p.is_file()):
    total += f.stat().st_size
    print(f'{f.stat().st_size:>10}  {f.relative_to(out)}')
print(f'{total:>10}  total')
