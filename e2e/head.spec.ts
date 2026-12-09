import { expect, test } from "@playwright/test";

const TERMS_TITLE =
  "The terms of the job, on screen: concept prototype by Eva Kutnik";
const COST_TITLE = "Run cost in the job: concept prototype by Eva Kutnik";

test("the page describes itself and has a favicon and a link preview", async ({
  page,
  request,
}) => {
  await page.goto("./");
  const meta = (selector: string) =>
    page.locator(`head meta[${selector}]`).getAttribute("content");
  // Link previews can't see the hash: the page describes the terms concept.
  expect(await meta('name="description"')).toBe(
    "A concept for Viktor Jobs: what you and Viktor agreed about a job, shown inside the job. A prototype by Eva Kutnik, not made by or affiliated with Viktor.",
  );
  expect(await meta('property="og:description"')).toBe(
    await meta('name="description"'),
  );
  expect(await meta('property="og:title"')).toBe(TERMS_TITLE);
  await expect(page).toHaveTitle(TERMS_TITLE);
  expect(await meta('name="twitter:card"')).toBe("summary_large_image");

  // The preview image is served from the site itself.
  const image = await meta('property="og:image"');
  expect(image).toBe(
    "https://ekutnik.github.io/run-cost-concept/social-preview.png",
  );
  const preview = await request.get("./social-preview.png");
  expect(preview.ok()).toBe(true);
  expect(preview.headers()["content-type"]).toBe("image/png");

  const icon = await page.locator('head link[rel="icon"]').getAttribute("href");
  expect(icon).not.toBeNull();
  const favicon = await request.get(icon ?? "");
  expect(favicon.ok()).toBe(true);
  expect(favicon.headers()["content-type"]).toContain("image/svg+xml");
});

test("the tab's title follows the concept on screen", async ({ page }) => {
  await page.goto("./#cost");
  await expect(page).toHaveTitle(COST_TITLE);
  await page.getByRole("link", { name: /^The terms of the job/ }).click();
  await expect(page).toHaveTitle(TERMS_TITLE);
  await page.goBack();
  await expect(page).toHaveTitle(COST_TITLE);
});
