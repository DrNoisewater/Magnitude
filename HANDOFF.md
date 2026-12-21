# Handoff notes

## Status (2026-12-21)
Clean-up and polish pass on `claude/admiring-ritchie-qirvo9` (details in HISTORY.md, "Polish pass 2026-12-21").
Start-up went from ~1.3 s to ~0.15 s before the page is ready, and the first download from 4.6 MB to 1.5 MB.

## Lab structure
- `js/lab.js`: shell. Ladder (left / top strip on phone), stage canvas, lab panel tabs, ruler, measure, grid,
  "how many of you", notebook (localStorage `magnitude-notebook`), callout layout, station switching (#hash).
  Station options added: `short` (phone ladder name), `caption(v)` (text line with the stage readouts, instead of
  canvas text that collides with labels), `scaleFree` (diagram stations: ruler, grid, measure, "how many of you" off).
- Stage readouts only touch the DOM when their text changes. Callouts stay above the readouts and the zoom bar.
- Zoom (wheel and pinch) is around the pointer; two-finger drag pans; touch double-tap resets.
  The station contract is the comment at the top of lab.js. `MG.lab` = experiment helpers (slider, guess, toggle, select…).
- `js/stations/<id>.js`: one station each. Zoom is limited to ±1.5 powers of ten around the station.
- L.slider does NOT fire oninput on creation; L.toggle / L.select do.
- Earth station drives `MG.planet.def.earth.spin0` and `MG.lightDir`; the shell resets `MG.lightDir` on every switch.
- Phone (<600 px wide): subject drawn at 72% width to leave room for callouts.

## Plan
The agreed science-lab plan and the old zoom-app decisions are in HISTORY.md.

## 3D planets
- Loading: photos (`MG.photo(id)`) and planet maps (`MG.planet.has(id)`) download only when first drawn; the other
  planet maps preload one at a time 2.5 s after start. Code-drawn textures in art.js (`lazy(...)`) are painted on first use,
  each with its own seed. Earth, Moon, Mars, Jupiter photos are only a fallback when WebGL2 is missing or a map fails.
- `js/gl.js`: WebGL2 `MG.planet` renders real 3D Earth (day map, city lights, clouds, atmosphere), Moon, Mars, Jupiter and a shader Sun into the 2D canvas (only the on-screen part). Maps in `assets/tex/`. Falls back to flat balls without WebGL2.
  Rebuilds itself after a lost WebGL context (phones drop it in the background).
- Headless screenshots need `--use-angle=swiftshader --enable-unsafe-swiftshader`.

## Dead ends
- Wikimedia Commons refused this environment (HTTP 429), so microscope photos (cells, bacteria, virus, sand, hair, ant, fingerprint, Everest, whale) are drawn in code. A station can draw a photo from `assets/img/` if one is added later.
- NASA images API works (images-api.nasa.gov) and is public domain.

## Ideas not done
- Real microscope photos (CDC PHIL / NIH are public domain) if a source becomes reachable.
