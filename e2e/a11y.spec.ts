import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import {
  advance,
  ending,
  estimated,
  open,
  running,
  withRealTimers,
} from "./run";
import { detailsOpened, line, openTerms } from "./terms";

async function expectNoViolations(page: Page) {
  const { violations } = await withRealTimers(page, () =>
    new AxeBuilder({ page }).analyze(),
  );
  expect(violations).toEqual([]);
}

/** Every state this build can reach, and how to get there. */
const STATES: Record<string, (page: Page) => Promise<void>> = {
  estimating: open,
  estimated,
  "the reasoning open": async (page) => {
    await estimated(page);
    await page.getByRole("button", { name: "How I worked this out" }).click();
  },
  "not now": async (page) => {
    await estimated(page);
    await page.getByRole("button", { name: "Not now" }).click();
  },
  running: (page) => running(page),
  stopping: async (page) => {
    await running(page);
    await page.getByRole("button", { name: "Stop" }).click();
  },
  stopped: async (page) => {
    await running(page);
    await page.getByRole("button", { name: "Stop" }).click();
    await advance(page, 700);
  },
  "stopped before the estimate": async (page) => {
    await open(page);
    await page.getByRole("button", { name: "Stop" }).click();
    await advance(page, 700);
  },
  "done under, Details open": async (page) => {
    await ending(page, "under");
    await page.getByRole("button", { name: "Details" }).click();
  },
  "done, Balanced chosen": async (page) => {
    await ending(page, "under");
    await page
      .getByRole("button", { name: "Use Balanced for this job" })
      .click();
  },
  "done over": (page) => ending(page, "over", 12_000),
  paused: (page) => ending(page, "limit"),
  "paused, waiting": (page) => ending(page, "limit", 22_000),
  "done past the limit": async (page) => {
    await ending(page, "limit");
    await page.getByRole("button", { name: /^Continue/ }).click();
    await advance(page, 3_000);
  },
  "stopped at the limit": async (page) => {
    await ending(page, "limit");
    await page.getByRole("button", { name: "Stop here" }).click();
    await advance(page, 700);
  },
  failed: (page) => ending(page, "fails"),
  "the send note shown": async (page) => {
    await estimated(page);
    await page.getByRole("button", { name: "Send" }).click({ force: true });
  },
  "after Run again": async (page) => {
    await running(page);
    await page.getByRole("button", { name: "Run again" }).click();
  },
};

for (const width of [360, 1280]) {
  for (const [name, reach] of Object.entries(STATES)) {
    test(`axe finds nothing at ${String(width)}px: ${name}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await reach(page);
      await expectNoViolations(page);
    });
  }
}

/** The terms concept's states (spec v2), and how to get there. */
const TERMS_STATES: Record<string, (page: Page) => Promise<void>> = {
  "terms: opening": (page) => openTerms(page),
  "terms: Job details open": async (page) => {
    await openTerms(page);
    await line(page).click();
  },
  "terms: docs answered": async (page) => {
    await openTerms(page);
    await page.getByRole("button", { name: "Put them back" }).click();
  },
  "terms: Friday answered": async (page) => {
    await openTerms(page);
    await page
      .getByRole("button", { name: "Keep the routine instead" })
      .click();
  },
  "terms: both answered, Job details open": async (page) => {
    await openTerms(page);
    await page.getByRole("button", { name: "Keep them out" }).click();
    await page
      .getByRole("button", { name: "Keep here, 15:00 your time" })
      .click();
    await line(page).click();
  },
  "terms: other text refused": async (page) => {
    await openTerms(page);
    await page.getByRole("textbox", { name: "Message Viktor" }).fill("Hello");
    await page.getByRole("button", { name: "Send" }).click();
  },
  "terms: the suggestion taken": async (page) => {
    await openTerms(page);
    await page.getByRole("button", { name: /^Use the suggestion/ }).click();
  },
  "terms: limit set, Job details open": async (page) => {
    await openTerms(page);
    await page.getByRole("button", { name: /^Use the suggestion/ }).click();
    await page.getByRole("button", { name: "Send" }).click();
    await line(page).click();
  },
  "terms: Catch up, a question marked": async (page) => {
    await openTerms(page);
    await page.locator(".catch-up").click();
    await page.locator(".catch-up").click();
  },
  "terms: Job details, one answered there": async (page) => {
    await openTerms(page);
    await line(page).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Put them back" })
      .click();
  },
  "terms: Job details, both answered there": async (page) => {
    await openTerms(page);
    await line(page).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: "Keep them out" }).click();
    await dialog
      .getByRole("button", { name: "Keep the routine instead" })
      .click();
  },
  "terms: after Start again": async (page) => {
    await openTerms(page);
    await page.getByRole("button", { name: "Keep them out" }).click();
    await page.getByRole("button", { name: "Start again" }).click();
  },
};

for (const width of [360, 1280]) {
  for (const [name, reach] of Object.entries(TERMS_STATES)) {
    test(`axe finds nothing at ${String(width)}px: ${name}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await reach(page);
      await detailsOpened(page);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations).toEqual([]);
    });
  }
}
