/*
 * Portfolio content — edit this file to make the site yours.
 *
 * To add a real project, copy one entry below and change:
 *   - text, tags, stack, highlights, links
 *   - media: use { type: "image", src, alt } or
 *            { type: "video", poster, sources: [{ src, type }], alt }
 *   - door: optional door art, e.g. { src, width, height, tall: true }
 *   - sample: false  (removes the small "Sample" tag from the card)
 *
 * Set `email` or `linkedin` below to add contact buttons automatically.
 */
window.PORTFOLIO_SITE = {
  email: "",
  github: "https://github.com/islam-tsay",
  linkedin: ""
};

window.PORTFOLIO_PROJECTS = [
  {
    id: "vesper",
    number: "01",
    title: "Vesper",
    category: "Web App · Product Design",
    year: "2026",
    sample: true,
    featured: true,
    summary: "A quiet journaling app that pairs daily notes with the phases of the moon.",
    description: "Vesper began with a simple question: what if a journal felt less like a feed and more like a nightly ritual? The answer is a calm, dark interface that meets you where you are, saves drafts offline, and reflects your mood back through the lunar cycle. I shaped the product from first sketches through the front-end build.",
    role: "Product design & frontend",
    timeline: "6 weeks",
    format: "Web app",
    highlights: [
      "Mood-first entries that take under a minute to write.",
      "A moon-phase visual system that grows with each check-in.",
      "Offline-first drafts with a gentle sync when you return."
    ],
    stack: ["React", "TypeScript", "Supabase", "Motion"],
    media: {
      type: "video",
      poster: "assets/media/project-vesper.jpg",
      sources: [
        { src: "assets/media/project-vesper-demo.webm", type: "video/webm" },
        { src: "assets/media/project-vesper-demo.mp4", type: "video/mp4" }
      ],
      alt: "The Vesper journaling app shown on a laptop, tablet, and beside a notebook."
    },
    links: []
  },
  {
    id: "tidelore",
    number: "02",
    title: "Tidelore",
    category: "Mobile App · Field Guide",
    year: "2026",
    sample: true,
    featured: false,
    summary: "An offline field guide to the coast — tide charts, shoreline maps, and notes on what lives between the tides.",
    description: "Tidelore is a pocket companion for slow walks by the sea. It keeps shoreline maps, tide windows, and hand-written species notes in one place, even when the signal drops. The design leans on deep sea greens, fine map lines, and large, glove-friendly controls for use outdoors.",
    role: "Product design & frontend",
    timeline: "5 weeks",
    format: "Mobile app",
    highlights: [
      "Offline maps and tide tables for long stretches of coast.",
      "A calm, high-contrast interface made for reading in daylight.",
      "Species notes written for curious beginners, not experts."
    ],
    stack: ["React Native", "MapLibre", "SQLite", "Figma"],
    media: {
      type: "image",
      src: "assets/media/project-tidelore.jpg",
      alt: "A phone standing on dark coastal rock at dusk, showing the Tidelore shoreline map.",
      width: 1248,
      height: 832
    },
    door: {
      src: "assets/media/door-left.webp",
      width: 595,
      height: 900,
      tall: true
    },
    links: []
  },
  {
    id: "lantern",
    number: "03",
    title: "Lantern's Echo",
    category: "Browser Game · Interactive Story",
    year: "2025",
    sample: true,
    featured: false,
    summary: "A small atmospheric platformer about carrying one last spark through a forgotten ruin.",
    description: "Lantern's Echo is a short browser game built around light and momentum. You guide a tiny traveler through a quiet ruin, waking stone lanterns and nudging old mechanisms back to life. I handled the game design, code, animation, and pixel art, and kept the whole thing playable in under ten minutes.",
    role: "Game design, code & pixel art",
    timeline: "4 weeks",
    format: "Browser game",
    highlights: [
      "Momentum-based movement that is easy to learn and soft to master.",
      "Hand-placed lantern puzzles that never need a tutorial.",
      "A tiny synthesized soundtrack that reacts to the light around you."
    ],
    stack: ["Canvas", "JavaScript", "Web Audio", "Aseprite"],
    media: {
      type: "image",
      src: "assets/media/project-lantern.jpg",
      alt: "A cloaked traveler with a glowing spark standing on a mossy stone ledge inside an ancient ruin.",
      width: 1392,
      height: 752
    },
    door: {
      src: "assets/media/door-right.webp",
      width: 519,
      height: 900,
      tall: true
    },
    links: []
  }
];
