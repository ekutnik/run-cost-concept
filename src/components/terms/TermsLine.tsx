import type { Ref } from "react";
import { LINE } from "../../terms/copy";
import { answerTo, type TermsState } from "../../terms/state";
import { ChevronRightIcon } from "../icons";

/**
 * Spec v2 5.3: the terms on one line under the job's title. It opens Job
 * details. The unsettled part is the only part in colour.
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
  return (
    <button
      type="button"
      className="terms-line"
      aria-haspopup="dialog"
      ref={ref}
      onClick={onOpen}
    >
      <span className="terms-parts">
        <span className="visually-hidden">{LINE.prefix}</span>
        {friday === undefined ? (
          <span className="terms-part unsettled">{LINE.schedule.open}</span>
        ) : (
          <span className="terms-part">{LINE.schedule[friday.answer]}</span>
        )}
        {/* Each separator travels with the part after it. */}
        <span className="terms-part">
          {LINE.separator}
          {LINE.asking}
        </span>
        <span className="terms-part">
          {LINE.separator}
          {LINE.credits}
        </span>
      </span>
      <ChevronRightIcon />
    </button>
  );
}
