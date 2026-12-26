# Sources and licences for VR assets

One line per file or set: path | what | origin | licence. Only CC0, own work or generated.

assets/vr/athlete/athlete.bin+json | player skin, hands, lower LODs, lashes, teeth, face morphs and visemes | built by tools/vr/athlete/build.py from the MakeHuman base mesh, targets and rig weights (github.com/makehumancommunity/mpfb2, src/mpfb/data) and our own assets/models/athlete.* | CC0
assets/vr/athlete/masks.png | lips, nails, eyelid masks | MPFB mpfb_lips / mpfb_fingernails / mpfb_eyelids textures packed into one image | CC0
assets/vr/athlete/tex/*.ktx2 | skin tones, cloth normals and masks, block-compressed and flipped by tools/vr/athlete/ktx.py | the flat game's own assets/tex/{skin_*,jersey_n,shorts_n}.webp and masks.png above | own / CC0
assets/vr/athlete/faces/f01..f14.webp + faces.json | face maps (skin as a ratio to its own mean) projected by tools/vr/athlete/face.py from fourteen fictional AI-generated portraits (no real likenesses) | generated


## motion capture (added to the flat game's own assets/models/moves.bin, which already holds CMU takes)
assets/models/moves.bin+json, clips tagged `stand` (113_21, 111_28, 137_28a/b, 137_41a/b/c, 139_03s) | people standing, shifting weight and looking about | CMU Graphics Lab Motion Capture Database subjects 111, 113, 137, 139 (mocap.cs.cmu.edu, created with funding from NSF EIA-0196217), BVH conversion from github.com/una-dinosauria/cmu-mocap, retargeted by tools/asset-pipeline/retarget.py | CMU licence (free to use in products; the data itself is not to be resold). Not CC0.

## audio (generated via ElevenLabs; cut, levelled and encoded to Opus by src/vr/audio/make.mjs)

Speech is `eleven_v4` with stock (premade) catalogue voices, no cloning and no named person's likeness. Every speech sprite was checked word for word with `scribe_v2`. Effects are `sound_effect` (`eleven_text_to_sound_v3`). All names spoken are fictional or generic.

assets/vr/audio/p1.ogg | 14 team-mate calls (ball, screen left, help, shot, and one, ...) | ElevenLabs eleven_v4, voice "Liam" TX3LPaxmHKxFdv7VOQHJ | generated
assets/vr/audio/p2.ogg | the same 14 calls | ElevenLabs eleven_v4, voice "Will" bIHbv24MWmeRgasZH58o | generated
assets/vr/audio/p3.ogg | the same 14 calls | ElevenLabs eleven_v4, voice "Chris" iP95p4xoKVk53GoZ742B | generated
assets/vr/audio/p4.ogg | the same 14 calls | ElevenLabs eleven_v4, voice "Harry" SOYHLrjzK2X1ezoPC6cr | generated
assets/vr/audio/coach.ogg | 14 bench coach lines | ElevenLabs eleven_v4, voice "Callum" N2lVS1w4EtoT3dr4eOWO | generated
assets/vr/audio/ref.ogg | 16 referee calls | ElevenLabs eleven_v4, voice "Eric" cjVigY5qzO86Huf0OWal | generated
assets/vr/audio/ann.ogg | 64 arena announcer pieces: numbers, positions, team ids, calls (takes ann_a, ann_b, ann_c, ann_t) | ElevenLabs eleven_v4, voice "Brian" nPczCjzI2devNBz1zQrb | generated
assets/vr/audio/court.ogg | shoe squeaks and skids, steps, catches, body bumps, breaths, swish, whistle | ElevenLabs sound_effect (takes squeak_short, squeak_long, steps, catches, bodies, breaths, swish, whistles) | generated
assets/vr/audio/stands.ogg | bench "wow" and "yeah", a heckle | ElevenLabs sound_effect (takes bench_wow, bench_yeah, heckle) | generated
assets/vr/audio/gym_tone.ogg | quiet gym room tone loop | ElevenLabs sound_effect | generated
src/vr/audio/synth.js | ball thud, ping, slap, rim tick/clang/roll, glass, net rustle, swoosh, hall impulse responses (made in code at load, no files) | own work | own work

The flat game's mp3s under `assets/audio/` are also played from where they are, unchanged.

## ui (existing flat-game files, embedded into the in-world SDF atlas at load; no new asset files)

assets/fonts/Anton-400.woff2 | headlines and big numbers | Anton, Google Fonts | SIL OFL 1.1 (embedding allowed)
assets/fonts/SairaExtraCondensed-700.woff2, -800.woff2 | headings and scores | Saira Extra Condensed, Google Fonts | SIL OFL 1.1
assets/fonts/BarlowCondensed-600.woff2 | body text | Barlow Condensed, Google Fonts | SIL OFL 1.1
src/vr/ui/atlas.js | menu icons and player silhouettes, drawn in code at load | own work | own work

## arena (built by src/vr/arena/blender/*: fetch.py downloads, garments.py, people.py, arena.py Cycles bake, tex.py, pack.py)

assets/vr/arena/maple.ktx2 | floor boards colour + roughness | ambientCG Wood095 (2K), per-board variation and wear added by our shader | CC0
assets/vr/arena/mats.ktx2, matn.ktx2 | concrete, carpet, fabric, leather, rubber, painted metal, wood, brick (colour/roughness, normals) | ambientCG Concrete034, Carpet016, Fabric062, Leather035D, Rubber004, PaintedMetal006, Wood058, Bricks060 (1K) | CC0
assets/vr/arena/people.bin+json, skins.ktx2 | spectators: whole bodies wearing closed garment and shoe meshes, and their skins | MakeHuman/MPFB2 base mesh (github.com/makehumancommunity/mpfb2 v2.0.18) and the makehuman_system_assets_cc0 pack (clothes, shoes, skins), fitted and decimated by people.py | CC0
assets/vr/arena/garments.ktx2 | the spectators' clothes and shoes as one atlas; maker's marks and logos painted out, creases added | the same pack's garment and shoe textures, repacked by garments.py | CC0
assets/vr/arena/heads.bin+json, heads.ktx2 | 32 spectator heads and faces (MakeHuman head grid shaped and textured per person from fictional AI-generated portraits, no real likenesses) | heads.py with tools/vr/athlete/face.py | generated
(build only, not shipped) | landmark and hair/skin segmentation models used by heads.py | Google MediaPipe face_landmarker.task, selfie_multiclass_256x256.tflite | Apache-2.0
assets/vr/arena/asphalt.ktx2 | the outdoor courts' asphalt grain and roughness | ambientCG Asphalt031 (1K) | CC0
assets/vr/arena/sky.ktx2, lm_roof*.ktx2 (its light) | night city sky round the rooftop court and the fill light baked from it | Poly Haven rooftop_night HDRI and tonemapped JPG | CC0
assets/vr/arena/sky_street.ktx2, lm_street*.ktx2 (its light) | late-afternoon suburban street round the blacktop court, and the fill light baked from it | Poly Haven suburban_parking_area HDRI and tonemapped JPG | CC0
assets/vr/arena/sky_pier.ktx2, lm_pier*.ktx2 (its light) | bright seaside round the boardwalk court, and the fill light baked from it | Poly Haven spiaggia_di_mondello HDRI and tonemapped JPG | CC0
assets/vr/arena/bowl_*.glb, hoop.glb, props.glb, meta_*.json, lm_*.ktx2 | arena, hall, gym, hoop, chairs, table, cameras, baked lightmaps | modelled and baked in Blender from our own scripts (arena.py) | own work
assets/vr/arena/basis/basis_transcoder.js+wasm | KTX2 transcoder | three.js r188 examples/jsm/libs/basis (Binomial Basis Universal) | Apache-2.0
src/vr/arena/ball.js, props.js, screens.js | ball seams, pebbles, stamp and finals trophy, ads and boards, all drawn or modelled in code | own work | own work
src/vr/creator/room.js, src/vr/body/{bake,materials,hair,player}.js (drawn at runtime) | locker-room, skin, ink, hair, cloth and terry textures | procedural code, no image sources | own work
