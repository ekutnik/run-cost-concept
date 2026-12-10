import { expect, type Locator, type Page } from "@playwright/test";

/** "Today" in the demo: 9 Dec 2026, 22:14, local time. */
export const TODAY = new Date(2026, 11, 9, 22, 14, 0);

/** Opens the terms concept (the default view) with the clock at TODAY. */
export async function openTerms(page: Page, hash = ""): Promise<void> {
  await page.clock.setFixedTime(TODAY);
  await page.goto(`./${hash}`);
  await expect(line(page)).toBeVisible();
}

export const line = (page: Page) =>
  page.getByRole("button", { name: /^Terms: / });
export const details = (page: Page) =>
  page.getByRole("dialog", { name: "Planning poker release notes" });
export const button = (scope: Page | Locator, name: string) =>
  scope.getByRole("button", { name, exact: true });
export const status = (page: Page) => page.getByRole("status");

/** The line's accessible name, with the word joiner in ranges dropped. */
export async function lineName(page: Page): Promise<string> {
  const name = await line(page).evaluate((element) => element.textContent);
  return name.replaceAll("⁠", "").replaceAll(" ", " ");
}

/** Where `target` sits against the sticky header and the dock. */
export async function between(page: Page, target: Locator) {
  const box = await target.boundingBox();
  const header = await page.locator(".terms-header").boundingBox();
  const dock = await page.locator(".terms-dock").boundingBox();
  if (box === null || header === null || dock === null) return false;
  return (
    box.y >= header.y + header.height - 1 && box.y + box.height <= dock.y + 1
  );
}

/**
 * Waits until Job details has finished easing in (spec v2 5.5): tests that
 * look at its colours, and axe, wait for it.
 */
export async function detailsOpened(page: Page): Promise<void> {
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter(
          (animation) =>
            animation instanceof CSSAnimation &&
            ["details-in", "fade-in"].includes(animation.animationName),
        )
        .map((animation) => animation.finished),
    ),
  );
}
