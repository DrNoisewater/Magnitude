# Handoff notes

## Status (2026-12-18)
Science-lab revamp built on `claude/tender-heisenberg-keces2` (plan below, now done). The old continuous zoom
(js/app.js, warp/bloom FX, lens windows, nesting, count row, guided trips) is deleted.

## Lab structure
- `js/lab.js`: shell. Ladder (left / top strip on phone), stage canvas, lab panel tabs, ruler, measure, grid,
  "how many of you", notebook (localStorage `magnitude-notebook`), callout layout, station switching (#hash).
  The station contract is the comment at the top of lab.js. `MG.lab` = experiment helpers (slider, guess, toggle, select…).
- `js/stations/<id>.js`: one station each. Zoom is limited to ±1.5 powers of ten around the station.
- L.slider does NOT fire oninput on creation; L.toggle / L.select do.
- Earth station drives `MG.planet.def.earth.spin0` and `MG.lightDir`; the shell resets `MG.lightDir` on every switch.
- Phone (<600 px wide): subject drawn at 72% width to leave room for callouts.

## Plan
The agreed science-lab plan and the old zoom-app decisions are in HISTORY.md.

## 3D planets
- `js/gl.js`: WebGL2 `MG.planet` renders real 3D Earth (day map, city lights, clouds, atmosphere), Moon, Mars, Jupiter and a shader Sun into the 2D canvas (only the on-screen part). Maps in `assets/tex/`. Falls back to flat balls without WebGL2.
- Headless screenshots need `--use-angle=swiftshader --enable-unsafe-swiftshader`.

## Dead ends
- Wikimedia Commons refused this environment (HTTP 429), so microscope photos (cells, bacteria, virus, sand, hair, ant, fingerprint, Everest, whale) are drawn in code. A station can draw a photo from `assets/img/` if one is added later.
- NASA images API works (images-api.nasa.gov) and is public domain.

## Ideas not done
- Real microscope photos (CDC PHIL / NIH are public domain) if a source becomes reachable.
