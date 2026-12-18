# Handoff notes

## Status (2026-12-18)
Full overhaul done on branch `claude/serene-thompson-nmy1ws`: old single-file canvas app replaced by index.html + css/ + js/ + assets/img/.

## Decisions
- Layout: objects sorted by size; each is either placed **beside** the previous one or **inside** a container (`in`/`at` in data.js). Positions are only ever summed between neighbours (`d[k]` offsets), so 60 powers of ten never sit in one float.
- Camera pans between neighbours as you zoom (`frameLayout`). Keep any container offset under ~1 screen at the bigger object's zoom, or the pan gets too fast.
- Disk photos are auto-calibrated (bright-pixel bounding box, handles a disk cut off at an edge). Galaxy/Saturn fill fractions are in `CAL` in app.js.
- Count row ("109 Earths fit across") shows when 1.6 ≤ ratio ≤ 160; `norow` turns it off.


## NEXT: "Science lab" revamp (agreed with user 2026-12-18)
User feedback on v2: dislikes the round photo "lens" windows; dislikes things bleeding into each other
(you still see the previous object while using the next). Wants it to feel like an interactive science
project (PhET-style sim lab), with much more detail.

### Principles
- ONE station on stage at a time. Switching = clean, quick cut/crossfade (<200 ms). No continuous 60-decade
  flight, no nesting/fading containers, no warp blur, no big fading titles, no letterbox, no lens windows.
- Every station is a workbench: a big detailed LABELLED diagram (leader-line callouts, tap a label for a fact),
  plus tools and one or two small experiments. Guess first, then test.
- Keep: accurate sizes/facts (js/data.js), real 3D planets (MG.planet in js/gl.js), NASA photos, kid text first
  with "More facts", the compare tool (becomes the Comparison Bench station).

### Layout
- Left: vertical "scale ladder" of powers of ten = station navigator (icon + name + 10^n). Phone: bottom sheet / top strip.
- Centre: the stage (one station). Small zoom slider limited to about ±1.5 powers of ten around the station.
- Right (phone: below): lab panel with tabs: Learn (kid text, more facts) · Tools · Experiment · Notebook.
- Always-on tools: draggable ruler (snaps, friendly units), measure-between-two-points, "how many of you?" readout.
- Notebook: records the kid's guesses and results across stations (localStorage, with try/catch).

### Stations (each: labelled diagram + experiment)
1. Observable universe: cosmic web, labelled "edge of what we can see"; light-travel-time slider.
2. Milky Way: labelled arms, centre, "Sun is here"; slider: travel at light speed across it.
3. Solar System: to-scale orbits with time slider (planets move), distance-in-light-minutes readout.
4. Sun: cutaway (core 15 M°C, radiative zone, convective zone, photosphere 5,500 °C, corona); experiment: drag
   Earths across the Sun until full (counter -> 109).
5. Earth & Moon: 3D globe (drag to spin, day/night slider), cutaway layers with depths; experiment: fit planets
   in the Earth-Moon gap.
6. Everest & the sky: true-scale profile with atmosphere layers, planes, clouds; stack people slider.
7. Whale & you: true-scale side by side; experiment: line up people along the whale.
8. Ant & sand: macro scene with labels; shrink-yourself slider ("you are now ant-sized").
9. Hair & skin: labelled hair cross-section (cuticle, cortex, medulla) and skin layers.
10. Blood & bacteria: labelled red/white blood cells, platelets, E. coli (flagella, pili).
11. Virus & light: virus labelled (spikes, envelope, RNA); slider of light wavelength vs virus size (why
    microscopes can't see it).
12. DNA: labelled double helix, base pairs A-T / C-G; unzip slider; "letters in you" counter.
13. Atom: Bohr + orbital views toggle, electrons, shells; magnification slider until nucleus becomes visible
    (x27,000), stadium-and-pea analogy drawn.
14. Nucleus: protons/neutrons, pick an element (H, He, C, O, Fe, U) slider.
15. Proton & quarks: up/down quarks, colour charge, gluons; "mass is mostly energy" pie.
16. The unknown & Planck length: honest "we don't know" station, edge of experiment marker.
17. Comparison Bench: pick any two, true-scale side by side on a measuring tape, marble analogy.

### Build order (suggested)
1. New shell: ladder + stage + lab panel + ruler/measure tools, station switching (no bleed). Reuse data.js.
2. Port stations that already have art/3D (Sun, Earth, Atom, DNA, Proton) with labels + one experiment each.
3. Remaining stations, then Notebook and Comparison Bench.
4. Delete lens/nesting/count-pill/warp/title code that is no longer used.
Helpers: station diagram batches are a good fit for Sonnet helpers (one file per station, e.g. js/stations/*.js)
once the shell and one example station exist.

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
