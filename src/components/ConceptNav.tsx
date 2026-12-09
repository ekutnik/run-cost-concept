import { NAV } from "../terms/copy";
import type { View } from "../view";

/**
 * Spec v2 5.1: the two concepts, under the banner, in the order they were
 * made: v1, then v2. Not sticky.
 */
export function ConceptNav({ current }: { readonly current: View }) {
  const links = [
    { view: "cost", ...NAV.cost },
    { view: "terms", ...NAV.terms },
  ] as const;
  return (
    <nav className="concepts" aria-label={NAV.label}>
      {links.map(({ view, label, tag }) => (
        <a
          key={view}
          href={`#${view}`}
          aria-current={view === current ? "page" : undefined}
        >
          {label} <span className="concept-tag">{tag}</span>
        </a>
      ))}
    </nav>
  );
}
