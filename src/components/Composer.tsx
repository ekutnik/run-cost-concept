import type { Dispatch } from "react";
import { COMPOSER } from "../copy";
import type { Run, RunEvent } from "../run/state";
import { ChevronIcon, SendIcon } from "./icons";
import { isActive, RunStrip } from "./RunStrip";

/**
 * Spec 5.4: Viktor's composer, sticky at the bottom of the job. While a run
 * is active its top edge carries the strip and the meter.
 */
export function Composer({
  run,
  balanced,
  dispatch,
}: {
  readonly run: Run;
  /** The job uses Balanced: the model label says so (spec 5.6). */
  readonly balanced: boolean;
  readonly dispatch: Dispatch<RunEvent>;
}) {
  return (
    <div className="composer-dock">
      <div className="composer">
        {isActive(run) && <RunStrip run={run} dispatch={dispatch} />}
        <div className="composer-input">
          <textarea
            aria-label={COMPOSER.placeholder}
            placeholder={COMPOSER.placeholder}
            rows={1}
          />
          <div className="composer-row">
            <span className="model">
              {balanced ? COMPOSER.balancedModel : COMPOSER.model}
              <ChevronIcon />
            </span>
            <button
              type="button"
              className="send"
              aria-label={COMPOSER.send}
              aria-disabled="true"
              title={COMPOSER.sendNote}
            >
              <SendIcon />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
