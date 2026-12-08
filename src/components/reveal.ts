import { useEffect, useRef, type RefObject } from "react";

/** Space kept between a revealed message and the composer or the banner. */
const MARGIN = 16;

/**
 * How far below the composer's top edge a new message may start and still
 * count as following on from what was in view: the thread's widest gap.
 */
const FOLLOWS_ON = 32;

/**
 * Spec section 7: new messages are never hidden. After each render, finds
 * Viktor's messages and receipt lines (marked `data-reveal`) that weren't
 * there before. If they aren't fully visible above the composer, scrolls
 * just enough to show them, as chat apps do. Never scrolls for anything
 * else: not when the composer is off screen, and not when the person has
 * scrolled up away from the end of the thread.
 */
export function useRevealNew(containerRef: RefObject<HTMLElement | null>) {
  const seenRef = useRef(new WeakSet<Element>());
  useEffect(() => {
    const container = containerRef.current;
    if (container === null) return;
    const added = [...container.querySelectorAll("[data-reveal]")].filter(
      (element) => !seenRef.current.has(element),
    );
    for (const element of added) seenRef.current.add(element);
    if (added.length > 0) reveal(container, added);
  });
}

function reveal(container: HTMLElement, added: readonly Element[]) {
  const composer = container.querySelector(".composer-dock");
  if (composer === null) return;
  const floor = composer.getBoundingClientRect().top;
  // The composer is below the screen: the person is reading something else.
  if (floor >= window.innerHeight) return;

  const boxes = added.map((element) => element.getBoundingClientRect());
  const top = Math.min(...boxes.map((box) => box.top));
  const bottom = Math.max(...boxes.map((box) => box.bottom));
  // The new message doesn't follow on from what's in view: the person has
  // scrolled up, and the page stays where they put it.
  if (top > floor + FOLLOWS_ON) return;

  const banner = document.querySelector(".banner");
  const ceiling = (banner?.getBoundingClientRect().bottom ?? 0) + MARGIN;
  // Just enough to show the bottom, but never past the new message's top.
  const by = Math.min(bottom + MARGIN - floor, top - ceiling);
  if (by <= 0) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollBy({ top: by, behavior: still ? "instant" : "smooth" });
}
