import type { Dispatch } from "react";
import { PAUSED } from "../copy";
import { SCENARIO } from "../run/scenario";
import type { RunEvent } from "../run/state";
import { useHandOff, useTakeFocus } from "./focus";
import { ArrowIcon } from "./icons";
import { Rich } from "./Rich";

interface PausedMessageProps {
  /** The limit the run paused at. */
  readonly limit: number;
  /**
   * While it waits for an answer: when the "Waiting since" line appeared,
   * or null before it does. Undefined once answered: the sentence stays,
   * the choices go.
   */
  readonly waitingSince?: number | null;
  readonly dispatch: Dispatch<RunEvent>;
}

/** Spec 5.8: paused at the limit, asking whether to go on. */
export function PausedMessage({
  limit,
  waitingSince,
  dispatch,
}: PausedMessageProps) {
  const handOff = useHandOff();
  return (
    <>
      <p>
        <Rich text={PAUSED.message(limit)} />
      </p>
      {waitingSince !== undefined && (
        <>
          <div className="actions">
            <ContinueButton limit={limit} dispatch={dispatch} />
            <button
              type="button"
              className="thread-button"
              onClick={() => {
                handOff("startAgain");
                dispatch({ type: "stop", at: Date.now() });
              }}
            >
              <ArrowIcon />
              {PAUSED.stopHere}
            </button>
          </div>
          <p className="quiet small">{PAUSED.waiting}</p>
          {waitingSince !== null && (
            <p className="quiet small" data-reveal="">
              {PAUSED.since(waitingSince)}
            </p>
          )}
        </>
      )}
    </>
  );
}

/** "Continue, up to 1,800": the first action after the run pauses. */
function ContinueButton({
  limit,
  dispatch,
}: {
  readonly limit: number;
  readonly dispatch: Dispatch<RunEvent>;
}) {
  const handOff = useHandOff();
  const ref = useTakeFocus<HTMLButtonElement>("afterRun");
  return (
    <button
      type="button"
      className="thread-button"
      ref={ref}
      onClick={() => {
        handOff("stop");
        dispatch({ type: "continue" });
      }}
    >
      <ArrowIcon />
      {PAUSED.continueTo(limit + SCENARIO.limitRun.finishEstimate.value)}
    </button>
  );
}
