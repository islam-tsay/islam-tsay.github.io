# Islam — Portfolio

A Hollow Knight inspired portfolio with three project doors standing in a cavern hall, plus a small playable Knight at the bottom of the screen. Built with Next.js (App Router).

## Run it locally

```bash
npm install
npm run dev
```

Then open `http://127.0.0.1:3000`.

For a production build:

```bash
npm run build
npm run start
```

## The Knight

- **Scroll down** — the Knight lifts upward. Slow scrolling lifts him gently; fast scrolling lifts him harder, up to a calm top speed. Gravity brings him back down when scrolling stops.
- **A / D** — walk left and right. In the door hall, hold **A** or **D** while the Knight stands in front of a project door to go inside and open that project. When you close the project, he steps back out beside the door.
- **W** — jump (hold for a higher jump). Press **W** again in mid-air to double jump. The second jump is always a full jump, even on a quick tap.
- **S** — fast-fall.
- **J** — swing the nail.
- On touch screens, use the on-screen buttons.

The Knight uses the sprites in `public/spritesForHollow/`:
`theknightidlepixel.png` (2 frames), `theknightwalkingpixel.png` (4 frames),
`theknightpixeljump.png` (7 frames), and `theknightslashpixel.png` (4 frames, 40px wide).

## Edit your content

Everything you will usually change is in **`lib/projects.js`**:

- `PORTFOLIO_SITE` — add your `email` URL. Contact buttons appear automatically. `github` and `linkedin` are already set.
- `PORTFOLIO_PROJECTS` — the projects. Each entry supports:
  - `title`, `number`, `category`, `year`, `summary`, `description`
  - `role`, `timeline`, `format`, `highlights`, `stack`
  - `sample: true` shows a small "Sample" tag. Set it to `false` for real projects.
  - `links: [{ label: "Visit site", url: "https://...", primary: true }]` shows buttons in the project details window.
  - `media` — one of:
    - `{ type: "image", src: "/assets/media/your-image.jpg", alt: "..." }`
    - `{ type: "video", poster: "/assets/media/poster.jpg", sources: [{ src: "/assets/media/demo.webm", type: "video/webm" }, { src: "/assets/media/demo.mp4", type: "video/mp4" }], alt: "..." }`
  - `door` — optional door art for that project, for example `{ src: "/assets/media/door-left.webp", width: 655, height: 1135, tall: true }` (left door) or `{ src: "/assets/media/door-right.webp", width: 549, height: 1053, tall: true }` (right door). A side door with `tall: true` keeps the side-door height and peeks in from the screen edge. If you leave `door` out, the door uses `/assets/media/door-gate.webp`.

To add a new project, copy an entry in `PORTFOLIO_PROJECTS` and give it a unique `id`. The project with `featured: true` stands in the big center door. The next two projects take the left and right doors. Extra projects appear as small buttons under the heading. The door hall and details window update automatically.

All three projects are real: **Inkantation** and **The Gaz Lighters** link to their live games, and **Kotlin's Keep** links to its GitHub repository.

## Project layout

```
app/layout.js              Root layout: metadata, fonts preload, global CSS
app/page.js                Page markup, project doors, contact buttons, project dialog
app/globals.css            Theme, layout, door hall, responsive rules
lib/projects.js            Editable site settings and project data
lib/ui.js                  Menu, reveals, spores, scroll spy, page backdrop
lib/knight.js              Playable Knight: sprites, physics, scroll launch
public/assets/media/       Long shaft background painting, door art, project images
public/assets/fonts/       Local Cormorant Garamond and Outfit fonts
public/spritesForHollow/   Knight sprite sheets
```

## Notes

- The center door uses `public/assets/media/door-gate.webp`. The whole page sits on one long stone shaft painting, `public/assets/media/shaft.webp`, that scrolls with the page. A small script fits it so it always covers the page and the doors' feet rest on the cobbled stone terrace in the painting.
- The site respects `prefers-reduced-motion` for decorative motion.
- This is a fan-made theme. Hollow Knight is by Team Cherry; this project is not affiliated with them.
