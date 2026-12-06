<div align="center">

![Dice Mosaic Studio running in a browser](docs/studio.png)

[![Live](https://img.shields.io/badge/Live_app-GitHub_Pages-e0b25a?style=flat-square&labelColor=14100c)](https://bigo47025.github.io/dice-mosaic-studio/)
[![No server](https://img.shields.io/badge/Runs-in_your_browser-3d6ea8?style=flat-square&labelColor=14100c)](#privacy)
[![License](https://img.shields.io/badge/License-MIT-lightgrey?style=flat-square&labelColor=14100c)](LICENSE)

</div>

# Dice Mosaic Studio

Turn any photo into a dice mosaic, right in the browser. Pick the grid, the die size and the mode, and watch every die face appear. You get dice counts, the finished size in inches and centimeters, a rough cost estimate, and a CSV grid you can build from.

**[Open the live app](https://bigo47025.github.io/dice-mosaic-studio/)**

This is the browser version of [gta6-dice-mosaic](https://github.com/Bigo47025/gta6-dice-mosaic), which uses Python and makes a printable 106-page blueprint.

## What you can do

- Upload a photo, or try one of the built-in samples
- Choose **20 to 160 columns**. Rows follow the photo's shape
- Choose **12 mm or 16 mm** dice
- Choose a mode:
  - `bw12`: black and white dice, 12 tones
  - `black6`: black dice only, 6 tones
- Adjust the detail boost, or invert the tones
- See **face counts** with 3% spares
- See the **finished size** with and without 1/16 in gaps
- See a **rough cost estimate** for the dice, plus board, glue and frame
- Download the **grid as CSV** or the **preview as PNG**

## Examples

All of these are original drawings made for this project, run through the app.

| `bw12`, 60 × 80, 12 mm | `black6`, 60 × 80, 12 mm |
| :---: | :---: |
| <img src="docs/alien-bw12.png" width="320" alt="Cowboy alien as a 12-tone dice mosaic"> | <img src="docs/alien-black6.png" width="320" alt="Cowboy alien as a black-dice-only mosaic"> |

| `bw12`, 80 columns | `black6`, 100 columns, 16 mm |
| :---: | :---: |
| <img src="docs/planet-bw12.png" width="320" alt="Ringed planet as a dice mosaic"> | <img src="docs/mesa-black6.png" width="320" alt="Desert sunset as a black-dice mosaic"> |

## How it works

1. The photo is center-cropped to the grid's shape and shrunk so that **one pixel equals one die**.
2. Tones are stretched using the 2nd and 99.7th percentiles, then given a local contrast boost.
3. Each pixel's tone is blended with its rank in the whole picture, so every die face gets used.
4. The result picks a face code: `B1`-`B6` for black dice with white pips and `W6`-`W1` for white dice with black pips.
5. The page draws the dice, counts them, and works out size and cost.

The math lives in [`mosaic.js`](mosaic.js) and has no page code in it, so it also runs in Node. The page itself is in `app.js`.

## Cost estimates

Every price is an **estimate** based on listings checked in **December 2026**. Prices change, and shipping and tax are extra. The dice amounts include 3% spares.

| Size | Option | Basis |
| --- | --- | --- |
| 12 mm | Budget factory | $0.03 each ($0.02 at 10,000+), plus freight estimated at $0.015 to $0.025 per die. Black dice must be requested |
| 12 mm | Nicer US retail | $26.24 per 100 dice, white assumed the same price as black |
| 16 mm | Value US | Black 500-packs at $33.99, white at $0.12 each in lots of 1,000+ |
| 16 mm | Single vendor | Black 1,000 for $89.95, white 1,000 for $125.95 |

Board, glue, frame and finish are also rough: 3/4 in plywood at $63.40 per 4 × 8 ft sheet, $38.99 of wood glue, and a frame allowance based on the perimeter.

## Privacy

Your photo is read by your browser and drawn to a canvas on your device. Nothing is uploaded, and there is no server. The only network requests are for this site's own files.

## Run it yourself

No build step and no packages.

```bash
git clone https://github.com/Bigo47025/dice-mosaic-studio
cd dice-mosaic-studio
python3 -m http.server 8000     # then open http://localhost:8000
```

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page |
| `app.js` | Reads the photo, draws dice, handles buttons and downloads |
| `mosaic.js` | The core math: grid, counts, size, cost |
| `styles.css` | The look |
| `samples/` | Sample images: original drawings, plus a small fan crop for the GTA VI project |
| `docs/` | Screenshots used in this README |

## Credits and notes

- The Python version and the printable blueprint are in [gta6-dice-mosaic](https://github.com/Bigo47025/gta6-dice-mosaic).
- The GTA VI sample is a small fan crop. Grand Theft Auto and GTA VI art belong to [Rockstar Games](https://www.rockstargames.com/). The layout idea came from a dice-art reel by [@diceideas](https://www.instagram.com/diceideas/).
- The other samples are original drawings made with code. The script is [`samples/make_samples.py`](samples/make_samples.py).

## License

MIT. See [LICENSE](LICENSE).
