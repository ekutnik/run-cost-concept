import { describe, expect, it } from "vitest";
import { SCENARIO, type Outcome } from "./scenario";
import {
  hasEnded,
  initialState,
  milestoneOf,
  reduce,
  type Run,
  type RunEvent,
  type RunStatus,
  type State,
} from "./state";

const T0 = 1_000_000;

/** Feeds events through the reducer, from a fresh state at T0. */
function play(events: readonly RunEvent[], from = initialState(T0)): State {
  return events.reduce(reduce, from);
}

const ready: RunEvent = { type: "estimateReady" };
const start: RunEvent = { type: "start", at: T0 + 2_000 };
const tick = (credits: number): RunEvent => ({ type: "tick", credits });
const outcome = (value: Outcome): RunEvent => ({
  type: "setOutcome",
  outcome: value,
});

/** A run of the given outcome, started and ticked to `credits`. */
function running(value: Outcome, credits = 100): State {
  return play([outcome(value), ready, start, tick(credits)]);
}

/** A run that has reached the 1,500 limit and paused. */
const paused = () => play([tick(SCENARIO.ceiling.value)], running("limit", 0));

/** One state of each status, to check every illegal event against. */
const SAMPLES: Readonly<Record<RunStatus, () => State>> = {
  estimating: () => initialState(T0),
  estimated: () => play([ready]),
  running: () => running("under"),
  paused,
  stopping: () => play([{ type: "stop", at: T0 + 5_000 }], running("under")),
  stopped: () =>
    play(
      [{ type: "stop", at: T0 + 5_000 }, { type: "stopped" }],
      running("under"),
    ),
  done: () => play([tick(10_000)], running("under")),
  failed: () => play([tick(10_000)], running("fails")),
};

describe("estimating", () => {
  it("starts with the real ending, Viktor's ceiling and no run", () => {
    expect(initialState(T0)).toEqual({
      outcome: "under",
      limit: 1_500,
      balanced: false,
      sendNote: false,
      run: { status: "estimating", startedAt: T0 },
    });
  });

  it("gives the estimate when it is ready", () => {
    expect(play([ready]).run).toEqual({ status: "estimated", declined: false });
  });

  it("stops before the estimate, spending nothing", () => {
    const state = play([{ type: "stop", at: T0 + 800 }, { type: "stopped" }]);
    expect(state.run).toEqual({
      status: "stopped",
      after: "estimating",
      credits: 0,
      elapsedMs: 800,
      pausedAt: null,
    });
  });
});

describe("estimated", () => {
  it("takes a new limit from the options", () => {
    expect(play([ready, { type: "setLimit", limit: 2_000 }]).limit).toBe(2_000);
  });

  it("ignores a limit that is not an option", () => {
    expect(play([ready, { type: "setLimit", limit: 1_750 }]).limit).toBe(1_500);
  });

  it("records Not now, and can still start", () => {
    const declined = play([ready, { type: "decline" }]);
    expect(declined.run).toEqual({ status: "estimated", declined: true });
    expect(reduce(declined, start).run.status).toBe("running");
  });

  it("starts at zero, with the outcome and limit chosen", () => {
    const state = play([
      outcome("over"),
      ready,
      { type: "setLimit", limit: 1_200 },
      start,
    ]);
    expect(state.run).toEqual({
      status: "running",
      outcome: "over",
      limit: 1_200,
      credits: 0,
      startedAt: T0 + 2_000,
      pastLimit: null,
    });
  });
});

describe("running", () => {
  it("counts up on each tick", () => {
    const state = play([tick(50)], running("under", 100));
    expect(state.run).toMatchObject({ status: "running", credits: 150 });
  });

  it("ignores a tick that adds nothing", () => {
    const state = running("under");
    expect(reduce(state, tick(0))).toBe(state);
  });

  it("ends under the estimate at the real 524", () => {
    expect(play([tick(1_000)], running("under")).run).toEqual({
      status: "done",
      outcome: "under",
      credits: 524,
      pastLimit: null,
    });
  });

  it("ends over the estimate at 1,340, under the default limit", () => {
    expect(play([tick(5_000)], running("over")).run).toMatchObject({
      status: "done",
      credits: 1_340,
    });
  });

  it("fails at 210", () => {
    expect(play([tick(1_000)], running("fails")).run).toEqual({
      status: "failed",
      credits: 210,
    });
  });

  it("pauses at the limit, never past it", () => {
    expect(paused().run).toEqual({
      status: "paused",
      outcome: "limit",
      limit: 1_500,
      credits: 1_500,
      startedAt: T0 + 2_000,
      pastLimit: null,
      waitingSince: null,
    });
  });

  it("pauses any run that reaches the limit, even one that would end over it", () => {
    const state = play([
      outcome("over"),
      ready,
      { type: "setLimit", limit: 1_200 },
      start,
      tick(5_000),
    ]);
    expect(state.run).toMatchObject({ status: "paused", credits: 1_200 });
  });

  it("pauses the limit run at whichever limit was chosen", () => {
    const state = play([
      outcome("limit"),
      ready,
      { type: "setLimit", limit: 2_000 },
      start,
      tick(5_000),
    ]);
    expect(state.run).toMatchObject({ status: "paused", credits: 2_000 });
  });

  it("stops, keeping what was spent and when", () => {
    const state = play(
      [{ type: "stop", at: T0 + 6_000 }],
      running("under", 412),
    );
    expect(state.run).toMatchObject({ status: "stopping", elapsedMs: 4_000 });
    expect(reduce(state, { type: "stopped" }).run).toEqual({
      status: "stopped",
      after: "running",
      credits: 412,
      elapsedMs: 4_000,
      pausedAt: null,
    });
  });

  it("keeps the outcome it started with when the demo choice changes", () => {
    const state = play([outcome("fails"), tick(1_000)], running("under"));
    expect(state.outcome).toBe("fails");
    expect(state.run).toMatchObject({ status: "done", credits: 524 });
  });
});

describe("paused", () => {
  it("continues up to 300 more, and finishes at 1,760", () => {
    const resumed = reduce(paused(), { type: "continue" });
    expect(resumed.run).toMatchObject({
      status: "running",
      limit: 1_800,
      credits: 1_500,
      pastLimit: 1_500,
    });
    expect(reduce(resumed, tick(1_000)).run).toEqual({
      status: "done",
      outcome: "limit",
      credits: 1_760,
      pastLimit: 1_500,
    });
  });

  it("finishes the over run after Continue, at 1,340", () => {
    const state = play([
      outcome("over"),
      ready,
      { type: "setLimit", limit: 1_200 },
      start,
      tick(5_000),
      { type: "continue" },
      tick(5_000),
    ]);
    expect(state.run).toEqual({
      status: "done",
      outcome: "over",
      credits: 1_340,
      pastLimit: 1_200,
    });
  });

  it("notes once when it started waiting", () => {
    const waiting = reduce(paused(), { type: "stillWaiting", at: T0 + 20_000 });
    expect(waiting.run).toMatchObject({ waitingSince: T0 + 20_000 });
    expect(reduce(waiting, { type: "stillWaiting", at: T0 + 30_000 })).toBe(
      waiting,
    );
  });

  it("stops here, at the limit", () => {
    const state = play(
      [{ type: "stop", at: T0 + 9_000 }, { type: "stopped" }],
      paused(),
    );
    expect(state.run).toMatchObject({
      status: "stopped",
      after: "paused",
      credits: 1_500,
      pausedAt: 1_500,
    });
  });

  it("remembers the pause when a run let past it is stopped", () => {
    const state = play(
      [
        { type: "continue" },
        tick(100),
        { type: "stop", at: T0 + 9_000 },
        { type: "stopped" },
      ],
      paused(),
    );
    expect(state.run).toMatchObject({
      status: "stopped",
      after: "running",
      credits: 1_600,
      pausedAt: 1_500,
    });
  });
});

describe("after the run", () => {
  it("starts again from the estimate, with the same settings", () => {
    const stopped = play([{ type: "setLimit", limit: 2_000 }], play([ready]));
    const again = play(
      [
        start,
        { type: "stop", at: T0 + 3_000 },
        { type: "stopped" },
        { type: "retry", at: T0 + 4_000 },
      ],
      stopped,
    );
    expect(again).toEqual({
      outcome: "under",
      limit: 2_000,
      balanced: false,
      sendNote: false,
      run: { status: "estimated", declined: false },
    });
  });

  it("works the estimate out again if Stop came before it", () => {
    const state = play([
      { type: "stop", at: T0 + 500 },
      { type: "stopped" },
      { type: "retry", at: T0 + 4_000 },
    ]);
    expect(state.run).toEqual({ status: "estimating", startedAt: T0 + 4_000 });
  });

  it("tries again after a failure, from the estimate", () => {
    expect(reduce(SAMPLES.failed(), { type: "retry", at: T0 }).run).toEqual({
      status: "estimated",
      declined: false,
    });
  });
});

describe("Balanced", () => {
  it("is chosen on a finished run, once", () => {
    const done = SAMPLES.done();
    const balanced = reduce(done, { type: "useBalanced" });
    expect(balanced.balanced).toBe(true);
    expect(reduce(balanced, { type: "useBalanced" })).toBe(balanced);
  });

  it.each(
    (Object.keys(SAMPLES) as RunStatus[]).filter((status) => status !== "done"),
  )("is not offered while %s", (status) => {
    const state = SAMPLES[status]();
    expect(reduce(state, { type: "useBalanced" })).toBe(state);
  });

  it("stays for the next run, and goes on reset", () => {
    const balanced = reduce(SAMPLES.done(), { type: "useBalanced" });
    const again = play([{ type: "setLimit", limit: 1_200 }], balanced);
    expect(again.balanced).toBe(true);
    expect(reduce(balanced, { type: "reset", at: T0 }).balanced).toBe(false);
  });
});

describe("reset", () => {
  it.each(Object.entries(SAMPLES))(
    "from %s, goes back to estimating with the default limit and the same ending",
    (_, sample) => {
      const state = play(
        [outcome("limit"), { type: "setLimit", limit: 2_000 }],
        sample(),
      );
      expect(reduce(state, { type: "reset", at: T0 + 50_000 })).toEqual({
        outcome: "limit",
        limit: 1_500,
        balanced: false,
        sendNote: false,
        run: { status: "estimating", startedAt: T0 + 50_000 },
      });
    },
  );
});

describe("hasEnded", () => {
  it.each(Object.entries(SAMPLES))("%s", (status, sample) => {
    expect(hasEnded(sample().run)).toBe(
      ["done", "stopped", "failed"].includes(status),
    );
  });
});

describe("the send note", () => {
  const send: RunEvent = { type: "send" };
  const typed: RunEvent = { type: "typed" };

  it.each(Object.entries(SAMPLES))(
    "appears on Send in %s, leaving the run alone",
    (_, sample) => {
      const state = sample();
      const sent = reduce(state, send);
      expect(sent.sendNote).toBe(true);
      expect(sent.run).toBe(state.run);
      expect(reduce(sent, send)).toBe(sent);
    },
  );

  it("goes on the next keystroke", () => {
    const sent = play([send]);
    expect(reduce(sent, typed).sendNote).toBe(false);
    const quiet = initialState(T0);
    expect(reduce(quiet, typed)).toBe(quiet);
  });

  it("goes when a run starts, and stays through other changes", () => {
    const sent = play([ready, send]);
    expect(reduce(sent, start).sendNote).toBe(false);
    expect(
      play([tick(50)], { ...running("under"), sendNote: true }).sendNote,
    ).toBe(true);
  });

  it("goes on Run again", () => {
    expect(play([send, { type: "reset", at: T0 }]).sendNote).toBe(false);
  });
});

describe("illegal events change nothing", () => {
  const LEGAL: Readonly<Record<RunStatus, readonly RunEvent["type"][]>> = {
    estimating: ["estimateReady", "stop"],
    estimated: ["setLimit", "decline", "start"],
    running: ["tick", "stop"],
    paused: ["continue", "stillWaiting", "stop"],
    stopping: ["stopped"],
    stopped: ["retry"],
    done: [],
    failed: ["retry"],
  };
  const EVERY: readonly RunEvent[] = [
    ready,
    { type: "setLimit", limit: 1_200 },
    { type: "decline" },
    start,
    tick(10),
    { type: "stop", at: T0 },
    { type: "stopped" },
    { type: "continue" },
    { type: "stillWaiting", at: T0 },
    { type: "retry", at: T0 },
  ];

  for (const [status, sample] of Object.entries(SAMPLES) as [
    RunStatus,
    () => State,
  ][]) {
    const illegal = EVERY.filter(
      (event) => !LEGAL[status].includes(event.type),
    );
    it.each(illegal.map((event) => [event.type, event] as const))(
      `${status} ignores %s`,
      (_, event) => {
        const state = sample();
        expect(state.run.status).toBe(status);
        expect(reduce(state, event)).toBe(state);
      },
    );
  }

  it("Not now twice is the same as once", () => {
    const declined = play([ready, { type: "decline" }]);
    expect(reduce(declined, { type: "decline" })).toBe(declined);
  });
});

describe("milestones", () => {
  const announced = (run: Run) => milestoneOf(run);

  it("announces nothing before the run", () => {
    expect(announced(initialState(T0).run)).toBeNull();
    expect(announced(play([ready]).run)).toBeNull();
  });

  it("announces the start, then passing the estimate", () => {
    expect(announced(running("over", 1_200).run)).toEqual({ kind: "started" });
    expect(announced(running("over", 1_201).run)).toEqual({
      kind: "pastEstimate",
    });
  });

  it("keeps the last milestone while stopping", () => {
    expect(announced(SAMPLES.stopping().run)).toEqual({ kind: "started" });
  });

  it("announces the pause with its count, the end and a stop", () => {
    expect(announced(paused().run)).toEqual({ kind: "paused", credits: 1_500 });
    expect(announced(SAMPLES.done().run)).toEqual({ kind: "done" });
    expect(announced(SAMPLES.stopped().run)).toEqual({ kind: "stopped" });
  });

  it("announces a failure", () => {
    expect(announced(SAMPLES.failed().run)).toEqual({ kind: "failed" });
  });
});
