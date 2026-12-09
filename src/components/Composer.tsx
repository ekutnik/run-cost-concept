import type { Dispatch } from "react";
import { COMPOSER } from "../copy";
import type { Run, RunEvent } from "../run/state";
import { ComposerShell, sendOnEnter } from "./ComposerShell";
import { isActive, RunStrip } from "./RunStrip";

/**
 * Spec 5.4: Viktor's composer, sticky at the bottom of the job. While a run
 * is active its top edge carries the strip and the meter. Typing is allowed;
 * sending isn't part of the concept, and the line under the box says so
 * (spec 5.10).
 */
export function Composer({
  run,
  balanced,
  sendNote,
  dispatch,
}: {
  readonly run: Run;
  /** The job uses Balanced: the model label says so (spec 5.6). */
  readonly balanced: boolean;
  /** Send was pressed: show the line under the box. */
  readonly sendNote: boolean;
  readonly dispatch: Dispatch<RunEvent>;
}) {
  const send = () => {
    dispatch({ type: "send" });
  };
  return (
    <ComposerShell
      top={isActive(run) && <RunStrip run={run} dispatch={dispatch} />}
      model={balanced ? COMPOSER.balancedModel : COMPOSER.model}
      note={sendNote ? COMPOSER.unavailable : null}
      onSend={send}
    >
      <textarea
        aria-label={COMPOSER.placeholder}
        placeholder={COMPOSER.placeholder}
        rows={1}
        onChange={() => {
          dispatch({ type: "typed" });
        }}
        onKeyDown={sendOnEnter(send)}
      />
    </ComposerShell>
  );
}
