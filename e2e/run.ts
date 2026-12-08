import type { Page } from "@playwright/test";

/** Opens the page on a fake clock, so the scripted run moves only when told. */
export async function open(page: Page): Promise<void> {
  await page.clock.install();
  await page.goto("./");
}

/**
 * Moves the fake clock on. In 100 ms steps, the length of one tick: each
 * timer is set after React renders the state before it.
 */
export async function advance(page: Page, ms: number): Promise<void> {
  for (let done = 0; done < ms; done += 100) {
    await page.clock.runFor(Math.min(100, ms - done));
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
