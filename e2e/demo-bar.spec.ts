import { expect, test, type Page } from "@playwright/test";
import { advance, CUE, ending, estimated, open, running } from "./run";

/** Spec 5.10: the demo bar, its cue, and the composer that is never a dead end. */

const bar = (page: Page) => page.getByRole("region", { name: "Demo controls" });
const cue = (page: Page) => page.getByText(CUE, { exact: true });
const barNote = (page: Page) =>
  page.getByText(
    "Not part of the proposal. Scripted and faster than real time.",
    { exact: true },
  );
const note = (page: Page) =>
  page.getByText("Sending a message isn't part of this concept.", {
    exact: true,
  });
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

test.describe("at 1280×800 the bar is in view without scrolling", () => {
  const STATES: Record<string, (page: Page) => Promise<void>> = {
    estimating: open,
    estimated,
    running: (page) => running(page),
    "paused, waiting": async (page) => {
      await ending(page, "limit", 8_500);
      await advance(page, 10_500);
    },
    "done, Details open": async (page) => {
      await ending(page, "under");
      await button(page, "Details").click();
    },
    "done, Balanced chosen": async (page) => {
      await ending(page, "under");
      await button(page, "Use Balanced for this job").click();
    },
    "done, over": (page) => ending(page, "over", 12_000),
    "done after Continue": async (page) => {
      await ending(page, "limit", 8_500);
      await button(page, "Continue, up to 1,800").click();
      await advance(page, 3_000);
    },
    stopped: async (page) => {
      await running(page);
      await button(page, "Stop").click();
      await advance(page, 700);
    },
    failed: (page) => ending(page, "fails"),
  };

  for (const [name, reach] of Object.entries(STATES)) {
    test(name, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await reach(page);
      await page.evaluate(() => {
        window.scrollTo(0, 0);
      });
      await expect(bar(page)).toBeInViewport({ ratio: 1 });
      await expect(button(page, "Run again")).toBeInViewport();
    });
  }
});

test("the bar sits right under the composer, endings in one group", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await estimated(page);
  const composer = await page.locator(".composer").boundingBox();
  const demo = await bar(page).boundingBox();
  const gap = (demo?.y ?? 0) - ((composer?.y ?? 0) + (composer?.height ?? 0));
  expect(gap).toBeGreaterThanOrEqual(0);
  expect(gap).toBeLessThan(40);
  await expect(
    bar(page)
      .getByRole("group", { name: "How the run ends" })
      .getByRole("radio"),
  ).toHaveCount(4);
  // The endings run in a row that wraps, not a column: fewer lines than
  // endings, whatever the font.
  const tops = await bar(page)
    .getByRole("radio")
    .evaluateAll((radios) =>
      radios.map((radio) => Math.round(radio.getBoundingClientRect().top)),
    );
  expect(new Set(tops).size).toBeLessThan(tops.length);
});

test("at 1280 the bar is two rows, about 96px tall, its legend unseen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await estimated(page);
  const box = await bar(page).boundingBox();
  expect(box?.height ?? Infinity).toBeLessThanOrEqual(96);
  // Row 1: the heading and the note side by side.
  const heading = await bar(page).getByRole("heading").boundingBox();
  const note = await barNote(page).boundingBox();
  expect(Math.abs((heading?.y ?? 0) - (note?.y ?? 100))).toBeLessThan(8);
  // Row 2: every ending and Run again on one line.
  const tops = await bar(page)
    .locator("input[type=radio], button")
    .evaluateAll((controls) =>
      controls.map((control) => {
        const box = control.getBoundingClientRect();
        return Math.round(box.top + box.height / 2);
      }),
    );
  expect(new Set(tops).size).toBe(1);
  // The legend still names the group for screen readers, but isn't shown.
  const legend = bar(page).locator("legend");
  await expect(legend).toHaveText("How the run ends");
  expect((await legend.boundingBox())?.width ?? 0).toBeLessThanOrEqual(1);
});

test.describe("the cue", () => {
  test("takes the note's place once a run ends; the note returns with the estimate", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await ending(page, "fails", 5_000);
    await expect(cue(page)).toHaveCount(0);
    await expect(barNote(page)).toBeVisible();
    const before = (await bar(page).boundingBox())?.height;
    await advance(page, 6_000);
    await expect(cue(page)).toBeVisible();
    await expect(barNote(page)).toHaveCount(0);
    // Beside the heading, and the bar doesn't grow.
    const heading = await bar(page).getByRole("heading").boundingBox();
    const shown = await cue(page).boundingBox();
    expect(Math.abs((heading?.y ?? 0) - (shown?.y ?? 100))).toBeLessThan(8);
    expect((await bar(page).boundingBox())?.height).toBe(before);

    await button(page, "Run again").click();
    await expect(cue(page)).toHaveCount(0);
    await expect(barNote(page)).toBeVisible();
  });

  test("follows a stop as well as an ending", async ({ page }) => {
    await running(page);
    await button(page, "Stop").click();
    await advance(page, 700);
    await expect(cue(page)).toBeVisible();
    await button(page, "Start again").click();
    await expect(cue(page)).toHaveCount(0);
    await expect(barNote(page)).toBeVisible();
  });
});

test("Run again keeps the ending, returns to Smart and focuses the job", async ({
  page,
}) => {
  await ending(page, "under");
  await button(page, "Use Balanced for this job").click();
  await expect(page.locator(".model")).toHaveText("Balanced");
  await page.getByRole("radio", { name: "Fails" }).check();
  await button(page, "Run again").click();
  await expect(
    page.getByRole("heading", { name: "CHANGELOG for planning-poker" }),
  ).toBeFocused();
  await expect(page.locator(".model")).toHaveText("Smart");
  await expect(page.getByRole("radio", { name: "Fails" })).toBeChecked();
  await expect(
    page.getByText("Working out what this will cost…"),
  ).toBeVisible();
});

test.describe("the composer is never a dead end", () => {
  test("Send looks unavailable, and pressing it says why", async ({ page }) => {
    await estimated(page);
    const send = button(page, "Send");
    await expect(send).toHaveCSS("background-color", "rgb(231, 231, 232)");
    await expect(send).toHaveCSS("color", "rgb(99, 99, 108)");
    await expect(note(page)).toHaveCount(0);
    // aria-disabled: Playwright clicks it only when told to, as a person can.
    await send.click({ force: true });
    await expect(note(page)).toBeVisible();
    await expect(note(page)).toHaveAttribute("aria-live", "polite");
  });

  test("Enter says it too, without a new line; typing clears it", async ({
    page,
  }) => {
    await estimated(page);
    const box = page.getByRole("textbox", { name: "Add to what I'm doing" });
    await box.fill("Also the tags");
    await box.press("Enter");
    await expect(note(page)).toBeVisible();
    await expect(box).toHaveValue("Also the tags");
    await box.press("s");
    await expect(note(page)).toHaveCount(0);
    await box.press("Shift+Enter");
    await expect(note(page)).toHaveCount(0);
  });

  test("the line goes when a run starts", async ({ page }) => {
    await estimated(page);
    await button(page, "Send").click({ force: true });
    await expect(note(page)).toBeVisible();
    await button(page, "Start").click();
    await expect(note(page)).toHaveCount(0);
  });

  test("the model label says it can't be changed here", async ({ page }) => {
    await estimated(page);
    const model = page.locator(".model");
    await expect(model).toHaveCSS("cursor", "not-allowed");
    await expect(model).toHaveAttribute("title", "Not part of this concept");
    await expect(button(page, "Send")).toHaveCSS("cursor", "not-allowed");
  });
});

test("only the chosen ending's radio is violet", async ({ page }) => {
  await estimated(page);
  const violet = "rgb(133, 84, 253)";
  const chosen = page.getByRole("radio", { name: /^Under the estimate/ });
  const other = page.getByRole("radio", { name: "Fails" });
  await expect(chosen).toHaveCSS("border-top-color", violet);
  await expect(chosen).toHaveCSS("background-color", violet);
  await expect(other).toHaveCSS("border-top-color", "rgb(99, 99, 108)");
  await expect(other).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await other.check();
  await expect(other).toHaveCSS("border-top-color", violet);
  await expect(chosen).toHaveCSS("border-top-color", "rgb(99, 99, 108)");
});
