/** dummy ideas for the Ideas page: swap for real ones later */
export type Status = "Exploring" | "Prototyping" | "Shipped" | "Parked";

export type Idea = { id: string; title: string; excerpt: string; status: Status; topic: string; date: string; read: number; likes: number; comments: number; featured?: boolean };

const I = (id: string, title: string, excerpt: string, status: Status, topic: string, date: string, read: number, likes: number, comments: number, featured = false): Idea => ({ id, title, excerpt, status, topic, date, read, likes, comments, featured });

export const IDEAS: Idea[] = [
  I("i1", "A portfolio that reads like a product", "What if every case study opened with the metric it moved, and the pretty screens came second? A structure that respects a hiring manager's five minutes.", "Prototyping", "Portfolio", "Dec 12", 5, 2200, 207, true),
  I("i2", "Design reviews without the meeting", "A shared canvas where comments are tied to decisions, and every thread ends with a clear owner and a due date. Async by default, live only when needed.", "Exploring", "Process", "Dec 09", 4, 1400, 94),
  I("i3", "Interfaces that explain themselves", "Replace tooltips and tours with inline reasons: each setting says what it does and what changes when you flip it, in one plain sentence.", "Exploring", "UX", "Dec 04", 3, 980, 61, true),
  I("i4", "A calmer notification system", "Batch, summarise and rank. Only interrupt when something needs a decision in the next hour; everything else waits for a daily digest.", "Prototyping", "Product", "Nov 29", 6, 1800, 143),
  I("i5", "Tokens that translate themselves", "One source of truth for colour, space and type that exports to CSS, Swift and Android, and updates a Figma library on merge.", "Shipped", "Systems", "Nov 22", 7, 760, 38),
  I("i6", "The empty state as a tutorial", "Nothing here yet is a wasted screen. Show a real example, dimmed, with a single button that fills it with your own data.", "Shipped", "UX", "Nov 18", 3, 1100, 72),
  I("i7", "A reading mode for dashboards", "Dashboards are for scanning. A mode that turns charts into three plain sentences and a trend arrow, for people who just want the answer.", "Exploring", "Data", "Nov 11", 5, 640, 29),
  I("i8", "Gesture-first navigation for phones", "Replace the tab bar with edge swipes and a thumb-height command sheet. Fewer pixels spent on chrome, more on content.", "Parked", "Mobile", "Nov 05", 4, 520, 44),
  I("i9", "Pricing pages that teach", "Explain the plan by showing the job it does for a team of five, not by listing twelve features with check marks.", "Prototyping", "Growth", "Oct 30", 6, 1500, 118),
  I("i10", "Voice notes to design briefs", "Talk through a problem for two minutes and get a structured brief: context, goals, constraints, open questions.", "Exploring", "AI", "Oct 24", 4, 2100, 189, true),
  I("i11", "Accessible by default components", "Every component ships with its keyboard map, screen reader copy and reduced-motion variant already written and tested.", "Shipped", "Systems", "Oct 19", 8, 870, 52),
  I("i12", "A city guide built from saved places", "Turn the hundred pins in your map app into a living guide: grouped by mood, mapped by walking time, shareable in one link.", "Parked", "Side project", "Oct 12", 5, 430, 21),
  I("i13", "Onboarding that starts with your data", "Skip the empty tour. Import a file on step one and the first screen the user sees is already theirs.", "Prototyping", "Product", "Oct 07", 4, 1300, 87),
  I("i14", "Sound as part of the interface", "Four tiny sounds for success, error, send and receive. Optional, subtle, and designed like a typeface: a consistent family.", "Exploring", "Craft", "Oct 01", 3, 690, 40),
  I("i15", "Changelogs people actually read", "A short, dated, illustrated page per release, written by the designer who made the change. Linked from the thing that changed.", "Shipped", "Process", "Sep 25", 5, 910, 55),
  I("i16", "Dark mode with real depth", "Elevation through lightness, not shadow. A systematic way to layer surfaces so dark interfaces stop feeling flat.", "Prototyping", "UX", "Sep 18", 6, 1600, 101),
  I("i17", "Search that remembers your intent", "Learn the three things you look for every Monday and surface them before you type. Local-first, no profile in the cloud.", "Exploring", "AI", "Sep 12", 5, 1250, 76),
  I("i18", "A portfolio scored by performance", "Treat load time like a design constraint: a performance budget per page, tested on a mid-range phone before every release.", "Shipped", "Portfolio", "Sep 06", 7, 1900, 133),
  I("i19", "Handoff as a conversation", "Replace the spec file with a short recorded walkthrough and a live, annotated prototype. Engineers ask fewer questions.", "Parked", "Process", "Aug 29", 4, 480, 33),
  I("i20", "Micro-copy library", "A searchable bank of the small words: buttons, errors, confirmations. One voice, tested, reusable across products.", "Exploring", "Craft", "Aug 22", 3, 740, 47),
  I("i21", "Calendar for energy, not time", "Plan the week by how much focus each task needs, and match it to when you are actually sharp.", "Prototyping", "Side project", "Aug 15", 5, 1050, 66),
  I("i22", "Design critique cards", "A deck of prompts that turns vague feedback into specific, kind and useful notes. Printable and pocket-sized.", "Shipped", "Process", "Aug 08", 3, 620, 28),
  I("i23", "Progressive disclosure for settings", "Show the five settings that matter, hide the fifty that do not, and let search reach all of them.", "Exploring", "UX", "Aug 01", 4, 830, 49),
  I("i24", "A shared language for motion", "Name your animations by intent (arrive, confirm, dismiss) so designers and engineers argue about meaning, not milliseconds.", "Prototyping", "Systems", "Jul 25", 6, 1150, 92),
];

export const TOPICS = ["All", ...Array.from(new Set(IDEAS.map((i) => i.topic)))];

/** the article for an idea page: built from dummy paragraphs so every idea has a full read */
const HEADINGS = ["Why this matters", "How it could work", "What I would try first", "Where it could go wrong", "What I learned so far"];
const QUOTES = ["The best version of this is the one nobody notices.", "Make the thing quieter, then make it better.", "Small, finished and shipped beats big and imagined."];

export type Block = { t: "p" | "h2" | "quote" | "image"; text?: string };

export function articleFor(idea: Idea, pool: string[], at: number): Block[] {
  const p = (n: number) => ({ t: "p" as const, text: pool[(at + n) % pool.length] });
  return [
    { t: "p", text: idea.excerpt },
    p(0),
    { t: "image" },
    { t: "h2", text: HEADINGS[at % HEADINGS.length] },
    p(1),
    p(2),
    { t: "quote", text: QUOTES[at % QUOTES.length] },
    { t: "h2", text: HEADINGS[(at + 1) % HEADINGS.length] },
    p(3),
    p(4),
    { t: "h2", text: HEADINGS[(at + 2) % HEADINGS.length] },
    p(5),
    p(6),
  ];
}

/** related labels shown as pills above the title */
export const labelsFor = (idea: Idea) => [idea.topic, idea.status, ...(idea.featured ? ["Featured"] : ["Design"])];
