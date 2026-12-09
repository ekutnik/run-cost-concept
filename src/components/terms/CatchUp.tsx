import { CATCH_UP } from "../../terms/copy";
import type { Question } from "../../terms/state";

/**
 * Spec v2 5.7: Viktor's Catch up chip, while a question is open. It goes to
 * the first open question.
 */
export function CatchUp({
  open,
  onGo,
}: {
  readonly open: readonly Question[];
  readonly onGo: (question: Question) => void;
}) {
  const [first] = open;
  if (first === undefined) return null;
  return (
    <button
      type="button"
      className="catch-up"
      aria-label={CATCH_UP.name(open.length)}
      onClick={() => {
        onGo(first);
      }}
    >
      {CATCH_UP.label} <span className="quiet">{open.length}</span>
    </button>
  );
}
