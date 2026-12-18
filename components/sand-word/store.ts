import type { Field } from "./particles";

// the finished word, shared with the grain flight: where every grain rests, and the canvas those positions are measured from
export const wordStore: { field: Field | null; canvas: HTMLCanvasElement | null; ready: boolean } = {
  field: null,
  canvas: null,
  ready: false,
};
