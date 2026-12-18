# Handoff notes

## Status (2026-12-18)
Full overhaul done on branch `claude/serene-thompson-nmy1ws`: old single-file canvas app replaced by index.html + css/ + js/ + assets/img/.

## Decisions
- Layout: objects sorted by size; each is either placed **beside** the previous one or **inside** a container (`in`/`at` in data.js). Positions are only ever summed between neighbours (`d[k]` offsets), so 60 powers of ten never sit in one float.
- Camera pans between neighbours as you zoom (`frameLayout`). Keep any container offset under ~1 screen at the bigger object's zoom, or the pan gets too fast.
- Disk photos are auto-calibrated (bright-pixel bounding box, handles a disk cut off at an edge). Galaxy/Saturn fill fractions are in `CAL` in app.js.
- Count row ("109 Earths fit across") shows when 1.6 ≤ ratio ≤ 160; `norow` turns it off.

## Dead ends
- Wikimedia Commons refused this environment (HTTP 429), so microscope photos (cells, bacteria, virus, sand, hair, ant, fingerprint, Everest, whale) are drawn in code. The `lens` look will use a photo automatically if `assets/img/<id>.webp` is added and `img:'<id>'` set.
- NASA images API works (images-api.nasa.gov) and is public domain.

## Ideas not done
- Real microscope photos (CDC PHIL / NIH are public domain) if a source becomes reachable.
