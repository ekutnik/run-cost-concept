import { DEFAULT_LIMIT, LIMITS, SCENARIO, type Outcome } from "./scenario";

/**
 * The run, as a discriminated union (spec section 5):
 * estimating → estimated → running → (stopping → stopped) | done
 * | paused → (running | stopped) | failed.
 * The reducer below is the only place it changes.
 */

interface Estimating {
  readonly status: "estimating";
  readonly startedAt: number;
}

interface Estimated {
  readonly status: "estimated";
  /** "Not now" was pressed: nothing started, nothing spent. */
  readonly declined: boolean;
}

/** What a run in progress knows, running or paused. */
interface Progress {
  readonly outcome: Outcome;
  /** "Pause at": the count at which the run pauses and asks. */
  readonly limit: number;
  readonly credits: number;
  readonly startedAt: number;
  /** The limit the run was let past, after Continue; null before. */
  readonly pastLimit: number | null;
}

interface Running extends Progress {
  readonly status: "running";
}

interface Paused extends Progress {
  readonly status: "paused";
  /** When the "still waiting" line appeared; null until it does. */
  readonly waitingSince: number | null;
}

interface Stopping {
  readonly status: "stopping";
  /** What Stop was pressed on, still shown while it stops. */
  readonly from: Estimating | Running | Paused;
  readonly elapsedMs: number;
}

interface Stopped {
  readonly status: "stopped";
  readonly after: Stopping["from"]["status"];
  readonly credits: number;
  readonly elapsedMs: number;
  /** The limit the run paused at on the way, if it did. */
  readonly pausedAt: number | null;
}

interface Done {
  readonly status: "done";
  readonly outcome: Outcome;
  readonly credits: number;
  readonly pastLimit: number | null;
}

interface Failed {
  readonly status: "failed";
  readonly credits: number;
}

export type Run =
  | Estimating
  | Estimated
  | Running
  | Paused
  | Stopping
  | Stopped
  | Done
  | Failed;

export type RunStatus = Run["status"];

export interface State {
  /** How the next run ends: the demo controls' choice. */
  readonly outcome: Outcome;
  /** "Pause at", as chosen in the estimate. */
  readonly limit: number;
  /** The job uses the Balanced preset, chosen on a receipt (spec 5.6). */
  readonly balanced: boolean;
  /** Send was pressed: say it isn't part of the concept (spec 5.10). */
  readonly sendNote: boolean;
  readonly run: Run;
}

/** `at` is a clock reading in ms (Date.now()), taken where the event happens. */
export type RunEvent =
  | { readonly type: "estimateReady" }
  | { readonly type: "setLimit"; readonly limit: number }
  | { readonly type: "decline" }
  | { readonly type: "start"; readonly at: number }
  | { readonly type: "tick"; readonly credits: number }
  | { readonly type: "stop"; readonly at: number }
  | { readonly type: "stopped" }
  | { readonly type: "continue" }
  | { readonly type: "stillWaiting"; readonly at: number }
  | { readonly type: "retry"; readonly at: number }
  | { readonly type: "setOutcome"; readonly outcome: Outcome }
  | { readonly type: "useBalanced" }
  /** Send, or Enter in the message box. */
  | { readonly type: "send" }
  /** Anything typed in the message box. */
  | { readonly type: "typed" }
  | { readonly type: "reset"; readonly at: number };

export function initialState(at: number): State {
  return {
    outcome: "under",
    limit: DEFAULT_LIMIT,
    balanced: false,
    sendNote: false,
    run: { status: "estimating", startedAt: at },
  };
}

/** The count at which a run in progress ends, if no limit stops it first. */
export function finalCredits(progress: Progress): number {
  switch (progress.outcome) {
    case "under":
      return SCENARIO.underRun.total.value;
    case "over":
      return SCENARIO.overRun.total.value;
    case "fails":
      return SCENARIO.failedRun.total.value;
    case "limit":
      return (
        (progress.pastLimit ?? progress.limit) +
        SCENARIO.limitRun.finishPastLimit.value
      );
  }
}

/** The limit a run paused at, if it has (spec 5.8). */
export function pausedAtOf(run: Run): number | null {
  switch (run.status) {
    case "paused":
      return run.credits;
    case "running":
    case "done":
      return run.pastLimit;
    case "stopping":
      return pausedAtOf(run.from);
    case "stopped":
      return run.pausedAt;
    case "estimating":
    case "estimated":
    case "failed":
      return null;
  }
}

/** The run has ended: done, stopped or failed (spec 5.10's cue). */
export function hasEnded(run: Run): boolean {
  return (
    run.status === "done" || run.status === "stopped" || run.status === "failed"
  );
}

/** Credits spent so far, in any state. */
export function creditsOf(run: Run): number {
  switch (run.status) {
    case "estimating":
    case "estimated":
      return 0;
    case "stopping":
      return creditsOf(run.from);
    default:
      return run.credits;
  }
}

function tick(run: Running, credits: number): Run {
  const count = run.credits + credits;
  const end = finalCredits(run);
  // The limit always wins: any run pauses when it reaches it.
  if (run.limit < end && count >= run.limit) {
    return { ...run, status: "paused", credits: run.limit, waitingSince: null };
  }
  if (count < end) return { ...run, credits: count };
  if (run.outcome === "fails") return { status: "failed", credits: end };
  return {
    status: "done",
    outcome: run.outcome,
    credits: end,
    pastLimit: run.pastLimit,
  };
}

function stop(run: Estimating | Running | Paused, at: number): Stopping {
  return { status: "stopping", from: run, elapsedMs: at - run.startedAt };
}

function next(state: State, event: RunEvent): Run {
  const { run } = state;
  switch (event.type) {
    case "estimateReady":
      return run.status === "estimating"
        ? { status: "estimated", declined: false }
        : run;
    case "decline":
      return run.status === "estimated" && !run.declined
        ? { ...run, declined: true }
        : run;
    case "start":
      return run.status === "estimated"
        ? {
            status: "running",
            outcome: state.outcome,
            limit: state.limit,
            credits: 0,
            startedAt: event.at,
            pastLimit: null,
          }
        : run;
    case "tick":
      return run.status === "running" && event.credits > 0
        ? tick(run, event.credits)
        : run;
    case "stop":
      return run.status === "estimating" ||
        run.status === "running" ||
        run.status === "paused"
        ? stop(run, event.at)
        : run;
    case "stopped":
      return run.status === "stopping"
        ? {
            status: "stopped",
            after: run.from.status,
            credits: creditsOf(run.from),
            elapsedMs: run.elapsedMs,
            pausedAt: pausedAtOf(run.from),
          }
        : run;
    case "continue":
      return run.status === "paused"
        ? {
            status: "running",
            outcome: run.outcome,
            limit: run.limit + SCENARIO.limitRun.finishEstimate.value,
            credits: run.credits,
            startedAt: run.startedAt,
            pastLimit: run.limit,
          }
        : run;
    case "stillWaiting":
      return run.status === "paused" && run.waitingSince === null
        ? { ...run, waitingSince: event.at }
        : run;
    case "retry":
      // Back to the estimate with the same settings, or, if Stop came
      // before there was one, back to working it out.
      if (run.status === "stopped" && run.after === "estimating") {
        return { status: "estimating", startedAt: event.at };
      }
      return run.status === "stopped" || run.status === "failed"
        ? { status: "estimated", declined: false }
        : run;
    case "setLimit":
    case "setOutcome":
    case "useBalanced":
    case "send":
    case "typed":
    case "reset":
      return run;
  }
}

export function reduce(state: State, event: RunEvent): State {
  switch (event.type) {
    case "setLimit":
      return state.run.status === "estimated" && LIMITS.includes(event.limit)
        ? { ...state, limit: event.limit }
        : state;
    case "setOutcome":
      return { ...state, outcome: event.outcome };
    case "useBalanced":
      return state.run.status === "done" && !state.balanced
        ? { ...state, balanced: true }
        : state;
    case "send":
      return state.sendNote ? state : { ...state, sendNote: true };
    case "typed":
      return state.sendNote ? { ...state, sendNote: false } : state;
    case "reset":
      return { ...initialState(event.at), outcome: state.outcome };
    default: {
      const run = next(state, event);
      if (run === state.run) return state;
      // The send note goes when a run starts.
      return event.type === "start"
        ? { ...state, run, sendNote: false }
        : { ...state, run };
    }
  }
}

/** The moments the live region announces (spec 5.4); never every tick. */
export type Milestone =
  | {
      readonly kind: "started" | "pastEstimate" | "done" | "stopped" | "failed";
    }
  | { readonly kind: "paused"; readonly credits: number };

export function milestoneOf(run: Run): Milestone | null {
  switch (run.status) {
    case "running":
      return {
        kind:
          run.credits > SCENARIO.estimate.high.value
            ? "pastEstimate"
            : "started",
      };
    case "stopping":
      return milestoneOf(run.from);
    case "paused":
      return { kind: "paused", credits: run.credits };
    case "done":
      return { kind: "done" };
    case "stopped":
      return { kind: "stopped" };
    case "failed":
      return { kind: "failed" };
    case "estimating":
    case "estimated":
      return null;
  }
}
