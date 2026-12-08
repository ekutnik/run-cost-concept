import { expect, test, type Page } from "@playwright/test";
import { advance, estimated, open } from "./run";

/**
 * Spec section 7, focus: when the focused control goes away, focus moves to
 * what replaces it; otherwise it stays where the person put it.
 */

const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true });

test("Start → Stop → Start again → Start", async ({ page }) => {
  await estimated(page);
  await button(page, "Start").focus();
  await page.keyboard.press("Enter");
  await expect(button(page, "Stop")).toBeFocused();
  await page.keyboard.press("Enter");
  // Stopping…: Stop keeps focus until it goes.
  await expect(button(page, "Stopping…")).toBeFocused();
  await advance(page, 700);
  await expect(button(page, "Start again")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(button(page, "Start")).toBeFocused();
});

test("Not now → the Start text button → Stop", async ({ page }) => {
  await estimated(page);
  await button(page, "Not now").focus();
  await page.keyboard.press("Enter");
  await expect(button(page, "Start")).toBeFocused();
  await expect(page.getByText("Not started. Nothing was spent.")).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(button(page, "Stop")).toBeFocused();
});

test("Stop before the estimate → Start again → Stop", async ({ page }) => {
  await open(page);
  await button(page, "Stop").focus();
  await page.keyboard.press("Enter");
  await advance(page, 700);
  await expect(button(page, "Start again")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(button(page, "Stop")).toBeFocused();
});

test("focus a person moves elsewhere stays there", async ({ page }) => {
  await estimated(page);
  await button(page, "Start").focus();
  await page.keyboard.press("Enter");
  await expect(button(page, "Stop")).toBeFocused();
  await page.keyboard.press("Enter");
  // During Stopping…, they move on to the composer.
  const input = page.getByRole("textbox", { name: "Add to what I'm doing" });
  await input.focus();
  await advance(page, 700);
  await expect(page.getByText(/^Stopped after/)).toBeVisible();
  await expect(input).toBeFocused();
});

test("a state change never takes focus from where it is", async ({ page }) => {
  await open(page);
  const input = page.getByRole("textbox", { name: "Add to what I'm doing" });
  await input.focus();
  await advance(page, 1_600);
  await expect(button(page, "Not now")).toBeVisible();
  await expect(input).toBeFocused();
});
