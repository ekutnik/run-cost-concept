import { useEffect, useReducer, type Dispatch } from "react";
import {
  finalCredits,
  initialState,
  reduce,
  type Run,
  type RunEvent,
  type State,
} from "./state";

/** Demo pacing: the scripted run is faster than real time (spec 5.10). */
export const PACE = {
  /** Working out the estimate (spec 5.2). */
  estimateMs: 1_500,
  /** "Stopping…" before the run is stopped (spec 5.5). */
  stoppingMs: 600,
  /** How long a paused run waits before "Waiting since" (spec 5.8). */
  waitNoticeMs: 10_000,
  /** One count update. */
  tickMs: 100,
  /** About how long any run takes to reach its end. */
  runMs: 10_000,
} as const;

const TICKS_PER_RUN = PACE.runMs / PACE.tickMs;

/**
 * The one timer the run needs in its current state, as events. Returns the
 * cleanup that clears it. Runs again on every change of run, so a timer
 * never outlives the state it was set for.
 */
export function schedule(
  run: Run,
  dispatch: Dispatch<RunEvent>,
  now: () => number = Date.now,
): () => void {
  const after = (ms: number, event: () => RunEvent) => {
    const timer = setTimeout(() => {
      dispatch(event());
    }, ms);
    return () => {
      clearTimeout(timer);
    };
  };

  switch (run.status) {
    case "estimating":
      return after(PACE.estimateMs, () => ({ type: "estimateReady" }));
    case "running":
      return after(PACE.tickMs, () => ({
        type: "tick",
        credits: Math.ceil(finalCredits(run) / TICKS_PER_RUN),
      }));
    case "stopping":
      return after(PACE.stoppingMs, () => ({ type: "stopped" }));
    case "paused":
      if (run.waitingSince === null) {
        return after(PACE.waitNoticeMs, () => ({
          type: "stillWaiting",
          at: now(),
        }));
      }
      return noTimer;
    case "estimated":
    case "stopped":
    case "done":
    case "failed":
      return noTimer;
  }
}

function noTimer() {
  // Nothing scheduled, nothing to clear.
}

/** The run's state, and the dispatch that changes it. Owns every timer. */
export function useRun(): [State, Dispatch<RunEvent>] {
  const [state, dispatch] = useReducer(reduce, undefined, () =>
    initialState(Date.now()),
  );
  useEffect(() => schedule(state.run, dispatch), [state.run]);
  return [state, dispatch];
}
