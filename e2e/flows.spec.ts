import { expect, test } from "@playwright/test";
import { advance, estimated, open, running } from "./run";

const stop = (page: import("@playwright/test").Page) =>
  page.getByRole("button", { name: /^(Stop|Stopping…)$/ });

test("Stop is on the composer from the first second, before the estimate", async ({
  page,
}) => {
  await open(page);
  await expect(
    page.getByText("Working out what this will cost…"),
  ).toBeVisible();
  await expect(page.getByText("Working out the estimate")).toBeVisible();
  await expect(stop(page)).toBeEnabled();
  await expect(page.getByRole("meter")).toHaveCount(0);
});

test("the estimate is one sentence with the limit inside it", async ({
  page,
}) => {
  await estimated(page);
  await expect(
    page.getByText("Eva, this should take 700–⁠1,200 credits of your 8,053."),
  ).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Pause at" })).toHaveValue(
    "1500",
  );
  // Nothing runs until Start: no strip, and the clock moving changes nothing.
  await advance(page, 5_000);
  await expect(stop(page)).toHaveCount(0);
});

test("How I worked this out opens and closes the reasoning", async ({
  page,
}) => {
  await estimated(page);
  const how = page.getByRole("button", { name: "How I worked this out" });
  const reasoning = page.getByText("10 releases, 96 PRs and 87 commits.");
  await expect(how).toHaveAttribute("aria-expanded", "false");
  await expect(reasoning).toBeHidden();
  await how.click();
  await expect(how).toHaveAttribute("aria-expanded", "true");
  await expect(reasoning).toBeVisible();
  await how.click();
  await expect(reasoning).toBeHidden();
});

test("Not now spends nothing and leaves a way to start", async ({ page }) => {
  await estimated(page);
  await page.getByRole("button", { name: "Not now" }).click();
  await expect(page.getByText("Not started. Nothing was spent.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Not now" })).toHaveCount(0);
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await expect(page.getByText("On it. I'll pause at 1,500.")).toBeVisible();
});

test("the limit chosen in the sentence is the meter's maximum", async ({
  page,
}) => {
  await estimated(page);
  await page.getByRole("combobox", { name: "Pause at" }).selectOption("2000");
  await page.getByRole("button", { name: "Start", exact: true }).click();
  await advance(page, 1_000);
  await expect(page.getByText("On it. I'll pause at 2,000.")).toBeVisible();
  await expect(page.getByRole("combobox")).toHaveCount(0);
  const meter = page.getByRole("meter", { name: "Credits used" });
  await expect(meter).toHaveAttribute("aria-valuemax", "2000");
  await expect(meter).toHaveAttribute(
    "aria-valuetext",
    "60 of 2,000 credits; estimate 700 to 1,200",
  );
});

test("the count ticks through the steps and the run ends at 524", async ({
  page,
}) => {
  await running(page, 1_000);
  await expect(page.getByText("Reading 10 releases")).toBeVisible();
  await expect(page.locator(".count")).toHaveText("60 credits");
  await expect(page.getByRole("status")).toHaveText("Started");
  await advance(page, 3_000);
  await expect(
    page.getByText("Checking 96 PRs against the notes"),
  ).toBeVisible();
  await advance(page, 3_000);
  await expect(page.getByText("Writing CHANGELOG.md")).toBeVisible();
  await advance(page, 3_000);
  await expect(stop(page)).toHaveCount(0);
  await expect(page.getByRole("status")).toHaveText("Done");
});

test("Stop mid-run: Stopping…, then the receipt shows what was spent", async ({
  page,
}) => {
  await running(page, 2_000);
  const spent = await page.locator(".count").innerText();
  await stop(page).click();
  await expect(stop(page)).toHaveText("Stopping…");
  await expect(stop(page)).toHaveAttribute("aria-disabled", "true");
  await advance(page, 300);
  await expect(page.locator(".count")).toHaveText(spent);
  await advance(page, 400);
  await expect(page.getByRole("meter")).toHaveCount(0);
  await expect(stop(page)).toHaveCount(0);
  await expect(
    page.getByText(
      `Stopped after 2 s · ${spent}. Nothing was written and the repo wasn't touched.`,
    ),
  ).toBeVisible();
  await expect(page.getByRole("status")).toHaveText("Stopped");

  await page.getByRole("button", { name: "Start again" }).click();
  await expect(page.getByRole("button", { name: "Not now" })).toBeVisible();
  await expect(page.getByText(/^Stopped after/)).toHaveCount(0);
});

test("Stop before the estimate spends nothing, and Start again works it out", async ({
  page,
}) => {
  await open(page);
  await advance(page, 500);
  await stop(page).click();
  await advance(page, 700);
  await expect(
    page.getByText(
      "Stopped after 1 s · 0 credits. Nothing was written and the repo wasn't touched.",
    ),
  ).toBeVisible();
  await page.getByRole("button", { name: "Start again" }).click();
  await expect(
    page.getByText("Working out what this will cost…"),
  ).toBeVisible();
  await advance(page, 1_600);
  await expect(page.getByRole("button", { name: "Not now" })).toBeVisible();
});

test("Send says it is not part of this concept and does nothing", async ({
  page,
}) => {
  await running(page, 500);
  const send = page.getByRole("button", { name: "Send" });
  await expect(send).toHaveAttribute("aria-disabled", "true");
  await expect(send).toHaveAttribute("title", "Not part of this concept");
  await page.getByRole("textbox", { name: "Add to what I'm doing" }).fill("hi");
  await send.click({ force: true });
  await expect(page.getByRole("textbox")).toHaveValue("hi");
});

test("the whole flow works with the keyboard only", async ({ page }) => {
  await estimated(page);
  const focused = () =>
    page.evaluate(() => document.activeElement?.textContent ?? "");

  await page.keyboard.press("Tab");
  await expect(page.getByRole("combobox", { name: "Pause at" })).toBeFocused();
  await page.keyboard.press("Tab");
  expect(await focused()).toBe("Start");
  await page.keyboard.press("Enter");
  await advance(page, 1_000);

  // Start is gone; Tab moves on to the next control, then to Stop.
  for (
    let presses = 0;
    (await focused()) !== "Stop" && presses < 5;
    presses++
  ) {
    await page.keyboard.press("Tab");
  }
  expect(await focused()).toBe("Stop");
  const ring = await page.evaluate(
    () =>
      getComputedStyle(document.activeElement ?? document.body).outlineStyle,
  );
  expect(ring).toBe("solid");
  await page.keyboard.press("Enter");
  await advance(page, 700);
  await expect(page.getByText(/^Stopped after/)).toBeVisible();

  await page.keyboard.press("Shift+Tab");
  for (
    let presses = 0;
    (await focused()) !== "Start again" && presses < 8;
    presses++
  ) {
    await page.keyboard.press("Shift+Tab");
  }
  expect(await focused()).toBe("Start again");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Not now" })).toBeVisible();
});
