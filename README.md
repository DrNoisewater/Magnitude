# Magnitude size lab

A hands-on science lab about the sizes of everything, from the whole observable universe (~10²⁷ m) down to the Planck length (~10⁻³⁵ m).
Made for kids: simple words first, **More facts** for grown-ups.

## How it works
- **Scale ladder** (left, or along the top on a phone): every station, biggest to smallest, with its power of ten.
- **One station at a time** on the stage: a big labelled diagram. Tap any label to learn about that part.
- **Lab panel**: *Learn* (what it is), *Tools*, *Experiment* (guess first, then test), *Notebook* (every guess you tested, saved on your device).
- **Tools that are always there**: a draggable ruler that snaps to friendly lengths, measure-between-two-points, a measuring grid, and "how many of you" fit across the view.
- **Stations**: observable universe, Milky Way, Solar System, Sun, Earth & Moon, Everest & the sky, whale & you, ant & sand, hair & skin, blood & bacteria, virus & light, DNA, atom, nucleus, proton & quarks, the unknown & the Planck length, and the **Comparison Bench** (any two things side by side to scale).
- Real 3D Earth, Moon, Mars, Jupiter and Sun from NASA maps; credits in the ⓘ panel.

## Files
- `index.html`, `css/style.css`
- `js/data.js`: sizes, kid text and facts, everyday comparisons, photo credits
- `js/art.js`: pictures drawn in code; `js/gl.js`: 3D planets
- `js/lab.js`: the lab shell (station contract at the top)
- `js/stations/*.js`: one file per station
- `assets/`: photos and planet maps

No build step. Serve the folder with any static host (e.g. GitHub Pages).
