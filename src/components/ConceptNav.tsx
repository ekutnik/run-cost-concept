import { NAV } from "../terms/copy";
import type { View } from "../view";

/** Spec v2 5.1: the two concepts, under the banner. Not sticky. */
export function ConceptNav({ current }: { readonly current: View }) {
  const links = [
    { view: "terms", ...NAV.terms },
    { view: "cost", ...NAV.cost },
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
