import { useId, useState, type Dispatch } from "react";
import { ESTIMATE } from "../copy";
import { formatCredits } from "../format";
import { LIMITS } from "../run/scenario";
import type { RunEvent } from "../run/state";
import { CheckIcon } from "./icons";

interface EstimateProps {
  readonly limit: number;
  /** "deciding": Start / Not now; "declined": Not now was pressed; "started": the run is under way or over. */
  readonly stage: "deciding" | "declined" | "started";
  readonly dispatch: Dispatch<RunEvent>;
}

/** Spec 5.3: the estimate is a sentence, with the limit set inside it. */
export function Estimate({ limit, stage, dispatch }: EstimateProps) {
  const [open, setOpen] = useState(false);
  const reasoningId = useId();
  const start = () => {
    dispatch({ type: "start", at: Date.now() });
  };

  return (
    <>
      <p>
        {ESTIMATE.lead}
        <strong>{ESTIMATE.range}</strong>
        {ESTIMATE.balance}
        {stage === "started" ? (
          <strong>{formatCredits(limit)}</strong>
        ) : (
          <select
            className="inline-select"
            aria-label={ESTIMATE.pauseAt}
            value={limit}
            onChange={(event) => {
              dispatch({ type: "setLimit", limit: Number(event.target.value) });
            }}
          >
            {LIMITS.map((option) => (
              <option key={option} value={option}>
                {formatCredits(option)}
              </option>
            ))}
          </select>
        )}
        {ESTIMATE.end}
      </p>
      <div className="actions">
        {stage === "deciding" && (
          <>
            <button type="button" className="thread-button" onClick={start}>
              <CheckIcon />
              {ESTIMATE.start}
            </button>
            <button
              type="button"
              className="thread-button"
              onClick={() => {
                dispatch({ type: "decline" });
              }}
            >
              {ESTIMATE.notNow}
            </button>
          </>
        )}
        {stage === "declined" && (
          <>
            <span className="quiet">{ESTIMATE.declined}</span>
            <button type="button" className="text-button" onClick={start}>
              {ESTIMATE.start}
            </button>
          </>
        )}
        <button
          type="button"
          className="text-button disclosure"
          aria-expanded={open}
          aria-controls={reasoningId}
          onClick={() => {
            setOpen(!open);
          }}
        >
          {ESTIMATE.how}
        </button>
      </div>
      <p id={reasoningId} hidden={!open}>
        {ESTIMATE.reasoning}
      </p>
    </>
  );
}
