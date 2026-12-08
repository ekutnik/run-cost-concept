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
import { UserMessage, ViktorMessage } from "./Message";
import { Receipt } from "./Receipt";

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
        onClick={() => {
          dispatch({ type: "retry", at: Date.now() });
        }}
      >
        {STOPPED.startAgain}
      </button>
    </Receipt>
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
  const { run } = state;
  const origin = originOf(run);
  const receipt = run.status === "stopped" && (
    <StoppedReceipt run={run} dispatch={dispatch} />
  );
  const milestone = milestoneOf(run);

  return (
    <section className="job" aria-labelledby="job-heading">
      <h2 id="job-heading" className="job-title">
        {JOB.title}
      </h2>
      <div className="thread">
        <UserMessage>{JOB.request}</UserMessage>
        {origin === "estimating" && (
          <ViktorMessage
            status={run.status === "stopped" ? undefined : ESTIMATING}
            footer={receipt}
          />
        )}
        {origin !== "estimating" && (
          <ViktorMessage>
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
          </ViktorMessage>
        )}
        {origin !== "estimating" && origin !== "estimated" && (
          <ViktorMessage footer={receipt}>
            <p>{onIt(state.limit)}</p>
          </ViktorMessage>
        )}
      </div>
      <p className="visually-hidden" role="status">
        {milestone && announcement(milestone)}
      </p>
      <Composer run={run} dispatch={dispatch} />
    </section>
  );
}
