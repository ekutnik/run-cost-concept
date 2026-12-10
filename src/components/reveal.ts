import { useEffect, useRef, type RefObject } from "react";

/** Space kept between a revealed message and the composer or the ceiling. */
const MARGIN = 16;

/**
 * How far below the composer's top edge a new message may start and still
 * count as following on from what was in view: the thread's widest gap.
 */
const FOLLOWS_ON = 32;

/** What a new message must stay between, as CSS selectors. */
export interface Bounds {
  /** The sticky composer (or the dock it sits in): the bottom edge. */
  readonly floor: string;
  /** The sticky banner or header: the top edge. */
  readonly ceiling: string;
}

/**
 * Spec section 7: new messages are never hidden. After each render, finds
 * Viktor's messages and receipt lines (marked `data-reveal`; a message the
 * person sent, `data-reveal="sent"`) that weren't
 * there before. If they aren't fully visible above the composer, scrolls
 * just enough to show them, as chat apps do. Never scrolls for anything
 * else: not for what is there when the page opens, not when the composer is
 * off screen, and not when the person has scrolled up away from the end of
 * the thread.
 */
export function useRevealNew(
  containerRef: RefObject<HTMLElement | null>,
  bounds: Bounds,
) {
  const seenRef = useRef<WeakSet<Element> | null>(null);
  useEffect(() => {
    const container = containerRef.current;
    if (container === null) return;
    const marked = [...container.querySelectorAll("[data-reveal]")];
    if (seenRef.current === null) {
      seenRef.current = new WeakSet(marked);
      return;
    }
    const seen = seenRef.current;
    const added = marked.filter((element) => !seen.has(element));
    for (const element of added) seen.add(element);
    if (added.length > 0) reveal(added, bounds);
  });
}

/**
 * The bottom edge of the ceiling, plus the margin kept under it. A sticky
 * ceiling counts where it sits once stuck: before the page scrolls, it may
 * still be further down (the terms header under the panel at 360px).
 */
function ceilingOf(bounds: Bounds): number {
  const ceiling = document.querySelector(bounds.ceiling);
  if (ceiling === null) return MARGIN;
  const box = ceiling.getBoundingClientRect();
  const style = getComputedStyle(ceiling);
  const bottom =
    style.position === "sticky"
      ? parseFloat(style.top) + box.height
      : box.bottom;
  return bottom + MARGIN;
}

function reveal(added: readonly Element[], bounds: Bounds) {
  const composer = document.querySelector(bounds.floor);
  if (composer === null) return;
  const floor = composer.getBoundingClientRect().top;
  // The composer is below the screen: the person is reading something else.
  if (floor >= window.innerHeight) return;

  const boxes = added.map((element) => element.getBoundingClientRect());
  const top = Math.min(...boxes.map((box) => box.top));
  const bottom = Math.max(...boxes.map((box) => box.bottom));
  // The new message doesn't follow on from what's in view: the person has
  // scrolled up, and the page stays where they put it. Unless they just
  // sent it from the message box: then the end of the thread is theirs.
  const sent = added.some(
    (element) => element.getAttribute("data-reveal") === "sent",
  );
  if (!sent && top > floor + FOLLOWS_ON) return;

  // Just enough to show the bottom, but never past the new message's top.
  const by = Math.min(bottom + MARGIN - floor, top - ceilingOf(bounds));
  if (by > 0) scrollPageBy(by);
}

/**
 * Brings `element` into view with its top just under the ceiling, unless it
 * is already wholly between the ceiling and the floor.
 */
export function showUnder(element: Element, bounds: Bounds) {
  const box = element.getBoundingClientRect();
  const ceiling = ceilingOf(bounds);
  const floor =
    document.querySelector(bounds.floor)?.getBoundingClientRect().top ??
    window.innerHeight;
  if (box.top >= ceiling && box.bottom <= floor) return;
  scrollPageBy(box.top - ceiling);
}

/** Scrolls the page, smoothly unless reduced motion is on. */
function scrollPageBy(by: number) {
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollBy({ top: by, behavior: still ? "instant" : "smooth" });
}
