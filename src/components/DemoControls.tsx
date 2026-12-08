import type { Dispatch } from "react";
import { DEMO } from "../copy";
import { OUTCOMES, type Outcome } from "../run/scenario";
import type { RunEvent } from "../run/state";

/** Spec 5.10: below the job, labelled as not part of the proposal. */
export function DemoControls({
  outcome,
  dispatch,
  onReset,
}: {
  readonly outcome: Outcome;
  readonly dispatch: Dispatch<RunEvent>;
  readonly onReset: () => void;
}) {
  return (
    <section className="demo" aria-labelledby="demo-heading">
      <h2 id="demo-heading">{DEMO.heading}</h2>
      <p className="quiet small">{DEMO.note}</p>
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
      <button type="button" className="thread-button" onClick={onReset}>
        {DEMO.reset}
      </button>
    </section>
  );
}
