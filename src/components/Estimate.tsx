import { useId, useState, type Dispatch } from "react";
import { ESTIMATE } from "../copy";
import { formatCredits } from "../format";
import { LIMITS } from "../run/scenario";
import type { RunEvent } from "../run/state";
import { useHandOff, useTakeFocus } from "./focus";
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
  const handOff = useHandOff();
  const start = () => {
    handOff("stop");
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
            <StartButton onClick={start} />
            <button
              type="button"
              className="thread-button"
              onClick={() => {
                handOff("declinedStart");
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
            <StartTextButton onClick={start} />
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

/** Start, with the green check, in Viktor's in-thread pattern. */
function StartButton({ onClick }: { readonly onClick: () => void }) {
  const ref = useTakeFocus<HTMLButtonElement>("start");
  return (
    <button type="button" className="thread-button" ref={ref} onClick={onClick}>
      <CheckIcon />
      {ESTIMATE.start}
    </button>
  );
}

/** Start as a text button, after Not now. */
function StartTextButton({ onClick }: { readonly onClick: () => void }) {
  const ref = useTakeFocus<HTMLButtonElement>("declinedStart");
  return (
    <button type="button" className="text-button" ref={ref} onClick={onClick}>
      {ESTIMATE.start}
    </button>
  );
}
