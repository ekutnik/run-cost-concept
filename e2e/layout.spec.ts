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

test("at 360px, the count and Stop stay on screen while the thread scrolls", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.clock.install();
  await page.goto("./");
  await page.clock.runFor(1_600);
  await page.getByRole("button", { name: "Start", exact: true }).click();
  for (const y of [0, 400, 4_000]) {
    await page.evaluate((to) => {
      const job = document.querySelector(".job");
      window.scrollTo(
        0,
        (job?.getBoundingClientRect().top ?? 0) + window.scrollY + to,
      );
    }, y);
    await expect(page.getByRole("button", { name: "Stop" })).toBeInViewport();
    await expect(page.locator(".count")).toBeInViewport();
  }
});
