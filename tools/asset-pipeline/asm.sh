#!/bin/sh
export BLENDER_USER_RESOURCES="$(pwd -W)/_dl/bl_user"
"/c/Program Files/Blender Foundation/Blender 5.2/blender.exe" --background --python tools/bl_assemble.py 2>&1 | grep -E "Error|error|line [0-9]|verts|bytes|faces"
python -c "
from PIL import Image
for k in('jersey_n','shorts_n'): Image.open(f'_tmp/g/{k}.png').convert('RGB').save(f'assets/tex/{k}.webp',quality=92)"
