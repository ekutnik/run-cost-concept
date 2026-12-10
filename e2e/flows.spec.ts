import { expect, test } from "@playwright/test";
import { advance, estimated, open, running, CUE } from "./run";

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
    page.getByText("Eva, this should take 700 –⁠ 1,200 credits of your 8,053."),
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
  await expect(page.locator(".count")).toHaveText(/^60 credits/);
  await expect(page.getByRole("status")).toHaveText("Started");
  await advance(page, 3_000);
  await expect(
    page.getByText("Checking 96 PRs against the notes"),
  ).toBeVisible();
  await advance(page, 3_000);
  await expect(page.getByText("Writing CHANGELOG.md")).toBeVisible();
  await advance(page, 3_000);
  await expect(stop(page)).toHaveCount(0);
  await expect(page.getByRole("status")).toHaveText(`Done. ${CUE}`);
});

test("Stop mid-run: Stopping…, then the receipt shows what was spent", async ({
  page,
}) => {
  await running(page, 2_000);
  const spent = /^\d+ credits/.exec(
    await page.locator(".count").innerText(),
  )?.[0];
  await stop(page).click();
  await expect(stop(page)).toHaveText("Stopping…");
  await expect(stop(page)).toHaveAttribute("aria-disabled", "true");
  await advance(page, 300);
  await expect(page.locator(".count")).toHaveText(
    new RegExp(`^${String(spent)}`),
  );
  await advance(page, 400);
  await expect(page.getByRole("meter")).toHaveCount(0);
  await expect(stop(page)).toHaveCount(0);
  await expect(
    page.getByText(
      `Stopped after 2 s · ${String(spent)}. Nothing was written and the repo wasn't touched.`,
    ),
  ).toBeVisible();
  await expect(page.getByRole("status")).toHaveText(`Stopped. ${CUE}`);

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
  // Past the concept nav's two links (spec v2 5.1).
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("combobox", { name: "Pause at" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Start", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await advance(page, 1_000);

  const stopButton = stop(page);
  await expect(stopButton).toBeFocused();
  expect(
    await stopButton.evaluate(
      (element) => getComputedStyle(element).outlineStyle,
    ),
  ).toBe("solid");
  await page.keyboard.press("Enter");
  await advance(page, 700);
  await expect(page.getByRole("button", { name: "Start again" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("button", { name: "Start", exact: true }),
  ).toBeFocused();
});

test("Viktor's messages share one avatar and name", async ({ page }) => {
  await running(page, 500);
  const viktor = page.getByRole("article", { name: "Viktor" });
  await expect(viktor).toHaveCount(1);
  await expect(viktor.locator(".bubble")).toHaveCount(2);
});

test("text buttons are ink with a thin underline, not violet", async ({
  page,
}) => {
  await estimated(page);
  const how = page.getByRole("button", { name: "How I worked this out" });
  const style = await how.evaluate((element) => {
    const css = getComputedStyle(element);
    return [css.color, css.textDecorationLine, css.textDecorationThickness];
  });
  expect(style).toEqual(["rgb(39, 39, 42)", "underline", "1px"]);
});

test("after Start, How I worked this out sits on the left", async ({
  page,
}) => {
  await running(page, 500);
  const how = await page
    .getByRole("button", { name: "How I worked this out" })
    .boundingBox();
  const sentence = await page.getByText("Eva, this should take").boundingBox();
  expect(how?.x).toBe(sentence?.x);
});

test("the problem panel ends by saying how to try it", async ({ page }) => {
  await page.goto("./#cost");
  await expect(page.locator(".problem > :last-child")).toHaveText(
    "Press Start to try it. The demo controls under the message box choose how the run ends.",
  );
});
