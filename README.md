# Magnitude

See everything at its true size. One long flight, from the oldest light in the universe down to the smallest length there is, past 57 wonders. Most are real photographs from Webb, Hubble and the space probes.

Live: https://drnoisewater.github.io/Magnitude/

## The flight (`index.html`)
- Scroll, swipe or use the arrow keys to go smaller or bigger. Every picture sits at its real width in metres, so the zoom between two stops is the real difference in size.
- **Look closer** (or pinch, or double-tap) loads a sharper picture. **Compare** puts something you know next to it, at the same scale. **Tell me more** has the rest of the story and the picture credit.
- **All wonders** is the gallery. The play button flies on its own.
- Five stops are drawn live by your graphics card: the black hole, Betelgeuse, the electron, the proton and the Planck length.
- Each stop says what it is: a real picture, a simulation, a computer model or a drawing.

## The lab (`lab.html`)
Hands-on extras: 16 drawn stops with labels to tap, things to play with, a ruler and a measuring tape, and a bench that puts any two things side by side.

## Files
- `js/wonders.js`: **the list of wonders** (words, true sizes, credits). Start here to add or change one.
- `js/voyage.js`: the flight; `js/shaders.js`: the live-drawn stops; `css/voyage.css`
- `js/gl.js`: 3D Earth, Moon, Mars (used by both pages)
- `js/lab.js`, `js/zones.js`, `js/stations/*.js`, `js/data.js`, `js/art.js`, `css/style.css`: the lab
- `assets/wonder/`: pictures, `hi/` sharper ones for zooming in, `t/` gallery tiles

No build step. Serve the folder with any static host.
