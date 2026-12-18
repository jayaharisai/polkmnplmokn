/** dummy learning notes: tracks are learning paths, notes are the steps in order. swap for real notes later */
export type Level = "Beginner" | "Intermediate" | "Advanced";

export type Note = {
  id: string;
  title: string;
  level: Level;
  min: number;
  summary: string;
  points: string[];
  takeaway: string;
  code?: { lang: string; text: string };
};

export type Track = { id: string; title: string; blurb: string; emoji: string; notes: Note[] };

const N = (id: string, title: string, level: Level, min: number, summary: string, points: string[], takeaway: string, code?: Note["code"]): Note => ({ id, title, level, min, summary, points, takeaway, code });

export const TRACKS: Track[] = [
  {
    id: "design",
    title: "Design foundations",
    emoji: "◐",
    blurb: "The ideas behind screens that feel obvious: space, type, colour and hierarchy.",
    notes: [
      N("d1", "What design is actually for", "Beginner", 4, "Design is a way of removing doubt for the person using the thing.", ["Start from the task, not the screen", "Every element should answer a question the user has", "If you cannot say why it is there, remove it"], "Good design is mostly good editing."),
      N("d2", "Space and rhythm", "Beginner", 6, "White space is not empty: it groups, separates and gives the eye somewhere to rest.", ["Pick a spacing scale (4, 8, 16, 24, 40) and never leave it", "Things that belong together sit closer than things that do not", "Generous margins read as confidence"], "Use fewer, bigger gaps.", { lang: "css", text: ":root {\n  --s1: 0.25rem; --s2: 0.5rem; --s3: 1rem;\n  --s4: 1.5rem; --s5: 2.5rem;\n}" }),
      N("d3", "Type that works hard", "Beginner", 7, "One typeface, a clear scale and two weights go a very long way.", ["Body text 16-18px, line height around 1.5", "Headings: tighter line height, slight negative tracking", "Limit a line to 45-75 characters"], "Hierarchy comes from size and weight before colour."),
      N("d4", "Colour without guessing", "Intermediate", 8, "Build colour from a few roles, not a rainbow: surface, text, accent, feedback.", ["Choose one accent and use it for one job", "Check contrast: 4.5:1 for body text", "Dark mode is a new palette, not an inversion"], "A restrained palette feels premium.", { lang: "css", text: ":root {\n  --accent: #9d4dff;\n  --surface: #0e0c16;\n  --text: #f4f1ec;\n}" }),
      N("d5", "Layout and grids", "Intermediate", 7, "A grid is a promise to the reader that things will be where they expect.", ["12 columns on desktop, 4 on phones", "Align to the grid, then break it on purpose", "Use container queries for components"], "Constraints make layouts faster to design."),
      N("d6", "Hierarchy and focus", "Intermediate", 6, "Decide the one thing the screen is about, then make everything else quieter.", ["One primary action per view", "Contrast in size, weight and space", "Squint test: can you still see the order?"], "If everything is loud, nothing is heard."),
      N("d7", "Design systems, small", "Advanced", 9, "Tokens, a handful of components and rules for when to break them.", ["Name tokens by role, not by value", "Document the why, not just the what", "Audit for drift every quarter"], "A system is a shared memory."),
    ],
  },
  {
    id: "motion",
    title: "Motion & canvas",
    emoji: "✦",
    blurb: "Make things move with purpose: easing, scroll, particles and keeping 60 frames.",
    notes: [
      N("m1", "Why things should move", "Beginner", 4, "Motion shows where you are, where you came from and what just changed.", ["Use motion to explain, not decorate", "Keep it under 300ms for feedback, 600ms for entrances", "Respect prefers-reduced-motion"], "Motion is communication."),
      N("m2", "Easing in plain words", "Beginner", 5, "Natural things speed up and slow down. Linear motion feels like a machine.", ["Ease-out for things entering", "Ease-in for things leaving", "A soft overshoot adds life, sparingly"], "Start fast, finish slow.", { lang: "css", text: "transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);" }),
      N("m3", "Only animate cheap properties", "Intermediate", 6, "Transform and opacity run on the GPU. Almost everything else triggers layout or paint.", ["Animate transform and opacity", "Avoid animating width, top, box-shadow", "Use will-change only while animating"], "Cheap properties keep 60fps.", { lang: "css", text: ".card {\n  transition: opacity .5s, transform .6s;\n}\n.card.seen { opacity: 1; transform: none; }" }),
      N("m4", "Scroll-triggered reveals", "Intermediate", 7, "IntersectionObserver is the right tool: no scroll listeners, no layout reads.", ["One shared observer for every element", "Reveal once, then unobserve", "Never hide content from people without JavaScript"], "Observe, reveal, forget.", { lang: "ts", text: "const io = new IntersectionObserver((es) => {\n  es.forEach((e) => {\n    if (!e.isIntersecting) return;\n    e.target.classList.add('seen');\n    io.unobserve(e.target);\n  });\n});" }),
      N("m5", "Canvas and particles", "Advanced", 10, "Thousands of tiny squares in one path beat thousands of DOM nodes.", ["Batch draws by colour into one fill()", "Cap device pixel ratio at 1.5 on phones", "Thin the particle count on weak devices"], "Fewer draw calls, same picture."),
      N("m6", "Measuring smoothness", "Advanced", 8, "You cannot feel 144Hz in a screenshot: measure frame times, not averages.", ["Look at the 95th percentile, not the mean", "Throttle the CPU 6x to find the weak spots", "Test on a real phone before you ship"], "Smooth is the worst frame, not the average."),
    ],
  },
  {
    id: "product",
    title: "Product thinking",
    emoji: "◇",
    blurb: "From a vague problem to something people choose to use, step by step.",
    notes: [
      N("p1", "Start with the problem", "Beginner", 5, "A clear problem statement saves weeks of building the wrong thing.", ["Who has the problem, and when?", "What do they do today instead?", "How will you know it is solved?"], "Fall in love with the problem."),
      N("p2", "Talking to users", "Beginner", 7, "Five honest conversations beat fifty survey answers.", ["Ask about the last time, not what they would do", "Listen for workarounds", "Never pitch during the interview"], "Past behaviour predicts future behaviour."),
      N("p3", "Jobs to be done", "Intermediate", 6, "People hire products to make progress in a situation.", ["Write jobs as: when ___, I want ___, so I can ___", "Competitors include doing nothing", "Look at the trigger, not the demographic"], "Design for the moment, not the persona."),
      N("p4", "Scope and saying no", "Intermediate", 6, "The roadmap is a list of things you chose not to do yet.", ["Rank by impact and effort", "Cut to the smallest version that teaches you something", "Write down why you said no"], "A smaller scope, finished, wins."),
      N("p5", "First ten seconds", "Intermediate", 5, "Onboarding is a first date: show value before you ask for anything.", ["Delay sign-up until the user has seen the value", "One empty state, one clear next step", "Measure time to first success"], "Shorten the path to the first win."),
      N("p6", "Metrics that matter", "Advanced", 8, "Pick one north-star number and a few guardrails.", ["Activation, retention, referral", "Beware vanity metrics", "Review weekly, decide monthly"], "What you measure is what you build."),
    ],
  },
  {
    id: "web",
    title: "Fast web with Next.js",
    emoji: "▲",
    blurb: "Ship pages that load instantly: rendering, images, fonts and the order things wake up.",
    notes: [
      N("w1", "How the page gets built", "Beginner", 6, "Server components send HTML first; client components wake up after.", ["Default to server components", "Add 'use client' only for state and events", "Keep client bundles small"], "Send less JavaScript.", { lang: "tsx", text: "\"use client\";\nimport { useState } from \"react\";\nexport default function Like() {\n  const [n, setN] = useState(0);\n  return <button onClick={() => setN(n + 1)}>{n}</button>;\n}" }),
      N("w2", "Images done right", "Beginner", 5, "Most page weight is images: size them, lazy-load them, serve modern formats.", ["Use next/image with a sizes hint", "Only the first screen is priority", "Always reserve space to avoid layout shift"], "Right size, right time."),
      N("w3", "Fonts without the flash", "Intermediate", 5, "Self-host and preload your fonts, and pick a close fallback.", ["next/font removes the layout jump", "Limit weights and subsets", "Use font-display: swap"], "Fonts should never shift the page."),
      N("w4", "Lazy loading lists", "Intermediate", 7, "Render a batch at a time and add more when the end gets close.", ["IntersectionObserver on a sentinel", "Fixed columns avoid layout jumps", "Keep keys stable"], "Render only what the user can reach.", { lang: "tsx", text: "const io = new IntersectionObserver(\n  (e) => e[0].isIntersecting && setCount((c) => c + 16),\n  { rootMargin: '1800px 0px' }\n);" }),
      N("w5", "Caching basics", "Advanced", 9, "Decide what is static, what is cached and what must be fresh.", ["Static by default", "Cache expensive reads and revalidate on a timer", "Stream the slow parts"], "Fast is usually cached."),
      N("w6", "Ship checklist", "Advanced", 6, "Lighthouse, real devices, error boundaries and a rollback plan.", ["Test on a mid-range phone", "Add error boundaries around risky effects", "Watch Core Web Vitals after release"], "Production is a habit, not a step."),
    ],
  },
];

export const ALL_NOTES = TRACKS.flatMap((t) => t.notes.map((n, i) => ({ ...n, trackId: t.id, track: t.title, pos: i + 1, of: t.notes.length })));
export type FullNote = (typeof ALL_NOTES)[number];

export type Section = { id: string; title: string; lead?: string; list?: { label?: string; text: string }[]; code?: { lang: string; text: string }; paras?: string[]; callout?: string };

/** a full page for a note: built from its summary, points and code plus dummy practice items and paragraphs */
export function sectionsFor(n: FullNote, pool: string[]): Section[] {
  const at = ALL_NOTES.findIndex((x) => x.id === n.id);
  const topic = n.title.toLowerCase();
  return [
    { id: "overview", title: "Overview", lead: n.summary, paras: [pool[at % pool.length]] },
    { id: "key-concepts", title: "Key concepts", lead: `The ideas to hold on to for ${topic}.`, list: n.points.map((p) => ({ text: p })) },
    ...(n.code ? [{ id: "example", title: "Example", lead: "A small snippet you can copy and adapt.", code: n.code }] : []),
    { id: "going-deeper", title: "Going deeper", paras: [pool[(at + 2) % pool.length], pool[(at + 4) % pool.length]] },
    {
      id: "practice",
      title: "Practice",
      lead: "Turn the idea into a habit with a few small tasks.",
      list: [
        { label: "Exercise", text: `Redo a screen you made recently, applying “${n.points[0]}”.` },
        { label: "Quiz", text: `Five questions on ${topic}.` },
        { label: "Project", text: `Write a one-page summary of ${topic} for a teammate.` },
        { label: "Reflect", text: "What would you now cut, change or keep?" },
      ],
    },
    { id: "remember", title: "Remember", callout: n.takeaway },
  ];
}
