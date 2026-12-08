import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { initialState, reduce, type RunEvent, type State } from "./state";
import { PACE, schedule } from "./useRun";

/**
 * useRun without React: the reducer, plus schedule() re-run on every change
 * of run, which is what useRun's effect does. unmount() is the effect's
 * last cleanup.
 */
function mount(state: State = initialState(Date.now())) {
  let current = state;
  let cleanup = schedule(current.run, dispatch);
  function dispatch(event: RunEvent) {
    const next = reduce(current, event);
    if (next.run !== current.run) {
      cleanup();
      cleanup = schedule(next.run, dispatch);
    }
    current = next;
  }
  return {
    get state() {
      return current;
    },
    dispatch,
    unmount: () => {
      cleanup();
    },
  };
}

beforeEach(() => {
  vi.useFakeTimers({ now: 0 });
});

afterEach(() => {
  vi.useRealTimers();
});

/** Mounted, estimated, and started. */
function started() {
  const run = mount();
  vi.advanceTimersByTime(PACE.estimateMs);
  run.dispatch({ type: "start", at: Date.now() });
  return run;
}

describe("useRun's timers", () => {
  it("gives the estimate after 1.5 s, then waits with no timer", () => {
    const run = mount();
    vi.advanceTimersByTime(PACE.estimateMs - 1);
    expect(run.state.run.status).toBe("estimating");
    vi.advanceTimersByTime(1);
    expect(run.state.run.status).toBe("estimated");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("ticks the count up while running, one timer at a time", () => {
    const run = started();
    vi.advanceTimersByTime(PACE.tickMs);
    expect(run.state.run).toMatchObject({ status: "running", credits: 6 });
    vi.advanceTimersByTime(PACE.tickMs * 9);
    expect(run.state.run).toMatchObject({ credits: 60 });
    expect(vi.getTimerCount()).toBe(1);
  });

  it("finishes the real run at 524 in about 10 s, and stops ticking", () => {
    const run = started();
    vi.advanceTimersByTime(PACE.runMs);
    expect(run.state.run).toMatchObject({ status: "done", credits: 524 });
    expect(vi.getTimerCount()).toBe(0);
  });

  it("stops mid-step: the count freezes, then the run stops 0.6 s later", () => {
    const run = started();
    vi.advanceTimersByTime(PACE.tickMs * 4 + 50);
    run.dispatch({ type: "stop", at: Date.now() });
    vi.advanceTimersByTime(PACE.stoppingMs - 1);
    expect(run.state.run.status).toBe("stopping");
    vi.advanceTimersByTime(1);
    expect(run.state.run).toEqual({
      status: "stopped",
      after: "running",
      credits: 24,
      elapsedMs: PACE.tickMs * 4 + 50,
      pausedAt: null,
    });
    expect(vi.getTimerCount()).toBe(0);
  });

  it("pauses at the limit with no tick left, then notes the wait after 10 s", () => {
    const run = mount();
    run.dispatch({ type: "setOutcome", outcome: "limit" });
    vi.advanceTimersByTime(PACE.estimateMs);
    run.dispatch({ type: "start", at: Date.now() });
    while (run.state.run.status === "running") {
      vi.advanceTimersByTime(PACE.tickMs);
    }
    expect(run.state.run).toMatchObject({ status: "paused", credits: 1_500 });
    const pausedAt = Date.now();
    vi.advanceTimersByTime(PACE.waitNoticeMs - 1);
    expect(run.state.run).toMatchObject({ credits: 1_500, waitingSince: null });
    vi.advanceTimersByTime(1);
    expect(run.state.run).toMatchObject({
      waitingSince: pausedAt + PACE.waitNoticeMs,
    });
    expect(vi.getTimerCount()).toBe(0);
  });

  it("clears the tick on reset and only works the estimate out again", () => {
    const run = started();
    vi.advanceTimersByTime(PACE.tickMs * 3);
    run.dispatch({ type: "reset", at: Date.now() });
    expect(vi.getTimerCount()).toBe(1);
    vi.advanceTimersByTime(PACE.estimateMs);
    expect(run.state.run.status).toBe("estimated");
  });

  it("leaves no timer behind on unmount, in any active state", () => {
    const estimating = mount();
    estimating.unmount();
    expect(vi.getTimerCount()).toBe(0);

    const running = started();
    vi.advanceTimersByTime(PACE.tickMs * 2);
    running.unmount();
    expect(vi.getTimerCount()).toBe(0);

    const stopping = started();
    stopping.dispatch({ type: "stop", at: Date.now() });
    stopping.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
