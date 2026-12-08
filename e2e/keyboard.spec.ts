import { expect, test, type Locator, type Page } from "@playwright/test";
import { advance, ENDING, open } from "./run";

/**
 * Every ending, from the keyboard alone: Tab, Shift+Tab, the arrow keys and
 * Enter. No clicks and no focus() calls.
 */

const button = (page: Page, name: string | RegExp) =>
  page.getByRole("button", { name, exact: typeof name === "string" });
const receipt = (page: Page) => page.locator(".receipt-line");

/** Presses `key` until `target` has focus. */
async function tabTo(page: Page, target: Locator, key = "Tab") {
  for (let presses = 0; presses < 40; presses++) {
    await page.keyboard.press(key);
    if (await target.evaluate((element) => element === document.activeElement))
      return;
  }
  throw new Error(`${key} never reached ${target.toString()}`);
}

/** Picks the ending with the arrow keys, then starts the run with Enter. */
async function startWith(page: Page, which: keyof typeof ENDING) {
  await open(page);
  await tabTo(page, page.getByRole("radio", { name: ENDING.under }));
  const choice = page.getByRole("radio", { name: ENDING[which] });
  for (let presses = 0; presses < 4; presses++) {
    if (await choice.isChecked()) break;
    await page.keyboard.press("ArrowDown");
  }
  await expect(choice).toBeChecked();
  await advance(page, 1_600);
  await tabTo(page, button(page, "Start"), "Shift+Tab");
  await page.keyboard.press("Enter");
  await expect(button(page, "Stop")).toBeFocused();
}

test("under: Use Balanced, then Details", async ({ page }) => {
  await startWith(page, "under");
  await advance(page, 11_000);
  await expect(button(page, "Use Balanced for this job")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(
    page.getByText("This job will use Balanced from its next run."),
  ).toBeFocused();
  await tabTo(page, button(page, "Details"));
  await page.keyboard.press("Enter");
  await expect(
    page.getByText("Viktor 226 · Subagents 298 · 7,529 left"),
  ).toBeVisible();
});

test("over: the receipt, and Use Balanced has focus", async ({ page }) => {
  await startWith(page, "over");
  await advance(page, 12_000);
  await expect(receipt(page)).toContainText("1,340 credits");
  await expect(button(page, "Use Balanced for this job")).toBeFocused();
});

test("limit: Continue, then the run finishes", async ({ page }) => {
  await startWith(page, "limit");
  await advance(page, 8_500);
  await expect(button(page, "Stop")).toBeFocused();
  await tabTo(page, button(page, "Continue, up to 1,800"), "Shift+Tab");
  await page.keyboard.press("Enter");
  await expect(button(page, "Stop")).toBeFocused();
  await advance(page, 3_000);
  await expect(receipt(page)).toContainText("1,760 credits");
  await expect(button(page, "Use Balanced for this job")).toBeFocused();
});

test("limit: Stop here, then Start again", async ({ page }) => {
  await startWith(page, "limit");
  await advance(page, 8_500);
  await tabTo(page, button(page, "Stop here"), "Shift+Tab");
  await page.keyboard.press("Enter");
  await advance(page, 700);
  await expect(receipt(page)).toHaveText(
    "Stopped at 1,500 credits. Nothing was written.",
  );
  await expect(button(page, "Start again")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(button(page, "Start")).toBeFocused();
});

test("fails: Try again, then Run again", async ({ page }) => {
  await startWith(page, "fails");
  await advance(page, 11_000);
  await expect(button(page, "Try again")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(button(page, "Start")).toBeFocused();
  await tabTo(page, button(page, "Run again"));
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: "CHANGELOG for planning-poker" }),
  ).toBeFocused();
});
