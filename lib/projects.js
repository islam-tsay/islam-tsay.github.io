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
 * Set `email` below to add a contact button automatically.
 */
export const PORTFOLIO_SITE = {
  email: "",
  github: "https://github.com/islam-tsay",
  linkedin: "https://www.linkedin.com/in/islam-mohammad-b82200309/"
};

export const PORTFOLIO_EXPERIENCE = [
  {
    role: "Student Tech",
    organization: "John Abbott College",
    summary: "I help teachers with tech problems and help look after the college's tech gear.",
    points: [
      "Help teachers solve tech problems.",
      "Maintain a 3D printer.",
      "Help maintain the college server."
    ]
  },
  {
    role: "Coordinator (Volunteer)",
    organization: "CEGEP – John Abbott College",
    period: "Apr 2026 – Present",
    summary: "Volunteer coordinator for college events and competitions.",
    points: [
      "Supported judges in evaluating project submissions and choosing winners.",
      "Helped set up the venue and hand out materials to participants.",
      "Worked with other volunteers to solve problems during events.",
      "Gave technical help to participants and fixed hardware and software issues."
    ]
  },
  {
    role: "Mentor & Judge (Volunteer)",
    organization: "Valde Nova Annual Coding Competition · John Abbott College",
    summary: "Helped at the first Valde Nova coding competition, hosted by Valde Industries Inc.",
    points: [
      "Mentored student teams as they built a working app from a starter framework or from scratch.",
      "Helped judge the finished projects."
    ]
  }
];

export const PORTFOLIO_PROJECTS = [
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
      src: "/assets/media/project-inkantation.jpg",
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
    title: "The Gaz Lighters",
    category: "Web Game · Card Battle",
    year: "2026",
    sample: false,
    featured: false,
    summary: "A web game that mixes Yu-Gi-Oh! and Pokémon — pick your team, spend elixir, and duel with your cards.",
    description: "The Gaz Lighters is a browser card game that blends the card-duel feel of Yu-Gi-Oh! with the creatures of Pokémon. You pick your team from a roster of Pokémon, each with its own elixir cost, HP, attack, defense, and abilities, then take turns in a fast card battle. I built the game logic, card system, and interface for the web.",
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
      src: "/assets/media/project-gaz-ligthers.jpg",
      alt: "The Gaz Lighters game screen: a team picker with Pokémon cards and elixir costs.",
      width: 1280,
      height: 800
    },
    door: {
      src: "/assets/media/door-left.webp",
      width: 655,
      height: 1135,
      tall: true
    },
    links: [
      { label: "Play the game", url: "https://islam-tsay.github.io/Web-1-Final-Project_The_Gaz_Ligthers/", primary: true }
    ]
  },
  {
    id: "kotlins-keep",
    number: "03",
    title: "Kotlin's Keep",
    category: "Android Game · Card Crawler",
    year: "2026",
    sample: false,
    featured: false,
    summary: "An Android card-based dungeon crawler that turns the classic card game Scoundrel into a roguelite you can play on your phone.",
    description: "Kotlin's Keep is an Android card-based dungeon crawler built by a student team. Each room holds four active cards: monsters, weapons, potions and shields. Fight monsters with your health and gear, drink potions to heal, equip shields to absorb damage, and clear each room to go deeper. Find and equip relics with passive powers, then spend your gold in the shop between runs. The app uses Firebase for sign-in and synced game data, and it includes an interactive tutorial. I built it with Matthew Buzzetti, Darcy Dilio and Sean LePage, using Kotlin and Jetpack Compose in Android Studio.",
    role: "Android development, team of four",
    timeline: "Class team project",
    format: "Android app",
    highlights: [
      "Dungeon rooms of four cards: monsters, weapons, potions and shields.",
      "Relics give passive powers, and the shop sells upgrades between runs.",
      "Firebase sign-in and cloud save, plus an interactive how-to-play tutorial."
    ],
    stack: ["Kotlin", "Jetpack Compose", "Firebase", "Android Studio"],
    media: {
      type: "image",
      src: "/assets/media/project-kotlins-keep.jpg",
      alt: "The Kotlin's Keep splash art: a hooded figure behind five fantasy characters, under the Stack n' Slash — Kotlin's Keep logo.",
      width: 1280,
      height: 580
    },
    door: {
      src: "/assets/media/door-right.webp",
      width: 549,
      height: 1053,
      tall: true
    },
    links: [
      { label: "View the code on GitHub", url: "https://github.com/MatthewBuzzetti/Fulleringer-Co", primary: true }
    ]
  }
];
