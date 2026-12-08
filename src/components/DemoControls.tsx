import type { Dispatch } from "react";
import { DEMO } from "../copy";
import { OUTCOMES, type Outcome } from "../run/scenario";
import type { RunEvent } from "../run/state";

/**
 * Spec 5.10: a compact bar under the composer, labelled as not part of the
 * proposal. Once a run has ended it says what to do next.
 */
export function DemoControls({
  outcome,
  ended,
  dispatch,
  onRunAgain,
}: {
  readonly outcome: Outcome;
  /** A run has ended: show the cue. */
  readonly ended: boolean;
  readonly dispatch: Dispatch<RunEvent>;
  readonly onRunAgain: () => void;
}) {
  return (
    <section className="demo" aria-labelledby="demo-heading">
      {ended && <p className="demo-cue">{DEMO.cue}</p>}
      <div className="demo-head">
        <h2 id="demo-heading">{DEMO.heading}</h2>
        <p className="quiet small">{DEMO.note}</p>
      </div>
      <div className="demo-row">
        <fieldset>
          <legend>{DEMO.legend}</legend>
          {OUTCOMES.map((value) => (
            <label key={value} className="radio">
              <input
                type="radio"
                name="outcome"
                value={value}
                checked={outcome === value}
                onChange={() => {
                  dispatch({ type: "setOutcome", outcome: value });
                }}
              />
              {DEMO.outcomes[value]}
            </label>
          ))}
        </fieldset>
        <button type="button" className="thread-button" onClick={onRunAgain}>
          {DEMO.runAgain}
        </button>
      </div>
    </section>
  );
}
