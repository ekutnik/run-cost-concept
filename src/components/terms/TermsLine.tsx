import type { Ref } from "react";
import { LINE } from "../../terms/copy";
import { answerTo, type TermsState } from "../../terms/state";
import { ChevronRightIcon } from "../icons";

/** A part of the line that changed: ink on lavender for a moment. */
const CHANGED = "terms-part terms-part--changed";

/**
 * Spec v2 5.3: the terms on one line under the job's title. It opens Job
 * details. The unsettled part is the only part in colour. A part Eva just
 * changed is highlighted once: it mounts anew, so its animation runs. When
 * the concept opens, the whole line is highlighted once, to show where the
 * proposal is; never after Start again.
 */
export function TermsLine({
  state,
  ref,
  onOpen,
}: {
  readonly state: TermsState;
  readonly ref: Ref<HTMLButtonElement>;
  readonly onOpen: () => void;
}) {
  const friday = answerTo(state, "friday");
  const limit = answerTo(state, "limit");
  // Nothing has changed since the concept opened. The class goes with the
  // first change, so a part that mounts later doesn't play it.
  const opening = state.restarts === 0 && state.said.length === 0;
  return (
    <button
      type="button"
      className={opening ? "terms-line terms-line--opening" : "terms-line"}
      aria-haspopup="dialog"
      ref={ref}
      onClick={onOpen}
    >
      <span className="terms-parts">
        <span className="visually-hidden">{LINE.prefix}</span>
        {friday === undefined ? (
          <span className="terms-part unsettled">{LINE.schedule.open}</span>
        ) : (
          <span key={friday.answer} className={CHANGED}>
            {LINE.schedule[friday.answer]}
          </span>
        )}
        {/* Each separator travels with the part after it. */}
        <span className="terms-part">
          {LINE.separator}
          {LINE.asking}
        </span>
        {limit === undefined ? (
          <span className="terms-part">
            {LINE.separator}
            {LINE.credits}
          </span>
        ) : (
          <span className="terms-part">
            {LINE.separator}
            <span className={CHANGED}>{LINE.limit}</span>
          </span>
        )}
      </span>
      <ChevronRightIcon />
    </button>
  );
}
