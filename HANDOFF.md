# Handoff notes

## Status (2026-12-18)
Full overhaul done on branch `claude/serene-thompson-nmy1ws`: old single-file canvas app replaced by index.html + css/ + js/ + assets/img/.

## Decisions
- Layout: objects sorted by size; each is either placed **beside** the previous one or **inside** a container (`in`/`at` in data.js). Positions are only ever summed between neighbours (`d[k]` offsets), so 60 powers of ten never sit in one float.
- Camera pans between neighbours as you zoom (`frameLayout`). Keep any container offset under ~1 screen at the bigger object's zoom, or the pan gets too fast.
- Disk photos are auto-calibrated (bright-pixel bounding box, handles a disk cut off at an edge). Galaxy/Saturn fill fractions are in `CAL` in app.js.
- Count row ("109 Earths fit across") shows when 1.6 ≤ ratio ≤ 160; `norow` turns it off.

## Graphics pass 2 (cinematic)
- `js/gl.js`: WebGL2. `MG.planet` renders real 3D Earth (day map, city lights, clouds, atmosphere), Moon, Mars, Jupiter and a shader Sun into the 2D scene (only the on-screen part, so huge planets stay sharp). `MG.fx` composites the 2D canvas over a shader sky, then bloom, warp blur while zooming fast, slight lens fringing, vignette, grain, grade.
- Text goes on a separate top canvas (`#ov`) so effects never blur it. `MG.draw.text` redirects there automatically.
- Light comes from the viewer's upper right (`MG.lightDir`) so big neighbours on the left never show a black night side.
- Planet maps live in `assets/tex/` (equirectangular). If WebGL2 is missing everything falls back to the flat photos.
- Headless screenshots need `--use-angle=swiftshader --enable-unsafe-swiftshader`.

## Dead ends
- Wikimedia Commons refused this environment (HTTP 429), so microscope photos (cells, bacteria, virus, sand, hair, ant, fingerprint, Everest, whale) are drawn in code. The `lens` look will use a photo automatically if `assets/img/<id>.webp` is added and `img:'<id>'` set.
- NASA images API works (images-api.nasa.gov) and is public domain.

## Ideas not done
- Real microscope photos (CDC PHIL / NIH are public domain) if a source becomes reachable.
