import { expect, test, type Page } from "@playwright/test";
import { advance, ending, ENDING, estimated, open, CUE } from "./run";

const RANGE = "700\u00a0–\u2060\u00a01,200";
const receipt = (page: Page) => page.locator(".receipt-line");
const live = (page: Page) => page.getByRole("status");

test.describe("done, under the estimate (5.6)", () => {
  test("the file, the receipt with a check, and Details", async ({ page }) => {
    await ending(page, "under");
    await expect(
      page.getByText(
        "Eva, CHANGELOG.md is ready: all 10 releases, v0.1.0 to v1.1.1. Two entries didn't match git (#101, #120); I put both where git has them.",
        { exact: true },
      ),
    ).toBeVisible();
    await expect(page.locator(".file-card")).toHaveText("CHANGELOG.mdMarkdown");
    await expect(receipt(page)).toHaveText(
      `524 credits under the ${RANGE} estimate`,
    );
    await expect(receipt(page).locator("svg")).toHaveCount(1);
    await expect(live(page)).toHaveText(`Done. ${CUE}`);

    const details = page.getByRole("button", { name: "Details" });
    const breakdown = page.getByText("Viktor 226 · Subagents 298 · 7,529 left");
    await expect(breakdown).toBeHidden();
    await details.click();
    await expect(details).toHaveAttribute("aria-expanded", "true");
    await expect(breakdown).toBeVisible();
  });

  test("Use Balanced confirms in place, and the composer says Balanced until Run again", async ({
    page,
  }) => {
    await ending(page, "under");
    const model = page.locator(".model");
    await expect(model).toHaveText("Smart");
    await expect(
      page.getByText("Running this again? Balanced costs less"),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Use Balanced for this job" })
      .click();
    await expect(
      page.getByText("This job will use Balanced from its next run."),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Use Balanced for this job" }),
    ).toHaveCount(0);
    await expect(model).toHaveText("Balanced");
    await page.getByRole("button", { name: "Run again" }).click();
    await expect(model).toHaveText("Smart");
  });
});

test("done, over the estimate (5.7)", async ({ page }) => {
  await ending(page, "over", 12_000);
  // Spec 5.7: one sentence about the mismatches, in place of "Two entries".
  await expect(
    page.getByText(
      "Eva, CHANGELOG.md is ready: all 10 releases, v0.1.0 to v1.1.1. The notes and the commits disagreed in 4 places; I checked each one and went with git.",
      { exact: true },
    ),
  ).toBeVisible();
  await expect(page.getByText(/Two entries/)).toHaveCount(0);
  await expect(receipt(page)).toHaveText(
    `1,340 credits 140 over the ${RANGE} estimate`,
  );
  // Only the real run has a Usage row to break down.
  await expect(page.getByRole("button", { name: "Details" })).toHaveCount(0);
});

test.describe("paused at the limit (5.8)", () => {
  test("stops ticking, asks, and says what happens if nobody answers", async ({
    page,
  }) => {
    // The run reaches 1,500 at 8.4 s: just paused.
    await ending(page, "limit", 8_500);
    await expect(page.locator(".step")).toHaveText("Paused");
    await expect(page.locator(".count")).toHaveText(/^1,500 credits/);
    await expect(page.locator(".dot--paused")).toHaveCount(1);
    const meter = page.getByRole("meter");
    await expect(meter).toHaveAttribute("aria-valuenow", "1500");
    await expect(meter).toHaveAttribute("aria-valuemax", "1500");
    await expect(live(page)).toHaveText("Paused at 1,500 credits");
    await expect(
      page.getByText(
        "Paused at 1,500 credits, the limit you set. The notes and the commits disagree more than I expected. Finishing should take about 300 more.",
      ),
    ).toBeVisible();
    await expect(
      page.getByText(
        "Nothing is spent while I wait. If you don't answer, I stay paused.",
      ),
    ).toBeVisible();

    await advance(page, 9_000);
    await expect(page.getByText(/^Waiting since/)).toHaveCount(0);
    await advance(page, 1_500);
    await expect(page.getByText(/^Waiting since \d\d:\d\d\.$/)).toBeVisible();
    await expect(page.locator(".count")).toHaveText(/^1,500 credits/);
  });

  test("Continue: up to 1,800, finishes at 1,760", async ({ page }) => {
    await ending(page, "limit");
    await page.getByRole("button", { name: "Continue, up to 1,800" }).click();
    await advance(page, 3_000);
    await expect(receipt(page)).toHaveText(
      "1,760 credits 560 over the estimate, after you let it go past 1,500",
    );
    await expect(
      page.getByText(
        "Eva, CHANGELOG.md is ready: all 10 releases, v0.1.0 to v1.1.1. The notes and the commits disagreed in 4 places; I checked each one and went with git.",
        { exact: true },
      ),
    ).toBeVisible();
    // The question stays in the thread, answered.
    await expect(
      page.getByText(/^Paused at 1,500 credits, the limit/),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /^Continue/ })).toHaveCount(
      0,
    );
  });

  test("Stop here: stopped at 1,500, nothing written", async ({ page }) => {
    await ending(page, "limit");
    await page.getByRole("button", { name: "Stop here" }).click();
    await advance(page, 700);
    await expect(receipt(page)).toHaveText(
      "Stopped at 1,500 credits. Nothing was written.",
    );
    await expect(live(page)).toHaveText(`Stopped. ${CUE}`);
    await expect(
      page.getByRole("button", { name: "Start again" }),
    ).toBeVisible();
  });

  test("pauses at whichever limit was chosen", async ({ page }) => {
    await open(page);
    await page.getByRole("radio", { name: ENDING.limit }).check();
    await advance(page, 1_600);
    await page.getByRole("combobox", { name: "Pause at" }).selectOption("2000");
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await advance(page, 11_000);
    await expect(page.locator(".count")).toHaveText(/^2,000 credits/);
    await page.getByRole("button", { name: "Continue, up to 2,300" }).click();
    await advance(page, 3_000);
    await expect(receipt(page)).toHaveText(
      "2,260 credits 1,060 over the estimate, after you let it go past 2,000",
    );
  });
});

test("failed (5.9): the receipt, and Try again", async ({ page }) => {
  await ending(page, "fails");
  await expect(receipt(page)).toHaveText(
    "Couldn't finish · 210 credits. GitHub stopped answering after 2 min. Nothing was written.",
  );
  await expect(live(page)).toHaveText(`Couldn't finish. ${CUE}`);
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("button", { name: "Not now" })).toBeVisible();
});

test.describe("demo controls (5.10)", () => {
  test("are labelled, default to what really happened, and run again", async ({
    page,
  }) => {
    await estimated(page);
    const demo = page.getByRole("region", { name: "Demo controls" });
    await expect(
      demo.getByText(
        "Not part of the proposal. The run is scripted and faster than real time.",
      ),
    ).toBeVisible();
    await expect(
      demo.getByRole("group", { name: "How the run ends" }).getByRole("radio"),
    ).toHaveCount(4);
    await expect(page.getByRole("radio", { name: ENDING.under })).toBeChecked();

    await page.getByRole("combobox", { name: "Pause at" }).selectOption("2000");
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await advance(page, 2_000);
    await page.getByRole("button", { name: "Run again" }).click();
    await expect(
      page.getByRole("heading", { name: "CHANGELOG for planning-poker" }),
    ).toBeFocused();
    await expect(
      page.getByText("Working out what this will cost…"),
    ).toBeVisible();
    await advance(page, 1_600);
    await expect(page.getByRole("combobox", { name: "Pause at" })).toHaveValue(
      "1500",
    );
  });

  test("a new ending applies to the next run, not the one under way", async ({
    page,
  }) => {
    await ending(page, "under", 1_000);
    await page.getByRole("radio", { name: ENDING.fails }).check();
    await advance(page, 10_000);
    await expect(receipt(page)).toHaveText(
      `524 credits under the ${RANGE} estimate`,
    );
  });
});
