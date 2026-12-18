/** dummy posts for the Posts page: swap for real writing later. `h` is the card's height ÷ width, so the wall has a Pinterest rhythm */
export type Post = {
  slug: string;
  title: string;
  category: "Design" | "Product" | "Code" | "Craft" | "Life";
  date: string;
  read: number;
  excerpt: string;
  h: number;
  tags: string[];
};

export const CATEGORIES = ["All", "Design", "Product", "Code", "Craft", "Life"] as const;

/** paragraphs the detail view draws from (dummy copy) */
export const BODY = [
  "Most of the work happens before anyone opens a design tool. You sit with the problem long enough that the first sketch feels less like an idea and more like a conclusion. I used to rush this part. Now it is the part I protect the most.",
  "A good constraint is a gift. When the screen is small, the network is slow and the user is distracted, every element has to earn its place. Whatever survives that edit is usually the thing people remember.",
  "I keep a folder of things that made me stop for a second: a hinge that clicks, a receipt that is well set, a loading state that made me smile. None of it is software, and all of it ends up in the software.",
  "Motion is not decoration. It is the cheapest way to tell someone where they are, where they came from and what just changed. When it is right nobody mentions it, and when it is wrong everybody feels it.",
  "We shipped it on a Friday, which you should never do, and then spent the weekend watching the numbers. What surprised me was not the graph. It was the three messages from people who said it felt calmer.",
  "Taste is a habit, not a gift. You build it by looking at a lot of good work, copying it badly, and slowly noticing why your copy feels off. The gap between the two is the whole education.",
  "The honest version of this story has more dead ends than wins. I am writing it down anyway, because the dead ends taught me more than the wins did and nobody ever publishes them.",
];

const P = (
  slug: string, title: string, category: Post["category"], date: string, read: number, h: number, excerpt: string, tags: string[],
): Post => ({ slug, title, category, date, read, h, excerpt, tags });

export const POSTS: Post[] = [
  P("quiet-interfaces", "Designing quiet interfaces", "Design", "Nov 28, 2026", 6, 1.35, "Why the best screens say less, and how to edit until only the useful words are left.", ["ux", "editing"]),
  P("rasengan-grains", "Building a rasengan out of 12,000 grains", "Code", "Nov 14, 2026", 9, 0.95, "A particle ball that spins, opens and settles into a headline, in about two seconds.", ["canvas", "motion"]),
  P("first-ten-seconds", "The first ten seconds of a product", "Product", "Nov 02, 2026", 5, 1.55, "Onboarding is a first date. Here is what I cut, and what I was wrong to cut.", ["onboarding"]),
  P("grid-is-a-promise", "A grid is a promise", "Design", "Oct 21, 2026", 4, 0.8, "Break it on purpose, but know which promise you are breaking.", ["layout"]),
  P("slow-mornings", "Slow mornings, faster work", "Life", "Oct 12, 2026", 3, 1.1, "What changed when the laptop stayed closed until nine.", ["habits"]),
  P("magnetic-field", "Painting a magnetic field with code", "Code", "Oct 03, 2026", 8, 1.45, "Dipole maths, golden-angle lines and a lot of purple dust.", ["canvas", "maths"]),
  P("kerning-by-hand", "Kerning by hand, once", "Craft", "Sep 26, 2026", 4, 0.85, "A weekend spent spacing one headline taught me more than a year of presets.", ["type"]),
  P("saying-no", "Saying no to the roadmap", "Product", "Sep 18, 2026", 7, 1.2, "Four features I killed and the one metric that rewarded me for it.", ["strategy"]),
  P("dark-mode-lies", "Dark mode is not inverted light mode", "Design", "Sep 09, 2026", 6, 1.6, "Contrast, glow and why pure black is a trap.", ["color", "systems"]),
  P("hinge-sound", "The sound a good hinge makes", "Craft", "Sep 01, 2026", 3, 1.0, "Notes on physical interfaces that software keeps trying to copy.", ["objects"]),
  P("scroll-is-a-timeline", "Scroll is a timeline", "Code", "Aug 22, 2026", 10, 0.9, "Pinning, easing and keeping 60 frames while the page tells a story.", ["scroll", "perf"]),
  P("empty-states", "Empty states are a first impression", "Product", "Aug 14, 2026", 4, 1.3, "Nothing here yet. Everything here, actually.", ["ux"]),
  P("walk-notes", "Notes from a long walk", "Life", "Aug 05, 2026", 5, 1.5, "Eleven kilometres, no podcast, one good idea about names.", ["thinking"]),
  P("tokens-not-hex", "Tokens, not hex codes", "Design", "Jul 27, 2026", 7, 0.75, "How one purple became a system that survived three rebrands.", ["systems"]),
  P("reduce-motion", "Respecting reduced motion without giving up on motion", "Code", "Jul 19, 2026", 6, 1.15, "Same story, told with less movement.", ["a11y", "motion"]),
  P("paper-before-pixels", "Paper before pixels", "Craft", "Jul 10, 2026", 3, 1.4, "Why every project of mine starts on a cheap notebook.", ["sketching"]),
  P("pricing-page", "The pricing page nobody redesigns", "Product", "Jul 01, 2026", 8, 0.95, "It is the most read page and the least loved. A teardown.", ["growth"]),
  P("one-font", "One typeface is enough", "Design", "Jun 22, 2026", 5, 1.25, "Weight, size and space can carry a whole brand.", ["type", "brand"]),
  P("cold-start", "Cold start: shaving a second off first load", "Code", "Jun 13, 2026", 11, 1.7, "Fonts, canvases and the order things wake up in.", ["perf", "next.js"]),
  P("feedback-loops", "Feedback loops that do not hurt", "Product", "Jun 04, 2026", 6, 0.8, "How a weekly crit became the best hour of the team's week.", ["teams"]),
  P("analog-weekend", "An analogue weekend", "Life", "May 25, 2026", 4, 1.05, "Film camera, paper maps, a worse phone. Better days.", ["habits"]),
  P("micro-interactions", "Micro-interactions that earn their keep", "Design", "May 16, 2026", 7, 1.5, "A like button, a toggle and a pull to refresh, taken apart.", ["motion", "ux"]),
  P("lenis-notes", "Smooth scroll without the sickness", "Code", "May 07, 2026", 9, 1.0, "Lerp, inertia and when to just let the browser scroll.", ["scroll"]),
  P("color-in-the-dark", "Choosing colour in the dark", "Craft", "Apr 28, 2026", 4, 1.35, "Neon is easy. Neon that does not tire your eyes is the craft.", ["color"]),
  P("jobs-to-be-done", "Jobs to be done, minus the jargon", "Product", "Apr 19, 2026", 6, 0.85, "A plain-language way to ask what people are really hiring you for.", ["research"]),
  P("designing-for-thumbs", "Designing for thumbs", "Design", "Apr 10, 2026", 5, 1.6, "Reach zones, safe areas and the menu that finally fit.", ["mobile"]),
  P("burnout-notes", "What burnout taught me about scope", "Life", "Apr 01, 2026", 8, 1.2, "Smaller projects, finished, beat bigger ones, imagined.", ["health"]),
  P("shader-doodles", "Shader doodles", "Code", "Mar 23, 2026", 3, 0.9, "Tiny experiments I never shipped and still think about.", ["webgl"]),
  P("letterpress", "What letterpress taught me about pressure", "Craft", "Mar 14, 2026", 5, 1.45, "Deep impressions, slow decisions.", ["print", "type"]),
  P("north-star", "A north star you can actually see", "Product", "Mar 05, 2026", 6, 1.1, "One number, one sentence, one wall to stick it on.", ["strategy"]),
  P("design-debt", "Design debt, paid weekly", "Design", "Feb 24, 2026", 7, 0.8, "Ten small fixes on Fridays beat one rewrite in Q4.", ["systems"]),
  P("night-shift", "Night shift: working when the city sleeps", "Life", "Feb 15, 2026", 4, 1.3, "Quiet, strange and surprisingly productive.", ["habits"]),
];
