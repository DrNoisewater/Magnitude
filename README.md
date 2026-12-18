# Magnitude

Zoom from the whole observable universe (~10²⁷ m) down to the Planck length (~10⁻³⁵ m) — about 62 "zoom steps", each ×10.
Made to make *differences in size* easy to feel, explained simply enough for a five-year-old.

## What's in it
- **Cinematic GPU rendering**: real 3D spinning planets built from NASA global maps (Earth with city lights at night and real clouds), a boiling Sun with corona, a shader star sky with the Milky Way, bloom, warp blur when zooming fast, film grain and documentary-style titles.
- **Real photos** where they exist: Hubble Ultra Deep Field, the Milky Way, Andromeda, the Sun (SDO), Earth (DSCOVR), Moon, Mars, Jupiter, Saturn. Credits are in the ⓘ panel.
- **Drawn in code** where no camera can go (or no free photo was available): cosmic web, Betelgeuse, atoms, molecules, DNA, cells, bacteria, virus, nucleus, proton, quark, quantum foam.
- **Things stand side by side or nest inside each other**, always to true scale: the Sun next to the planets, a whale next to you, the nucleus hidden inside the atom.
- **"109 Earths fit across"**: the smaller thing is drawn over and over across the bigger one so you can count it.
- **Zoom steps from you**, a live scale bar, and a "screen is about … wide" readout.
- **Compare tool**: pick any two things — "If an atom's nucleus were a marble, the atom would be 409 m: about the size of the Eiffel Tower."
- **Two guided trips**: "Do fingers touch?" (zoom in) and "Blast off!" (zoom out).
- Simple explanation first; **More facts** for grown-ups.

## Files
- `index.html` – page; `css/style.css` – styles
- `js/data.js` – every object, its size, simple + grown-up text, trips, comparisons, photo credits
- `js/art.js` – everything drawn in code
- `js/app.js` – zoom engine, layout, card, compare tool, gestures
- `assets/img/*.webp` – photos

No build step. Serve the folder with any static host (e.g. GitHub Pages). Opening `index.html` directly also works.
