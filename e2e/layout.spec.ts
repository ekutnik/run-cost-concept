import { expect, test } from "@playwright/test";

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
}
