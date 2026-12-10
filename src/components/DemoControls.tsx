import type { Dispatch } from "react";
import { DEMO } from "../copy";
import { OUTCOMES, type Outcome } from "../run/scenario";
import type { RunEvent } from "../run/state";

/**
 * Spec 5.10: a two-row bar under the composer, labelled as not part of the
 * proposal. Once a run has ended, the cue takes the note's place and says
 * what to do next, so the bar never grows.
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
      <div className="demo-head">
        <h2 id="demo-heading">{DEMO.heading}</h2>
        {ended ? (
          <p className="demo-cue small">{DEMO.cue}</p>
        ) : (
          <p className="quiet small">{DEMO.note}</p>
        )}
      </div>
      <div className="demo-row">
        <fieldset>
          <legend className="visually-hidden">{DEMO.legend}</legend>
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
