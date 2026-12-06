<div align="center">

<a href="https://bigo47025.github.io/dice-mosaic-studio/"><img src="docs/hero.png" alt="Dice Mosaic Studio screenshot" width="100%"></a>

# Dice Mosaic Studio

**Turn any photo into a dice mosaic with counts, finished size, a rough cost and a CSV build grid.**

<a href="https://bigo47025.github.io/dice-mosaic-studio/"><img alt="Live demo" src="https://img.shields.io/badge/Live_demo-open-f97316?style=for-the-badge&logo=githubpages&logoColor=white"></a>
<img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black">
<img alt="Canvas" src="https://img.shields.io/badge/Canvas-E34F26?style=for-the-badge&logo=html5&logoColor=white">
<a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-3fb950?style=for-the-badge"></a>

### [Open the live app →](https://bigo47025.github.io/dice-mosaic-studio/)

</div>

Turn any photo into a dice mosaic, right in the browser. Pick the grid, the die size and the mode, and watch every die face appear. You get dice counts, the finished size in inches and centimeters, a rough cost estimate, and a CSV grid you can build from.

This is the browser version of [gta6-dice-mosaic](https://github.com/Bigo47025/gta6-dice-mosaic), which uses Python and makes a printable 106-page blueprint.

## Features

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

## Screenshots

All of these are original drawings made for this project, run through the app.

| `bw12`, 60 × 80, 12 mm | `black6`, 60 × 80, 12 mm |
| :---: | :---: |
| <img src="docs/screenshots/alien-bw12.png" width="320" alt="Cowboy alien as a 12-tone dice mosaic"> | <img src="docs/screenshots/alien-black6.png" width="320" alt="Cowboy alien as a black-dice-only mosaic"> |

| `bw12`, 80 columns | `black6`, 100 columns, 16 mm |
| :---: | :---: |
| <img src="docs/screenshots/planet-bw12.png" width="320" alt="Ringed planet as a dice mosaic"> | <img src="docs/screenshots/mesa-black6.png" width="320" alt="Desert sunset as a black-dice mosaic"> |

## How it works

1. The photo is center-cropped to the grid's shape and shrunk so that **one pixel equals one die**.
2. Tones are stretched using the 2nd and 99.7th percentiles, then given a local contrast boost.
3. Each pixel's tone is blended with its rank in the whole picture, so every die face gets used.
4. The result picks a face code: `B1`-`B6` for black dice with white pips and `W6`-`W1` for white dice with black pips.
5. The page draws the dice, counts them, and works out size and cost.

The math lives in [`assets/js/mosaic.js`](assets/js/mosaic.js) and has no page code in it, so it also runs in Node. The page itself is in `assets/js/app.js`.

### Cost estimates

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

## Tech

- JavaScript
- HTML5 Canvas
- No build step, no framework, no server: static files on GitHub Pages

## Run locally

```sh
git clone https://github.com/Bigo47025/dice-mosaic-studio.git
cd dice-mosaic-studio
```

No build step and no packages.

```bash
python3 -m http.server 8000     # then open http://localhost:8000
```

## Project structure

```text
dice-mosaic-studio/
├── assets/
│   ├── css/  # styles
│   │   └── styles.css  # The look
│   ├── img/  # icons and images
│   │   └── icon.svg
│   └── js/  # app code
│       ├── app.js  # Reads the photo, draws dice, handles buttons and downloads
│       └── mosaic.js  # The core math: grid, counts, size, cost
├── docs/  # Screenshots used in this README
│   ├── screenshots/  # screenshots used in this README
│   │   ├── alien-black6.png
│   │   ├── alien-bw12.png
│   │   ├── mesa-black6.png
│   │   ├── planet-bw12.png
│   │   └── studio.png
│   ├── hero.png  # README hero image
│   └── social-preview.png  # 1280×640 link preview image
├── samples/  # Sample images: original drawings, plus a small fan crop for the…
│   ├── gta6_reference_crop.png
│   ├── make_samples.py
│   ├── sample_alien.png
│   ├── sample_mesa.png
│   └── sample_planet.png
├── index.html  # The page
├── LICENSE  # MIT
└── README.md
```

## Credits and sources

### Credits and notes

- The Python version and the printable blueprint are in [gta6-dice-mosaic](https://github.com/Bigo47025/gta6-dice-mosaic).
- The GTA VI sample is a small fan crop. Grand Theft Auto and GTA VI art belong to [Rockstar Games](https://www.rockstargames.com/). The layout idea came from a dice-art reel by [@diceideas](https://www.instagram.com/diceideas/).
- The other samples are original drawings made with code. The script is [`samples/make_samples.py`](samples/make_samples.py).

## License

Released under the [MIT License](LICENSE).

MIT. See [LICENSE](LICENSE).
