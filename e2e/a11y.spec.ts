import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { advance, estimated, open, running } from "./run";

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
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
  done: (page) => running(page, 11_000),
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
