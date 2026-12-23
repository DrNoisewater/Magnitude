# Handoff notes

## Status (2026-12-22)
Second overhaul on `claude/tender-pascal-312484`. The user asked to tone down the quiz side: Magnitude is first a cool way to see sizes,
in high graphical quality, with wonders people may never have seen. So: the front page is now a true-scale flight through real pictures.
Stars, hidden sizes, guess-first, size test, certificate and notebook are gone; the lab stays as a quiet extra on `lab.html`.
Checked in a headless browser on desktop and phone sizes. Not checked on a real phone.

## The flight
- `js/wonders.js` is the list, biggest first, with the fields explained at the top. `m` = size of the thing (sets the order), `w` = real width of
  the whole picture file in metres (sets the scale). Get `w` right: every comparison depends on it.
- `js/voyage.js`: the camera follows van Wijk & Nuij zoom paths between neighbours; positions are relative to the nearest stop, so 61 powers of ten
  stay exact. `foc` = where to aim a cropped picture. `glow:1` = light on black, painted with "screen" so no square edge shows.
- Pictures load only when near; `hi/` versions load only when zoomed in.
- "Compare" picks from `MG.KNOWN`; the choice is saved in localStorage `magnitude-ref`.
- Old links (`/#whale`) are sent to `lab.html` by a small script at the top of `index.html`.
- Test handles: `MG.voyage.jump('pluto')`, `.set(12.5)` (between stops), `.state()`.
- Old visitors may still have `magnitude-progress` and `magnitude-notebook` saved. Nothing reads them; nothing deletes them.

## Picture sources
- Work: `cdn.esahubble.org`, `cdn.esawebb.org` (CC BY 4.0), `images-assets.nasa.gov`, `sdo.gsfc.nasa.gov` (public domain), Zenodo record files.
- `web.webp` (cosmic web) is our own gravity simulation, 256³ particles. The Sun is recoloured from ultraviolet.
- Everest: the source had a red marker and it was painted out.

## Lab structure
- `js/lab.js`: the lab. Ladder (left / top strip on phone), stage canvas, dock (readouts and zoom, under the picture), panel tabs (Look, Play, Measure), ruler, tape, grid,
  "how many of you", callout layout, station switching (#hash).
  Station options added: `short` (phone ladder name), `caption(v)` (text line at the top of the stage), `scaleFree` (diagram stations: ruler, grid, measure, "how many of you" off).
- Stage readouts only touch the DOM when their text changes.
- Zoom (wheel and pinch) is around the pointer; two-finger drag pans; touch double-tap resets.
  The station contract is the comment at the top of lab.js. `MG.lab` = experiment helpers (slider, guess, toggle, select…). `guess` is only a name now: it shows the question with its answer.
- `js/stations/<id>.js`: one station each. Zoom is limited to ±1.5 powers of ten around the station.
- L.slider does NOT fire oninput on creation; L.toggle / L.select do.
- Earth station drives `MG.planet.def.earth.spin0` and `MG.lightDir`; the shell resets `MG.lightDir` on every switch.
- Phone (<600 px wide): subject drawn at 72% width to leave room for callouts.

## 3D planets
- Loading: photos (`MG.photo(id)`) and planet maps (`MG.planet.has(id)`) download only when first drawn; the other
  planet maps preload one at a time 2.5 s after start. Code-drawn textures in art.js (`lazy(...)`) are painted on first use,
  each with its own seed. Earth, Moon, Mars, Jupiter photos are only a fallback when WebGL2 is missing or a map fails.
- `js/gl.js`: WebGL2 `MG.planet` renders real 3D Earth (day map, city lights, clouds, atmosphere), Moon, Mars, Jupiter and a shader Sun into the 2D canvas (only the on-screen part). Maps in `assets/tex/`. Falls back to flat balls without WebGL2.
  Rebuilds itself after a lost WebGL context (phones drop it in the background).
- Headless screenshots need `--use-angle=swiftshader --enable-unsafe-swiftshader`.

## Dead ends
- Wikimedia Commons limits this environment hard (HTTP 429, wait 10 minutes, then again). Wanted from there: tardigrade, snowflake, diatom,
  coccolith, E. coli, dust mite, butterfly scales, gold atoms, the M87 black hole photo. They go at the `//TINY` mark in `js/wonders.js`.
- Journal figures (PMC, Zenodo) are small plates with letters on them: not good enough full screen.
- `svs.gsfc.nasa.gov` sends you on to `science.nasa.gov`, which this environment blocks.

## Ideas not done
- More of the small world (see above): it has only pollen, blood, a phage and norovirus.
