import { expect, test, type Page } from "@playwright/test";

for (const width of [360, 768, 1280, 1440]) {
  test(`at ${String(width)}px the banner stays in view and nothing scrolls sideways`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 640 });
    await page.goto("./");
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

  test(`at ${String(width)}px the estimate range stays on one line`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 640 });
    await page.goto("./");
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
    await page.clock.install();
    await page.goto("./");
    await page.clock.runFor(1_600);
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await page.clock.runFor(100);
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
      // At the bottom, the last message sits above the composer, not under it.
      const last = await page.locator(".bubble").last().boundingBox();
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
    for (let step = 0; step < 7; step++) await page.clock.runFor(100);
    await expect(page.getByText(/^Stopped after/)).toBeVisible();
    expect(await dockPosition(page)).toBe("sticky");
  });

  test("at 1280px it is sticky in the job column", async ({ page }) => {
    await start(page, 1280);
    expect(await dockPosition(page)).toBe("sticky");
  });

  test("the estimate sits beside the count from 40rem, and not below", async ({
    page,
  }) => {
    await start(page, 640);
    await expect(page.locator(".count")).toHaveText(
      /^\d+ credits · estimate 700–\u20601,200$/,
    );
    await page.setViewportSize({ width: 639, height: 640 });
    await expect(page.locator(".count-estimate")).toBeHidden();
  });
});
