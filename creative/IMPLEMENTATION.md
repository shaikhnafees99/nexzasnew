# Nexzas visual implementation

## 1. Source and art direction
Use the official double-chevron outline in `assets/images/icon-512.png` for the animated mark. The mark was measured from the raster and rebuilt as a pair of beveled solids. Its proportions are approximate. The wordmark in the header uses a smaller WebP copy of the original artwork.

The five standalone product illustrations in `originals/` were produced with the built-in image generator using [these prompts](prompts.md). Their native sizes vary. The website uses compressed WebP copies, fit inside 9:16 frames with no subject cropping. These images are distinct from the modeled animation scenes.

## 2. Motion production
Use a six-second periodic orbit and camera push with a separate floating cycle, rotating rings, a reflective floor and simulated studio lights in cyan and amber. The Metal shader builds three-dimensional objects using signed distance fields. A second ray samples the geometry reflected in the floor. The final 360-frame interval excludes the duplicate endpoint.

| Scene | Full-resolution render | Playback |
| --- | --- | --- |
| Brand emblem | [7680 square](emblem-8k.png) | [960 square](../assets/motion/emblem.mp4) |
| Software | [4320 × 7680](software-8k.png) | [720 × 1280](../assets/motion/software.mp4) |
| Industrial IoT | [4320 × 7680](industrial-8k.png) | [720 × 1280](../assets/motion/industrial.mp4) |
| Design and marketing | [4320 × 7680](design-8k.png) | [720 × 1280](../assets/motion/design.mp4) |
| AI automation | [4320 × 7680](automation-8k.png) | [720 × 1280](../assets/motion/automation.mp4) |
| Student mentoring | [4320 × 7680](students-8k.png) | [720 × 1280](../assets/motion/students.mp4) |

Run `bash creative/render/export.sh 0 1 2 3 4 5` from the project root on macOS with Swift, Metal and FFmpeg with libx264 and WebP. Supply a single scene number to regenerate one set. The exporter writes the PNG master, WebP poster and H.264 MP4. Run `bash creative/render/web.sh` to encode the 640 px emblem, 540 px service videos and 360 px card videos with fast start at 60 fps. The build excludes the larger master clips. Rebuild with `python3 scripts/build.py` afterwards.

## 3. Website placement
The homepage shows the emblem next to the main message and places the sample dashboard with the example projects. Each service card plays its silent loop inline and links to the service through its heading. The six service pages use the same module library. Manufacturing apps and industrial integration share the industrial artwork. Videos use native muted inline autoplay and loop continuously without playback controls. Posters appear until playback starts. Card downloads begin near the viewport. Offscreen videos resume automatically when visible. Only web assets are included in the Pages artifact.

## 4. Verification
Run `python3 scripts/test_site.py` after building. Tests include inline autoplay, all five module loops, absence of playback controls and responsive widths. The test server intercepts external services. Production hosting, bandwidth and device decoding performance require live verification.
