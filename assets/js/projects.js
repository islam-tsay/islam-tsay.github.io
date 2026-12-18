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
    id: "inkantation",
    number: "01",
    title: "Inkantation",
    category: "Dungeon Crawler · Pixel Art",
    year: "2026",
    sample: false,
    featured: true,
    summary: "A top-down pixel-art dungeon crawler where your brush is your weapon and your ink is your life.",
    description: "Inkantation is a top-down pixel-art dungeon crawler. Walk through the dungeon, open chests to find new tools and spells, and defeat every enemy in your way. Each enemy is weak to one spell: paint that symbol over the enemy to defeat it, but a wrong spell only hurts it. Save your ink, because every stroke counts. I made it with Matthew Buzzetti for the JAC CS Game Jam 2026, built in Unity 6.",
    role: "Design & development",
    timeline: "JAC CS Game Jam 2026",
    format: "Web & PC game",
    highlights: [
      "Draw spell symbols with the mouse. Each symbol is a real stroke on screen.",
      "Slash with the black ink brush, dash to dodge, and spend red ink to cast spells.",
      "Slimes, wisps, goblin scouts, and a boss that switches weakness when it enrages."
    ],
    stack: ["Unity 6", "C#", "Pixel Art"],
    media: {
      type: "image",
      src: "assets/media/project-inkantation.jpg",
      alt: "The Inkantation victory screen: a pixel-art dungeon room beside a spell book of Flame, Wind, Frost, and Bolt symbols.",
      width: 1280,
      height: 754
    },
    links: [
      { label: "Play on itch.io", url: "https://islam-tsay.itch.io/inkantation", primary: true }
    ]
  },
  {
    id: "gaz-ligthers",
    number: "02",
    title: "The Gaz Ligthers",
    category: "Web Game · Card Battle",
    year: "2026",
    sample: false,
    featured: false,
    summary: "A web game that mixes Yu-Gi-Oh! and Pokémon — pick your team, spend elixir, and duel with your cards.",
    description: "The Gaz Ligthers is a browser card game that blends the card-duel feel of Yu-Gi-Oh! with the creatures of Pokémon. You pick your team from a roster of Pokémon, each with its own elixir cost, HP, attack, defense, and abilities, then take turns in a fast card battle. I built the game logic, card system, and interface for the web.",
    role: "Game design & front-end",
    timeline: "Class project",
    format: "Web game",
    highlights: [
      "Deck of Pokémon cards, each with an elixir cost, HP, attack, defense, and abilities.",
      "Team selection with search, sort, and add cards by name or ID.",
      "Turn-based duels that play like a card game in the browser."
    ],
    stack: ["HTML", "CSS", "JavaScript"],
    media: {
      type: "image",
      src: "assets/media/project-gaz-ligthers.jpg",
      alt: "The Gaz Ligthers game screen: a team picker with Pokémon cards and elixir costs.",
      width: 1280,
      height: 800
    },
    door: {
      src: "assets/media/door-left.webp",
      width: 655,
      height: 1135,
      tall: true
    },
    links: [
      { label: "Play the game", url: "https://islam-tsay.github.io/Web-1-Final-Project_The_Gaz_Ligthers/", primary: true }
    ]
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
      width: 549,
      height: 1053,
      tall: true
    },
    links: []
  }
];
