// Classic Macintosh arrow cursor, one character per pixel (B = black, W = white)
const BITMAP = [
  "B..........",
  "BB.........",
  "BWB........",
  "BWWB.......",
  "BWWWB......",
  "BWWWWB.....",
  "BWWWWWB....",
  "BWWWWWWB...",
  "BWWWWWWWB..",
  "BWWWWWWWWB.",
  "BWWWWWBBBBB",
  "BWWBWWB....",
  "BWB.BWWB...",
  "BB..BWWB...",
  "B....BWWB..",
  ".....BWWB..",
  "......BB...",
];

export const PIXEL = 1.5; // screen px per bitmap pixel
export const WIDTH = BITMAP[0].length;
export const HEIGHT = BITMAP.length;

// Merge horizontal runs of pixels matching `test` into one SVG path
function toPath(test: (c: string) => boolean, bitmap: string[] = BITMAP) {
  let d = "";
  bitmap.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (!test(row[x])) {
        x++;
        continue;
      }
      const start = x;
      while (x < row.length && test(row[x])) x++;
      d += `M${start} ${y}h${x - start}v1h-${x - start}z`;
    }
  });
  return d;
}

export const OUTLINE_PATH = toPath((c) => c === "B");
export const FILL_PATH = toPath((c) => c === "W");
export const SILHOUETTE_PATH = toPath((c) => c !== ".");

// pointing hand, shown over links and buttons. the fingertip is the hotspot
const HAND = [
  ".....BB.........",
  "....BWWB........",
  "....BWWB........",
  "....BWWB........",
  "....BWWBBB......",
  "....BWWBWWBBB...",
  ".BB.BWWBWWBWWB..",
  "BWWBBWWWWWWBWWB.",
  "BWWWBWWWWWWWWWB.",
  ".BWWWWWWWWWWWWB.",
  "..BWWWWWWWWWWWB.",
  "..BWWWWWWWWWWWB.",
  "...BWWWWWWWWWB..",
  "...BWWWWWWWWWB..",
  "....BWWWWWWWB...",
  "....BBBBBBBBB...",
];
export const HAND_WIDTH = HAND[0].length;
export const HAND_HEIGHT = HAND.length;
export const HAND_HOT_X = 5.5; // bitmap px from the left edge to the fingertip
export const HAND_OUTLINE_PATH = toPath((c) => c === "B", HAND);
export const HAND_FILL_PATH = toPath((c) => c === "W", HAND);
export const HAND_SILHOUETTE_PATH = toPath((c) => c !== ".", HAND);
