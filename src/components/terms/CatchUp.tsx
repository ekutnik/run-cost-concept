import { CATCH_UP } from "../../terms/copy";
import type { Question } from "../../terms/state";

/**
 * Spec v2 5.7: Viktor's Catch up chip, while a question is open. Each click
 * goes to the next open question, round again.
 */
export function CatchUp({
  open,
  next,
  onGo,
}: {
  /** How many questions are open. */
  readonly open: number;
  /** Where the next click goes. */
  readonly next: Question | undefined;
  readonly onGo: (question: Question) => void;
}) {
  if (next === undefined) return null;
  return (
    <button
      type="button"
      className="catch-up"
      aria-label={CATCH_UP.name(open)}
      onClick={() => {
        onGo(next);
      }}
    >
      {CATCH_UP.label} <span className="quiet">{open}</span>
    </button>
  );
}
