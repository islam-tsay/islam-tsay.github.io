# Islam — Portfolio

A Hollow Knight inspired portfolio with three project doors standing in a cavern hall, plus a small playable Knight at the bottom of the screen.

## Run it locally

No build step is needed. Serve the folder (the local fonts need a web server, not a direct file open):

```bash
python -m http.server 4173
```

Then open `http://127.0.0.1:4173`.

## The Knight

- **Scroll down** — the Knight lifts upward. Slow scrolling lifts him gently; fast scrolling lifts him harder, up to a calm top speed. Gravity brings him back down when scrolling stops.
- **A / D** — walk left and right. In the door hall, hold **A** or **D** while the Knight stands in front of a project door to go inside and open that project. When you close the project, he steps back out beside the door.
- **W** — jump (hold for a higher jump). Press **W** again in mid-air to double jump. The second jump is always a full jump, even on a quick tap.
- **S** — fast-fall.
- **J** — swing the nail.
- On touch screens, use the on-screen buttons.

The Knight uses the sprites in `spritesForHollow/`:
`theknightidlepixel.png` (2 frames), `theknightwalkingpixel.png` (4 frames),
`theknightpixeljump.png` (7 frames), and `theknightslashpixel.png` (4 frames, 40px wide).

## Edit your content

Everything you will usually change is in **`assets/js/projects.js`**:

- `PORTFOLIO_SITE` — add your `email` URL. Contact buttons appear automatically. `github` and `linkedin` are already set.
- `PORTFOLIO_PROJECTS` — the projects. Each entry supports:
  - `title`, `number`, `category`, `year`, `summary`, `description`
  - `role`, `timeline`, `format`, `highlights`, `stack`
  - `sample: true` shows a small "Sample" tag. Set it to `false` for real projects.
  - `links: [{ label: "Visit site", url: "https://...", primary: true }]` shows buttons in the project details window.
  - `media` — one of:
    - `{ type: "image", src: "assets/media/your-image.jpg", alt: "..." }`
    - `{ type: "video", poster: "assets/media/poster.jpg", sources: [{ src: "assets/media/demo.webm", type: "video/webm" }, { src: "assets/media/demo.mp4", type: "video/mp4" }], alt: "..." }`
  - `door` — optional door art for that project, for example `{ src: "assets/media/door-left.webp", width: 655, height: 1135, tall: true }` (left door) or `{ src: "assets/media/door-right.webp", width: 549, height: 1053, tall: true }` (right door). A side door with `tall: true` keeps the side-door height and peeks in from the screen edge. If you leave `door` out, the door uses `assets/media/door-gate.webp`.

To add a new project, copy an entry in `PORTFOLIO_PROJECTS` and give it a unique `id`. The project with `featured: true` stands in the big center door. The next two projects take the left and right doors. Extra projects appear as small buttons under the heading. The door hall and details window update automatically.

All three projects are real: **Inkantation** and **The Gaz Ligthers** link to their live games, and **Kotlin's Keep** links to its GitHub repository.

## Project layout

```
index.html                 Page structure and section copy
assets/css/styles.css      Theme, layout, door hall, responsive rules
assets/js/projects.js      Editable site settings and project data
assets/js/main.js          Door hall, project details window, menu, reveals, spores
assets/js/knight.js        Playable Knight: sprites, physics, scroll launch
assets/media/              Long shaft background painting, door art, project images and demo film
assets/fonts/              Local Cormorant Garamond and Outfit fonts
spritesForHollow/          Knight sprite sheets
```

## Notes

- The project film uses both WebM and MP4 sources for browser support.
- The center door uses `assets/media/door-gate.webp`. The left door uses `assets/media/door-left.webp` and the right door uses `assets/media/door-right.webp` (both set in `assets/js/projects.js`). The whole page sits on one long stone shaft painting, `assets/media/shaft.webp` (3600 × 9000), that scrolls with the page. A small script fits it so it always covers the page and the doors' feet rest on the cobbled stone terrace in the painting. Soft dark fades behind the text in each section keep it easy to read.
- The site respects `prefers-reduced-motion` for decorative motion.
- GitHub Pages can serve this repository directly from the `main` branch root; no build or workflow is required.
- This is a fan-made theme. Hollow Knight is by Team Cherry; this project is not affiliated with them.
