import type { Page } from "@playwright/test";

/** The demo's start: 8 Dec 2026, 00:48, local time. */
const START = new Date(2026, 11, 8, 0, 48, 0).getTime();

/**
 * Opens the page on a paused fake clock, so the scripted run moves only
 * when told. (An installed clock otherwise keeps running at real speed.)
 */
export async function open(page: Page): Promise<void> {
  await page.addInitScript(() => {
    Object.assign(window, {
      realTimers: { setTimeout, clearTimeout, setInterval, clearInterval },
    });
  });
  await page.clock.install({ time: START });
  await page.clock.pauseAt(START + 1_000);
  await page.goto("./");
}

/** The timer functions the fake clock replaces and axe waits on. */
const TIMERS = ["setTimeout", "clearTimeout", "setInterval", "clearInterval"];

/**
 * Runs `work` with the page's real timers in place of the paused fake ones,
 * for tools such as axe that wait on timers of their own. The run's own
 * timers were set on the fake clock, so they stay where they are.
 */
export async function withRealTimers<T>(
  page: Page,
  work: () => Promise<T>,
): Promise<T> {
  const swap = () =>
    page.evaluate((names) => {
      const scope = window as unknown as Record<string, unknown>;
      const saved = scope.realTimers as Record<string, unknown>;
      for (const name of names) {
        [scope[name], saved[name]] = [saved[name], scope[name]];
      }
    }, TIMERS);
  await swap();
  try {
    return await work();
  } finally {
    await swap();
  }
}

/**
 * Lets React render and run its effects. React schedules both on real-time
 * tasks (MessageChannel), which the fake clock does not move; a few
 * round trips through the same queue let them run first.
 */
async function settle(page: Page): Promise<void> {
  await page.evaluate(async () => {
    for (let trip = 0; trip < 3; trip++) {
      await new Promise((resolve) => {
        const channel = new MessageChannel();
        channel.port1.onmessage = resolve;
        channel.port2.postMessage(null);
      });
    }
  });
}

/**
 * Moves the fake clock on, in 100 ms steps, the length of one tick: each
 * timer is set after React renders the state before it, so every step
 * waits for that.
 */
export async function advance(page: Page, ms: number): Promise<void> {
  for (let done = 0; done < ms; done += 100) {
    await page.clock.runFor(Math.min(100, ms - done));
    await settle(page);
  }
}

/** Opens the page and waits out the estimate (1.5 s). */
export async function estimated(page: Page): Promise<void> {
  await open(page);
  await advance(page, 1_600);
}

/** Opens the page, starts the run and lets it count for `ms`. */
export async function running(page: Page, ms = 3_000): Promise<void> {
  await estimated(page);
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await advance(page, ms);
}

/** The demo controls' cue once a run has ended (spec 5.10). */
export const CUE = "That's one ending. Choose another and run again.";

/** The demo controls' labels for each ending. */
export const ENDING = {
  under: "Under the estimate (what really happened)",
  over: "Over the estimate",
  limit: "Reaches the limit",
  fails: "Fails",
} as const;

/** Opens the page, picks the ending, starts, and runs for `ms` (to its end by default). */
export async function ending(
  page: Page,
  which: keyof typeof ENDING,
  ms = 11_000,
): Promise<void> {
  await open(page);
  await page.getByRole("radio", { name: ENDING[which] }).check();
  await advance(page, 1_600);
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await advance(page, ms);
}
