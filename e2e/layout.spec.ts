import { expect, test, type Page } from "@playwright/test";
import { advance, running } from "./run";

for (const width of [360, 768, 1280, 1440]) {
  test(`at ${String(width)}px the banner stays in view and nothing scrolls sideways`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 640 });
    await page.goto("./#cost");
    await page.mouse.wheel(0, 2000);
    const banner = page.getByRole("banner");
    await expect(banner).toBeInViewport();
    await expect(banner).toContainText(
      "Not made by or affiliated with Viktor.",
    );
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBe(0);
  });

  test(`at ${String(width)}px the terms concept doesn't scroll sideways, Job details open or not`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 640 });
    await page.goto("./");
    const overflow = () =>
      page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
    expect(await overflow()).toBe(0);
    await page.getByRole("button", { name: /^Terms: / }).click();
    const dialog = page.getByRole("dialog");
    expect(await overflow()).toBe(0);
    const box = await dialog.boundingBox();
    expect(box?.x).toBeGreaterThanOrEqual(16);
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(width - 16);
    // It scrolls inside when it is taller than the screen.
    expect(
      await dialog.evaluate((element) => getComputedStyle(element).overflowY),
    ).not.toBe("visible");
  });

  test(`at ${String(width)}px the estimate range stays on one line`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 640 });
    await page.goto("./#cost");
    const range = page.locator(".problem strong", { hasText: "1,200" });
    const lines = await range.evaluate(
      (element) => element.getClientRects().length,
    );
    expect(lines).toBe(1);
  });
}

test.describe("the composer", () => {
  const start = async (page: Page, width: number) => {
    await page.setViewportSize({ width, height: 640 });
    await running(page, 100);
  };
  const dockPosition = (page: Page) =>
    page
      .locator(".composer-dock")
      .evaluate((element) => getComputedStyle(element).position);

  for (const width of [360, 768]) {
    test(`at ${String(width)}px it is pinned while a run is active, even above the job`, async ({
      page,
    }) => {
      await start(page, width);
      expect(await dockPosition(page)).toBe("fixed");
      for (const to of ["top", "bottom"] as const) {
        await page.evaluate((where) => {
          window.scrollTo(0, where === "top" ? 0 : document.body.scrollHeight);
        }, to);
        await expect(
          page.getByRole("button", { name: "Stop" }),
        ).toBeInViewport();
        await expect(page.locator(".count")).toBeInViewport();
      }
      // At the bottom, the page's last control sits above the composer, not under it.
      const last = await page
        .getByRole("button", { name: "Run again" })
        .boundingBox();
      const dock = await page.locator(".composer").boundingBox();
      expect((last?.y ?? 0) + (last?.height ?? 0)).toBeLessThanOrEqual(
        dock?.y ?? 0,
      );
    });
  }

  test("at 360px it goes back into the job when the run stops", async ({
    page,
  }) => {
    await start(page, 360);
    await page.getByRole("button", { name: "Stop" }).click();
    await advance(page, 700);
    await expect(page.getByText(/^Stopped after/)).toBeVisible();
    expect(await dockPosition(page)).toBe("sticky");
  });

  test("at 1280px it is sticky in the job column, with the demo bar", async ({
    page,
  }) => {
    await start(page, 1280);
    // The composer and the bar under it stick as one.
    const area = page.locator(".composer-area");
    await expect(area).toHaveCSS("position", "sticky");
    await expect(area.locator(".composer")).toHaveCount(1);
    await expect(
      area.getByRole("region", { name: "Demo controls" }),
    ).toHaveCount(1);
  });

  test("the estimate sits beside the count from 40rem, and not below", async ({
    page,
  }) => {
    await start(page, 640);
    await expect(page.locator(".count")).toHaveText(
      /^\d+ credits · estimate 700\u00a0–\u2060\u00a01,200$/,
    );
    await page.setViewportSize({ width: 639, height: 640 });
    await expect(page.locator(".count-estimate")).toBeHidden();
  });
});

test("typing focuses the composer box, not the bare textarea", async ({
  page,
}) => {
  await page.goto("./#cost");
  const textarea = page.getByRole("textbox", { name: "Add to what I'm doing" });
  const outline = (selector: string) =>
    page
      .locator(selector)
      .evaluate((element) => getComputedStyle(element).outlineStyle);
  expect(await outline(".composer")).toBe("none");
  await textarea.focus();
  await page.keyboard.press("Shift+Tab");
  await page.keyboard.press("Tab");
  await expect(textarea).toBeFocused();
  expect(await outline(".composer")).toBe("solid");
  expect(await outline(".composer-input textarea")).toBe("none");
});
