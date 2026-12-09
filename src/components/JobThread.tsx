import { useRef, type Dispatch } from "react";
import { announcement, ESTIMATING, JOB, onIt } from "../copy";
import {
  hasEnded,
  milestoneOf,
  pausedAtOf,
  type Run,
  type RunEvent,
  type RunStatus,
  type State,
} from "../run/state";
import { Composer } from "./Composer";
import { DemoControls } from "./DemoControls";
import { DoneMessage } from "./DoneMessage";
import { Estimate } from "./Estimate";
import { FocusHandoff } from "./focus";
import { Bubble, StatusLine, UserMessage, ViktorMessage } from "./Message";
import { PausedMessage } from "./PausedMessage";
import { useRevealNew } from "./reveal";
import { DoneReceipt, FailedReceipt, StoppedReceipt } from "./Receipts";
import { isActive } from "./RunStrip";

/** New messages stay between the banner and the composer. */
const COST_BOUNDS = { floor: ".composer-dock", ceiling: ".banner" } as const;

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

/**
 * The job: its title, the thread, the live region, the composer and, under
 * it, the demo controls.
 */
export function JobThread({
  state,
  dispatch,
}: {
  readonly state: State;
  readonly dispatch: Dispatch<RunEvent>;
}) {
  const milestone = milestoneOf(state.run);
  // Spec section 7: after Run again, focus goes to the job heading.
  const headingRef = useRef<HTMLHeadingElement>(null);
  // Spec section 7: new messages are never hidden.
  const jobRef = useRef<HTMLElement>(null);
  useRevealNew(jobRef, COST_BOUNDS);

  return (
    <FocusHandoff>
      <section
        ref={jobRef}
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
        <div className="composer-area">
          <Composer
            run={state.run}
            balanced={state.balanced}
            sendNote={state.sendNote}
            dispatch={dispatch}
          />
          <DemoControls
            outcome={state.outcome}
            ended={hasEnded(state.run)}
            dispatch={dispatch}
            onRunAgain={() => {
              dispatch({ type: "reset", at: Date.now() });
              headingRef.current?.focus();
            }}
          />
        </div>
      </section>
    </FocusHandoff>
  );
}
