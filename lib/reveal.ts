/**
 * one shared observer for card grids: a card eases in every time it enters the screen, from the side it enters.
 * Scrolling down they rise from below, scrolling back up they settle from above. Needs `.seen` styles on the card.
 */
let io: IntersectionObserver | null = null;

export function reveal(el: HTMLElement) {
  io ??= new IntersectionObserver(
    (entries) => {
      let n = 0;
      for (const e of entries) {
        const t = e.target as HTMLElement;
        if (e.isIntersecting) {
          t.style.transition = ""; // back to the stylesheet's fade
          t.style.transitionDelay = `${Math.min(n++, 4) * 60}ms`; // cards that arrive together follow each other
          t.classList.add("seen");
        } else {
          // off screen: rewind (nobody sees it) so it can play again, starting from the side it left by
          t.style.transition = "none"; // an instant reset: nothing fades out where nobody can see it, so no layer is kept busy off screen
          t.style.setProperty("--dy", e.boundingClientRect.top < 0 ? "-22px" : "22px");
          t.classList.remove("seen");
        }
      }
    },
    { rootMargin: "0px 0px -5% 0px" },
  );
  io.observe(el);
  return () => io?.unobserve(el);
}
