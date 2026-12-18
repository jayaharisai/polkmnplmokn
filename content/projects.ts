/** the projects shown in the scrolling wall. replace `art` with a real image: background: url(...) */
export type Tile = { title: string; tag: string; ratio: number; art: string };

/* placeholder art made from gradients: swap `art` for a real project image (background: url(...)) */
const g = (a: string, b: string, c: string, d: string) =>
  `radial-gradient(120% 90% at 20% 15%, ${a}, transparent 60%), radial-gradient(100% 90% at 85% 80%, ${b}, transparent 62%), radial-gradient(70% 70% at 70% 20%, ${c}, transparent 70%), ${d}`;

export const COLUMNS: Tile[][] = [
  [
    { title: "Atlas Design System", tag: "Design system", ratio: 1.3, art: g("#ff7a33", "#7c2d6b", "#ffd0a0", "#2a1038") },
    { title: "Pulse Analytics", tag: "Dashboard", ratio: 0.8, art: g("#3fb8af", "#1d3557", "#a8e6cf", "#10203a") },
    { title: "Loom Studio", tag: "Web app", ratio: 1.15, art: g("#f0a35e", "#b83b5e", "#ffe0b5", "#3a1730") },
    { title: "Field Notes", tag: "Mobile", ratio: 0.9, art: g("#9b5de5", "#f15bb5", "#fee440", "#241041") },
    { title: "Northwind", tag: "E-commerce", ratio: 1.2, art: g("#00bbf9", "#00f5d4", "#ffffff55", "#0b2545") },
  ],
  [
    { title: "Kite Banking", tag: "Fintech", ratio: 0.82, art: g("#ff5a1f", "#ffb347", "#fff1d0", "#4a1a12") },
    { title: "Orbit Docs", tag: "Product", ratio: 1.25, art: g("#6a4c93", "#1982c4", "#8ac926", "#1b1030") },
    { title: "Ember", tag: "Brand + web", ratio: 1.0, art: g("#e63946", "#f4a261", "#ffe8d6", "#3d0c11") },
    { title: "Tidal", tag: "Music app", ratio: 1.35, art: g("#2ec4b6", "#3a0ca3", "#cbf3f0", "#0d1b2a") },
    { title: "Halo Health", tag: "Healthcare", ratio: 0.85, art: g("#ffafcc", "#a2d2ff", "#ffffff66", "#2b1a3d") },
  ],
  [
    { title: "Prism Charts", tag: "Data viz", ratio: 1.1, art: g("#f72585", "#4cc9f0", "#fee440", "#1a0f33") },
    { title: "Sketchbook", tag: "Experiment", ratio: 0.78, art: g("#f8edeb", "#d4a373", "#bc6c25", "#5a3d2b") },
    { title: "Grainfield", tag: "Creative code", ratio: 1.3, art: g("#ff6a28", "#ffd166", "#ffffff44", "#1c0d08") },
    { title: "Maple Travel", tag: "Booking", ratio: 0.95, art: g("#ef476f", "#ffd166", "#06d6a0", "#2a1228") },
    { title: "Signal", tag: "Messaging", ratio: 1.2, art: g("#7209b7", "#3a86ff", "#c8b6ff", "#12062a") },
  ],
  [
    { title: "Wander Maps", tag: "Navigation", ratio: 1.25, art: g("#90be6d", "#277da1", "#f9c74f", "#10261f") },
    { title: "Bloom", tag: "Wellness", ratio: 0.8, art: g("#ffb703", "#fb8500", "#fff3b0", "#4a2200") },
    { title: "Vertex", tag: "Developer tools", ratio: 1.1, art: g("#4361ee", "#b5179e", "#4cc9f0", "#0c0a2e") },
    { title: "Ledger", tag: "Finance", ratio: 1.3, art: g("#e76f51", "#264653", "#e9c46a", "#1a1f24") },
    { title: "Paper Lantern", tag: "Case study", ratio: 0.9, art: g("#ff8fab", "#fb6f92", "#ffe5ec", "#3b1a2e") },
  ],
];
