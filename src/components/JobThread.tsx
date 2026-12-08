import type { Dispatch } from "react";
import { announcement, ESTIMATING, JOB, onIt, STOPPED } from "../copy";
import {
  milestoneOf,
  type Run,
  type RunEvent,
  type RunStatus,
  type State,
} from "../run/state";
import { Composer } from "./Composer";
import { Estimate } from "./Estimate";
import { FocusHandoff, useHandOff, useTakeFocus } from "./focus";
import { Bubble, StatusLine, UserMessage, ViktorMessage } from "./Message";
import { Receipt } from "./Receipt";
import { isActive } from "./RunStrip";

/** Where a run is, counting a stop by what it stopped. */
function originOf(run: Run): RunStatus {
  switch (run.status) {
    case "stopping":
      return run.from.status;
    case "stopped":
      return run.after;
    default:
      return run.status;
  }
}

function StoppedReceipt({
  run,
  dispatch,
}: {
  readonly run: Extract<Run, { status: "stopped" }>;
  readonly dispatch: Dispatch<RunEvent>;
}) {
  const handOff = useHandOff();
  const startAgain = useTakeFocus<HTMLButtonElement>("startAgain");
  const atLimit = run.after === "paused";
  return (
    <Receipt
      lead={
        atLimit
          ? STOPPED.atLimit(run.credits)
          : STOPPED.afterRun(run.elapsedMs, run.credits)
      }
      detail={atLimit ? STOPPED.nothingWritten : STOPPED.nothingTouched}
    >
      <button
        type="button"
        className="text-button"
        ref={startAgain}
        onClick={() => {
          // Back to working out the estimate (Stop) or to the estimate (Start).
          handOff(run.after === "estimating" ? "stop" : "start");
          dispatch({ type: "retry", at: Date.now() });
        }}
      >
        {STOPPED.startAgain}
      </button>
    </Receipt>
  );
}

/** Viktor's turn: the status line, or the estimate and what follows it. */
function ViktorTurn({
  state,
  dispatch,
}: {
  readonly state: State;
  readonly dispatch: Dispatch<RunEvent>;
}) {
  const { run } = state;
  const origin = originOf(run);
  const receipt = run.status === "stopped" && (
    <StoppedReceipt run={run} dispatch={dispatch} />
  );

  if (origin === "estimating") {
    return (
      <ViktorMessage footer={receipt}>
        {run.status !== "stopped" && <StatusLine>{ESTIMATING}</StatusLine>}
      </ViktorMessage>
    );
  }
  return (
    <ViktorMessage footer={receipt}>
      <Bubble>
        <Estimate
          limit={state.limit}
          stage={
            run.status === "estimated"
              ? run.declined
                ? "declined"
                : "deciding"
              : "started"
          }
          dispatch={dispatch}
        />
      </Bubble>
      {origin !== "estimated" && (
        <Bubble>
          <p>{onIt(state.limit)}</p>
        </Bubble>
      )}
    </ViktorMessage>
  );
}

/** The job: its title, the thread, the live region and the composer. */
export function JobThread({
  state,
  dispatch,
}: {
  readonly state: State;
  readonly dispatch: Dispatch<RunEvent>;
}) {
  const milestone = milestoneOf(state.run);

  return (
    <FocusHandoff>
      <section
        className={isActive(state.run) ? "job job--active" : "job"}
        aria-labelledby="job-heading"
      >
        <h2 id="job-heading" className="job-title">
          {JOB.title}
        </h2>
        <div className="thread">
          <UserMessage>{JOB.request}</UserMessage>
          <ViktorTurn state={state} dispatch={dispatch} />
        </div>
        <p className="visually-hidden" role="status">
          {milestone && announcement(milestone)}
        </p>
        <Composer run={state.run} dispatch={dispatch} />
      </section>
    </FocusHandoff>
  );
}
