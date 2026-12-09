import { expect, test } from "@playwright/test";

test("the page describes itself and has a favicon and a link preview", async ({
  page,
  request,
}) => {
  await page.goto("./#cost");
  const meta = (selector: string) =>
    page.locator(`head meta[${selector}]`).getAttribute("content");
  expect(await meta('name="description"')).toContain(
    "not made by or affiliated with Viktor",
  );
  expect(await meta('property="og:description"')).toBe(
    await meta('name="description"'),
  );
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
