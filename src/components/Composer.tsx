import type { Dispatch } from "react";
import { COMPOSER } from "../copy";
import type { Run, RunEvent } from "../run/state";
import { ChevronIcon, SendIcon } from "./icons";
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
  return (
    <div className="composer-dock">
      <div className="composer">
        {isActive(run) && <RunStrip run={run} dispatch={dispatch} />}
        <div className="composer-input">
          <textarea
            aria-label={COMPOSER.placeholder}
            placeholder={COMPOSER.placeholder}
            rows={1}
            onChange={() => {
              dispatch({ type: "typed" });
            }}
            onKeyDown={(event) => {
              if (
                event.key !== "Enter" ||
                event.shiftKey ||
                event.nativeEvent.isComposing
              )
                return;
              event.preventDefault();
              dispatch({ type: "send" });
            }}
          />
          <div className="composer-row">
            <span className="model" title={COMPOSER.notInConcept}>
              {balanced ? COMPOSER.balancedModel : COMPOSER.model}
              <ChevronIcon />
            </span>
            <button
              type="button"
              className="send"
              aria-label={COMPOSER.send}
              aria-disabled="true"
              title={COMPOSER.notInConcept}
              onClick={() => {
                dispatch({ type: "send" });
              }}
            >
              <SendIcon />
            </button>
          </div>
        </div>
      </div>
      {/* Always in the page, so the line is announced when it appears. */}
      <p className="send-note quiet small" aria-live="polite">
        {sendNote && COMPOSER.unavailable}
      </p>
    </div>
  );
}
