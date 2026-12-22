# History (searched, not read)

## The flight 2026-12-22 (same day, later)
- User: tone down the quiz and teaching; it is "a cool way to see sizes and scales", high graphical fidelity, wonders you may never have seen.
- The purpose overhaul below was live for a few hours as `6d679b3`. Its journey map, stars, jobs, size test and certificate were removed
  (`js/quest.js`, `js/missions.js`, `assets/img/sun_hero.webp`); get them back from that commit if ever wanted.
- New: `index.html` flight, 57 wonders, five live shader stops, own cosmic web simulation. The old page became `lab.html` without the quiz.

## Purpose overhaul 2026-12-22
- User asked to level it up, make it look a lot nicer and "give it some real purpose". Answer: train your size sense.
- New: journey map start page, three stars per stop, measuring jobs, size test, certificate, five colour zones, picture tiles instead of emoji.
- The first question at a stop now comes before the text that answers it. The proton's pie chart waits for the guess.
- Pictures: Everest redrawn (ridges, far ranges, sky by altitude), Milky Way is now NASA's picture with labels at measured arm distances
  (Sun 26,000 light-years straight below the centre, picture 124,000 across), cosmic web, whale in the sea, atom trails.
- Fixes: readouts no longer cover the picture (now in a dock); whale captions were dark on dark; tapped labels never lit up on stations with
  moving labels; ruler was 8x wrong in the Solar System's inner view; ant was 6 mm on stage but 5 mm on its card; false precision
  ("139,990 light-years"); wrong facts (Planck comparison, whale flipper and heart, galactic halo).

## Polish pass 2026-12-21
- Speed: art.js textures lazy (were ~1 s of work before first paint); photos and planet maps on demand; DOM readouts
  cached; planets off screen skipped; font stylesheet no longer render-blocking; nucleus label no per-frame sort.
- Fixes: "0.8 times taller" wording; huge numbers now "10²⁷ … (a 1 with 27 zeros!)"; ruler/grid snap to round numbers in
  the unit shown; Planck station marked scaleFree; ruler stuck after a cancelled touch; Ctrl/Cmd shortcuts no longer
  zoom the canvas; ant size slider kept between visits; sun "Fill it" double timers; phone station change no longer
  scrolls the page; notebook count after clearing; bench tape numbers overlapping; Everest hidden under the readouts;
  sun's to-scale Earth hidden under its label; solar legend/notice overlapping (now caption + Learn table; inner planets
  share one callout); proton pie captions cut off on phone; phone ladder short names; credits close on backdrop click.
- Removed: old zoom-app leftovers (span/mark objects and drawers, overlay text path, `in/at/vs/fade/norow/ends` fields).
- Stale text fixed: universe fact (Hubble photo), Earth fact (DSCOVR photo), whale 17 vs 18 people.

## v2 zoom app (removed 2026-12-18)
### Decisions (old zoom layout)
- Layout: objects sorted by size; each is either placed **beside** the previous one or **inside** a container (`in`/`at` in data.js). Positions are only ever summed between neighbours (`d[k]` offsets), so 60 powers of ten never sit in one float.
- Camera pans between neighbours as you zoom (`frameLayout`). Keep any container offset under ~1 screen at the bigger object's zoom, or the pan gets too fast.
- Disk photos are auto-calibrated (bright-pixel bounding box, handles a disk cut off at an edge). Galaxy/Saturn fill fractions are in `CAL` in app.js.
- Count row ("109 Earths fit across") shows when 1.6 ≤ ratio ≤ 160; `norow` turns it off.


## Science lab revamp plan (agreed with user 2026-12-18) — DONE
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

