# Magnitude

How big is everything? Magnitude trains your **size sense**: 16 stops from the whole observable universe (~10²⁷ m) down to the Planck length (~10⁻³⁵ m).
Made for kids: simple words first, **More facts** for grown-ups.

## How it works
- **Journey** (the start page): a map of every stop on one line, where each mark is 10 times bigger than the last. It shows your stars, your size-sense scores and your certificate.
- **Three stars at every stop**: *Guess* before you find out, *Look* (tap 4 labels), *Measure* (one job with the tape). The size of a thing stays hidden until you measure it.
- **Size test**: ten quick questions (how big, which is bigger, how many times). Take it before and after exploring to see your score grow. It sends you to the stops you got wrong.
- **Certificate**: unlocks at 24 stars. Put a name on it and save it as a picture.
- **Lab tools**: measuring tape, a ruler that snaps to friendly lengths, a grid, and "how many of you" fit across. The **Comparison Bench** puts any two things side by side to scale.
- **Stops**: universe, Milky Way, Solar System, Sun, Earth, Everest, whale, ant, hair, blood, virus, DNA, atom, nucleus, proton, Planck length.
- Everything is saved on your own device only.
- Real 3D Earth, Moon, Mars, Jupiter and Sun from NASA maps; credits in the ⓘ panel.

## Files
- `index.html`, `css/style.css`
- `js/data.js`: sizes, kid text and facts, everyday comparisons, photo credits
- `js/art.js`: pictures drawn in code; `js/gl.js`: 3D planets
- `js/lab.js`: the lab (station contract at the top)
- `js/missions.js`: zones and colours, measuring jobs, size test items; `js/quest.js`: stars, journey map, size test, certificate
- `js/stations/*.js`: one file per station
- `assets/`: photos, planet maps and picture tiles (`thumb/`)

No build step. Serve the folder with any static host (e.g. GitHub Pages).
