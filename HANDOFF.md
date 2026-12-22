# Handoff notes

## Status (2026-12-22)
"Give it a purpose" overhaul on `claude/tender-pascal-312484` (details in HISTORY.md, "Purpose overhaul 2026-12-22").
Checked with a real browser: all 48 stars can be won, a full size test scores, the certificate opens. Not checked on a real phone.

## Purpose layer
- Three views, picked by the address: `#home` (journey), `#test` (size test), `#<station>` (lab). `route()` in `js/quest.js` decides; `body[data-view]` shows it.
  Never give an element the id `home`, `test` or a station's id: the browser would scroll to it.
- `js/lab.js` never touches progress. It calls `MG.hooks.*` (station, label, seen, guess, measured, tick), all defined in `js/quest.js`.
- Measuring jobs are in `js/missions.js` (`MG.JOBS`), in the station's own units. If a station's drawing moves, move its job too.
  `own:1` = the job's answer is the size on the card, so the card hides it until measured.
- Saved in localStorage `magnitude-progress` (stars, test scores, name). Old notebook guesses count as Guess stars.
- `--z` is the zone's colour (set on body); gold is only for stars.
- `assets/thumb/*.webp` and `assets/img/sun_hero.webp` were rendered from the app's own art. The 3D renderer only paints
  the part inside `MG.W` x `MG.H`, so set those before rendering to another canvas.

## Lab structure
- `js/lab.js`: the lab. Ladder (left / top strip on phone), stage canvas, dock (readouts and zoom, under the picture), panel tabs, ruler, tape, grid,
  "how many of you", notebook (localStorage `magnitude-notebook`), callout layout, station switching (#hash).
  Station options added: `short` (phone ladder name), `caption(v)` (text line at the top of the stage), `scaleFree` (diagram stations: ruler, grid, measure, "how many of you" off).
- Stage readouts only touch the DOM when their text changes.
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
