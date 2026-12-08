import { expect, test, type Locator, type Page } from "@playwright/test";
import { advance, ending, estimated, open } from "./run";

/**
 * Spec section 7: new messages are never hidden. At 1280×800, Viktor's newest
 * message and its receipt line end up fully visible above the composer,
 * without the visitor scrolling. The page scrolls for nothing else.
 */

const lastBubble = (page: Page) => page.locator(".bubble").last();
const receipt = (page: Page) => page.locator(".receipt-line");
const scrollY = (page: Page) => page.evaluate(() => window.scrollY);

/** Waits until `target` is wholly between the banner and the composer. */
async function expectAboveComposer(page: Page, target: Locator) {
  await expect
    .poll(async () => {
      const box = await target.boundingBox();
      const floor = await page.locator(".composer-dock").boundingBox();
      const ceiling = await page.locator(".banner").boundingBox();
      if (box === null || floor === null || ceiling === null) return false;
      return (
        box.y >= ceiling.y + ceiling.height && box.y + box.height <= floor.y
      );
    })
    .toBe(true);
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
});

test("after the default run, the done message and its receipt are in view", async ({
  page,
}) => {
  await ending(page, "under");
  await expect(receipt(page)).toBeVisible();
  await expectAboveComposer(page, lastBubble(page));
  await expectAboveComposer(page, receipt(page));
});

test("the pause message is in view, and still is once it says how long it has waited", async ({
  page,
}) => {
  await ending(page, "limit", 8_500);
  await expect(
    page.getByRole("button", { name: "Continue, up to 1,800" }),
  ).toBeVisible();
  await expectAboveComposer(page, lastBubble(page));
  await advance(page, 10_500);
  await expect(page.getByText(/^Waiting since/)).toBeVisible();
  await expectAboveComposer(page, lastBubble(page));
});

test("with reduced motion the page moves at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await ending(page, "under");
  const settled = await scrollY(page);
  expect(settled).toBeGreaterThan(0);
  await expectAboveComposer(page, receipt(page));
  expect(await scrollY(page)).toBe(settled);
});

test.describe("it scrolls for nothing else", () => {
  test("not when the estimate appears", async ({ page }) => {
    await open(page);
    expect(await scrollY(page)).toBe(0);
    await advance(page, 1_600);
    expect(await scrollY(page)).toBe(0);
  });

  test("not when Details opens", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await ending(page, "under");
    const before = await scrollY(page);
    await page.getByRole("button", { name: "Details", exact: true }).click();
    await advance(page, 200);
    expect(await scrollY(page)).toBe(before);
  });

  test("not when the visitor has scrolled up to read", async ({ page }) => {
    // On a phone the thread is long enough to scroll well away from its end.
    await page.setViewportSize({ width: 360, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await ending(page, "limit", 8_500);
    await page.evaluate(() => {
      window.scrollTo(0, 0);
    });
    // The pause message now starts well below the composer's top edge.
    const pause = await lastBubble(page).boundingBox();
    const floor = await page.locator(".composer-dock").boundingBox();
    expect((pause?.y ?? 0) - (floor?.y ?? 0)).toBeGreaterThan(32);
    await advance(page, 10_500);
    await expect(page.getByText(/^Waiting since/)).toBeAttached();
    expect(await scrollY(page)).toBe(0);
  });

  test("not on a phone, where the panel comes first", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await estimated(page);
    expect(await scrollY(page)).toBe(0);
  });
});
