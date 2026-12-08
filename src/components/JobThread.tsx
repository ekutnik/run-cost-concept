import type { Dispatch, RefObject } from "react";
import { announcement, ESTIMATING, JOB, onIt } from "../copy";
import {
  milestoneOf,
  pausedAtOf,
  type Run,
  type RunEvent,
  type RunStatus,
  type State,
} from "../run/state";
import { Composer } from "./Composer";
import { DoneMessage } from "./DoneMessage";
import { Estimate } from "./Estimate";
import { FocusHandoff } from "./focus";
import { Bubble, StatusLine, UserMessage, ViktorMessage } from "./Message";
import { PausedMessage } from "./PausedMessage";
import { DoneReceipt, FailedReceipt, StoppedReceipt } from "./Receipts";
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

/** The receipt line under Viktor's last message, once the run has ended. */
function Ending({
  run,
  dispatch,
}: {
  readonly run: Run;
  readonly dispatch: Dispatch<RunEvent>;
}) {
  switch (run.status) {
    case "stopped":
      return <StoppedReceipt run={run} dispatch={dispatch} />;
    case "done":
      return <DoneReceipt run={run} />;
    case "failed":
      return <FailedReceipt run={run} dispatch={dispatch} />;
    default:
      return null;
  }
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
  const ending = <Ending run={run} dispatch={dispatch} />;

  if (origin === "estimating") {
    return (
      <ViktorMessage footer={ending}>
        {run.status !== "stopped" && <StatusLine>{ESTIMATING}</StatusLine>}
      </ViktorMessage>
    );
  }
  const pausedAt = pausedAtOf(run);
  return (
    <ViktorMessage footer={ending}>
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
      {pausedAt !== null && (
        <Bubble>
          <PausedMessage
            limit={pausedAt}
            waitingSince={
              run.status === "paused" ? run.waitingSince : undefined
            }
            dispatch={dispatch}
          />
        </Bubble>
      )}
      {run.status === "done" && (
        <Bubble>
          <DoneMessage
            credits={run.credits}
            balanced={state.balanced}
            dispatch={dispatch}
          />
        </Bubble>
      )}
    </ViktorMessage>
  );
}

/** The job: its title, the thread, the live region and the composer. */
export function JobThread({
  state,
  dispatch,
  headingRef,
}: {
  readonly state: State;
  readonly dispatch: Dispatch<RunEvent>;
  /** The job heading: where focus goes after Reset. */
  readonly headingRef: RefObject<HTMLHeadingElement | null>;
}) {
  const milestone = milestoneOf(state.run);

  return (
    <FocusHandoff>
      <section
        className={isActive(state.run) ? "job job--active" : "job"}
        aria-labelledby="job-heading"
      >
        <h2
          id="job-heading"
          className="job-title"
          ref={headingRef}
          tabIndex={-1}
        >
          {JOB.title}
        </h2>
        <div className="thread">
          <UserMessage>{JOB.request}</UserMessage>
          <ViktorTurn state={state} dispatch={dispatch} />
        </div>
        <p className="visually-hidden" role="status">
          {milestone && announcement(milestone)}
        </p>
        <Composer
          run={state.run}
          balanced={state.balanced}
          dispatch={dispatch}
        />
      </section>
    </FocusHandoff>
  );
}
