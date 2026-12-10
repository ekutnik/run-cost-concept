import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  between,
  button,
  detailsOpened,
  details,
  line,
  lineName,
  openTerms,
  status,
} from "./terms";

/** Spec v2: the terms concept. */

const VIOLET_TEXT = "rgb(82, 53, 216)";
const QUIET = "rgb(99, 99, 108)";
const HEADING = "Show what Viktor agreed to do, inside the job";
const LAVENDER = "rgb(228, 224, 242)";
const NONE = "rgba(0, 0, 0, 0)";
const heading = (page: Page, name: string) =>
  page.getByRole("heading", { name, exact: true });

test.describe("the concept nav", () => {
  test("opens on the terms, the current link marked", async ({ page }) => {
    await openTerms(page);
    const nav = page.getByRole("navigation", { name: "Concepts" });
    const terms = nav.getByRole("link", { name: /^The terms of the job/ });
    const cost = nav.getByRole("link", { name: /^What a run costs/ });
    // In the order they were made: v1 left, v2 right; v2 opens.
    await expect(nav.getByRole("link")).toHaveText([
      "What a run costs v1 · 8 Dec",
      "The terms of the job v2 · 10 Dec",
    ]);
    const [costBox, termsBox] = await Promise.all([
      cost.boundingBox(),
      terms.boundingBox(),
    ]);
    expect(costBox?.x ?? 0).toBeLessThan(termsBox?.x ?? 0);
    await expect(terms).toHaveAttribute("aria-current", "page");
    await expect(terms).toHaveText("The terms of the job v2 · 10 Dec");
    await expect(terms).toHaveCSS("font-weight", "600");
    await expect(cost).not.toHaveAttribute("aria-current");
    await expect(cost).toHaveText("What a run costs v1 · 8 Dec");
    await expect(cost).toHaveCSS("color", QUIET);
    await expect(heading(page, HEADING)).toBeVisible();
  });

  test("switches to the cost concept and back, Back button included", async ({
    page,
  }) => {
    await openTerms(page);
    await page.getByRole("link", { name: /^What a run costs/ }).click();
    await expect(page).toHaveURL(/#cost$/);
    await expect(
      heading(page, "Show the cost where the work happens"),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /^What a run costs/ }),
    ).toHaveAttribute("aria-current", "page");
    await expect(line(page)).toHaveCount(0);
    await page.goBack();
    await expect(heading(page, HEADING)).toBeVisible();
    await expect(
      heading(page, "Show the cost where the work happens"),
    ).toHaveCount(0);
  });

  for (const hash of ["#terms", "#elsewhere"]) {
    test(`${hash} shows the terms`, async ({ page }) => {
      await openTerms(page, hash);
      await expect(heading(page, HEADING)).toBeVisible();
    });
  }

  test("switching away and back starts the terms afresh", async ({ page }) => {
    await openTerms(page);
    await button(page, "Keep them out").click();
    await page.getByRole("link", { name: /^What a run costs/ }).click();
    await page.getByRole("link", { name: /^The terms of the job/ }).click();
    await expect(button(page, "Keep them out")).toBeVisible();
    await expect(page.getByText("Today", { exact: true })).toHaveCount(0);
  });
});

test.describe("the problem panel", () => {
  test("says what the proposal is, word for word, in this order", async ({
    page,
  }) => {
    await openTerms(page);
    const panel = page.getByRole("region", { name: HEADING });
    await expect(panel.locator(":scope > *")).toHaveText([
      HEADING,
      "I gave Viktor a job in plain words. Two days later I wanted to check what we had agreed, and I had to ask. The answer cost 225 credits, as much as Viktor expects a weekly run to cost.",
      "My proposal is the line under the job's title. It says when Viktor runs, what Viktor asks first and what a run costs. The part in colour isn't settled yet. Try it:",
      "Click the line to see every term and where it came from.Answer one of Viktor's questions, there or in the chat. The line changes.Use the suggestion in the message box and send it. A limit appears.",
      "Start againViktor's replies to your answers are scripted.",
      "The job is my real one, from 8 and 9 December. Why this matters, with sources.",
    ]);
    await expect(panel.locator("strong")).toHaveText([
      "225",
      "My proposal is the line under the job's title.",
    ]);
    await expect(panel.getByText(/This is version 2/)).toHaveCount(0);
    await expect(panel.locator(":scope > :last-child")).toHaveCSS(
      "color",
      QUIET,
    );
  });

  test("lists the three steps, numbered in lavender badges", async ({
    page,
  }) => {
    await openTerms(page);
    const steps = page.getByRole("list").filter({ hasText: "Click the line" });
    await expect(steps.getByRole("listitem")).toHaveCount(3);
    expect(await steps.evaluate((element) => element.tagName)).toBe("OL");
    const badge = await steps
      .getByRole("listitem")
      .nth(1)
      .evaluate((item) => {
        const style = getComputedStyle(item, "::before");
        return [
          style.content,
          style.width,
          style.height,
          style.borderRadius,
          style.backgroundColor,
          style.color,
          style.fontSize,
          style.fontWeight,
        ];
      });
    expect(badge).toEqual([
      "counter(step)",
      "22px",
      "22px",
      "50%",
      LAVENDER,
      VIOLET_TEXT,
      "12px",
      "600",
    ]);
  });

  test("links to the README, ink with a thin underline", async ({ page }) => {
    await openTerms(page);
    const link = page.getByRole("link", {
      name: "Why this matters, with sources",
    });
    await expect(link).toHaveAttribute(
      "href",
      "https://github.com/ekutnik/run-cost-concept#readme",
    );
    await expect(link).toHaveCSS("color", "rgb(39, 39, 42)");
    await expect(link).toHaveCSS("text-decoration-line", "underline");
  });

  for (const height of [800, 650]) {
    test(`at 1280×${String(height)} it stays put while the job scrolls`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1280, height });
      await openTerms(page);
      const panel = page.getByRole("region", { name: HEADING });
      await expect(panel).toBeInViewport({ ratio: 1 });
      await page.mouse.wheel(0, 2_000);
      await expect
        .poll(() => page.evaluate(() => window.scrollY))
        .toBeGreaterThan(0);
      await expect(panel).toBeInViewport({ ratio: 1 });
      const [banner, box] = await Promise.all([
        page.locator(".banner").boundingBox(),
        panel.boundingBox(),
      ]);
      // 24px under the banner, and not cut off.
      expect(Math.round(box?.y ?? 0)).toBe(
        Math.round((banner?.y ?? 0) + (banner?.height ?? 0) + 24),
      );
      expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(height);
    });
  }

  test("at 1280×800 it fits, so it doesn't scroll on its own", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await openTerms(page);
    const panel = page.getByRole("region", { name: HEADING });
    expect(
      await panel.evaluate(
        (element) => element.scrollHeight <= element.clientHeight,
      ),
    ).toBe(true);
  });

  test("pinned but taller than the window, it scrolls on its own, never cut off", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 610 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openTerms(page);
    const panel = page.getByRole("region", { name: HEADING });
    await expect(panel).toHaveCSS("position", "sticky");
    await expect(panel).toBeInViewport({ ratio: 1 });
    const link = page.getByRole("link", {
      name: "Why this matters, with sources",
    });
    await link.focus();
    await expect(link).toBeInViewport({ ratio: 1 });
    await expect(panel).toBeInViewport({ ratio: 1 });
  });

  test("at 360px it scrolls with the page", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await openTerms(page);
    const panel = page.getByRole("region", { name: HEADING });
    const before = (await panel.boundingBox())?.y ?? 0;
    await page.evaluate(() => {
      window.scrollBy(0, 300);
    });
    expect((await panel.boundingBox())?.y ?? 0).toBeCloseTo(before - 300, 0);
  });

  test("in a window under 38rem tall it scrolls with the page", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 560 });
    await openTerms(page);
    await expect(page.getByRole("region", { name: HEADING })).toHaveCSS(
      "position",
      "static",
    );
  });
});

test.describe("the terms line", () => {
  test("reads the terms, the unsettled schedule the only part in colour", async ({
    page,
  }) => {
    await openTerms(page);
    expect(await lineName(page)).toBe(
      "Terms: Fridays, 2 runs set · Asks before posting · About 150 – 300 credits a run",
    );
    await expect(line(page)).toHaveAttribute("aria-haspopup", "dialog");
    const parts = line(page).locator(".terms-part");
    await expect(parts.nth(0)).toHaveCSS("color", VIOLET_TEXT);
    await expect(parts.nth(0)).toHaveCSS("font-weight", "500");
    await expect(parts.nth(1)).toHaveCSS("color", QUIET);
    await expect(parts.nth(2)).toHaveCSS("color", QUIET);
    await expect(page.locator(".terms-header .unsettled")).toHaveCount(1);
  });

  for (const width of [360, 1280]) {
    test(`at ${String(width)}px it stays in view under the banner while the job scrolls`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 700 });
      await openTerms(page);
      const job = page.locator(".terms-header");
      await job.scrollIntoViewIfNeeded();
      for (const to of ["thread", "end"] as const) {
        await page.evaluate((where) => {
          const y =
            where === "end"
              ? document.body.scrollHeight
              : (document.querySelector(".thread")?.getBoundingClientRect()
                  .top ?? 0) + window.scrollY;
          window.scrollTo(0, y);
        }, to);
        await expect(line(page)).toBeInViewport({ ratio: 1 });
        const banner = await page.locator(".banner").boundingBox();
        const header = await job.boundingBox();
        expect(header?.y).toBeCloseTo(
          (banner?.y ?? 0) + (banner?.height ?? 0),
          0,
        );
      }
    });
  }

  test("under 40rem it is one row, clipped at the end", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    await openTerms(page);
    const parts = line(page).locator(".terms-parts");
    const { lines, clipped } = await parts.evaluate((element) => ({
      lines: new Set(
        [...element.querySelectorAll(".terms-part")].map((part) =>
          Math.round(part.getBoundingClientRect().top),
        ),
      ).size,
      clipped: element.scrollWidth > element.clientWidth,
    }));
    expect(lines).toBe(1);
    expect(clipped).toBe(true);
    await expect(parts).toHaveCSS("text-overflow", "ellipsis");
    // The schedule, first, is never clipped.
    const schedule = await line(page).locator(".unsettled").boundingBox();
    const box = await parts.boundingBox();
    expect((schedule?.x ?? 0) + (schedule?.width ?? 0)).toBeLessThan(
      (box?.x ?? 0) + (box?.width ?? 0),
    );
  });
});

test.describe("the thread", () => {
  test("opens with the request and Viktor's two questions, word for word", async ({
    page,
  }) => {
    await openTerms(page);
    const thread = page.locator(".thread");
    await expect(thread.locator(".thread-date")).toHaveText(["Tue 8 Dec"]);
    await expect(thread.locator(".bubble--user")).toHaveText(
      "Every Friday, draft release notes for ekutnik/planning-poker from that week's merged PRs and commits. Show me the draft and post it in #releases only after I approve. Start today with a first edition covering everything since v1.0.0.",
    );
    await expect(thread.locator(".bubble:not(.bubble--user) > p")).toHaveText([
      "Locked in: drafts land here Fridays 14:00 UTC, first one this Friday.",
      "Eva, the draft leaves out #109, #116 and #120, the PRs that only changed docs. I'd keep it that way, since it reads cleaner. Keep them out or put them back?",
      "Eva, two things are set up for Friday, not one: a routine at 11:00 your time and this job's check-in at 15:00. Neither one posts to #releases. Both wait for your yes. I'd keep this job's draft and pause the routine, so all approvals stay in one place. What time should it land?",
    ]);
    await expect(thread.locator("strong")).toHaveText(
      "I'd keep this job's draft and pause the routine",
    );
    // One avatar and name for Viktor's three turns.
    await expect(thread.locator(".avatar")).toHaveCount(1);
    await expect(thread.locator(".thread-button")).toHaveText([
      "Keep them out",
      "Put them back",
      "Keep here, 11:00 your time",
      "Keep here, 15:00 your time",
      "Keep the routine instead",
    ]);
  });

  test("opening the page scrolls nowhere", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 600 });
    await openTerms(page);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  const DOCS = [
    {
      answer: "Keep them out",
      reply: "Done. Docs-only PRs stay out of the notes.",
      term: "Docs-only PRs are left out.",
      announced: "Terms updated: docs-only PRs are left out.",
    },
    {
      answer: "Put them back",
      reply: "Done. #109, #116 and #120 are back in the draft.",
      term: "Docs-only PRs are included.",
      announced: "Terms updated: docs-only PRs are included.",
    },
  ];

  for (const docs of DOCS) {
    test(`docs: ${docs.answer}`, async ({ page }) => {
      await openTerms(page);
      const before = await lineName(page);
      await button(page, docs.answer).click();
      await expect(button(page, "Keep them out")).toHaveCount(0);
      await expect(button(page, "Put them back")).toHaveCount(0);
      await expect(page.getByText(`You · ${docs.answer}`)).toBeVisible();
      await expect(page.locator(".thread-date")).toHaveText([
        "Tue 8 Dec",
        "Today",
      ]);
      await expect(page.getByText(docs.reply)).toBeVisible();
      await expect(page.locator(".reply-footer")).toHaveText([
        "Terms updated.",
      ]);
      await expect(status(page)).toHaveText(docs.announced);
      await expect(line(page)).toBeFocused();
      // The docs question isn't on the line.
      expect(await lineName(page)).toBe(before);
      await expect(
        page.getByRole("button", { name: "Catch up: 1 open question" }),
      ).toBeVisible();

      await line(page).click();
      const outcome = details(page).locator(".term").first();
      await expect(outcome.locator(".term-item").nth(1)).toHaveText(
        `${docs.term}Agreed today, 22:14`,
      );
      await expect(outcome.locator(".unsettled")).toHaveCount(0);
    });
  }

  const FRIDAY = [
    {
      answer: "Keep here, 11:00 your time",
      schedule: "Fridays 11:00",
      reply:
        "Done. Drafts land here Fridays at 11:00 your time. The routine is paused.",
      term: "Fridays at 11:00, your time. The routine is paused.",
    },
    {
      answer: "Keep here, 15:00 your time",
      schedule: "Fridays 15:00",
      reply:
        "Done. Drafts land here Fridays at 15:00 your time. The routine is paused.",
      term: "Fridays at 15:00, your time. The routine is paused.",
    },
    {
      answer: "Keep the routine instead",
      schedule: "Fridays 11:00, as a routine",
      reply:
        "Done. The routine keeps Fridays at 11:00 your time, and its drafts land in the Viktor chat. This job's check-in is off.",
      term: "Fridays at 11:00, your time, as a routine. Drafts land in the Viktor chat.",
    },
  ];

  for (const friday of FRIDAY) {
    test(`friday: ${friday.answer}`, async ({ page }) => {
      await openTerms(page);
      await button(page, friday.answer).click();
      await expect(page.locator(".thread .actions")).toHaveCount(1);
      await expect(page.getByText(`You · ${friday.answer}`)).toBeVisible();
      await expect(page.getByText(friday.reply)).toBeVisible();
      await expect(status(page)).toHaveText(
        `Terms updated: ${friday.schedule}.`,
      );
      await expect(line(page)).toBeFocused();
      expect(await lineName(page)).toBe(
        `Terms: ${friday.schedule} · Asks before posting · About 150 – 300 credits a run`,
      );
      // Settled: nothing on the line is in colour.
      await expect(page.locator(".terms-header .unsettled")).toHaveCount(0);
      await expect(line(page).locator(".terms-part").first()).toHaveCSS(
        "color",
        QUIET,
      );

      await line(page).click();
      const runs = details(page).locator(".term").nth(1);
      await expect(runs.locator("dd")).toHaveText(
        `${friday.term}Agreed today, 22:14`,
      );
    });
  }

  test("both answered: replies in the order given, one Today, no Catch up", async ({
    page,
  }) => {
    await openTerms(page);
    await button(page, "Keep the routine instead").click();
    await button(page, "Put them back").click();
    await expect(page.locator(".thread-date")).toHaveText([
      "Tue 8 Dec",
      "Today",
    ]);
    const replies = page.locator(".thread .message").last().locator(".bubble");
    await expect(replies).toHaveText([
      "Done. The routine keeps Fridays at 11:00 your time, and its drafts land in the Viktor chat. This job's check-in is off.",
      "Done. #109, #116 and #120 are back in the draft.",
    ]);
    await expect(page.locator(".reply-footer")).toHaveCount(2);
    await expect(page.locator(".catch-up")).toHaveCount(0);
    await expect(status(page)).toHaveText(
      "Terms updated: docs-only PRs are included.",
    );
  });

  test("at 1280×800 a reply comes into view under the header, above the dock", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await openTerms(page);
    await button(page, "Keep here, 15:00 your time").click();
    const reply = page.getByText(
      "Done. Drafts land here Fridays at 15:00 your time. The routine is paused.",
    );
    await expect.poll(() => between(page, reply)).toBe(true);
    await expect
      .poll(() => between(page, page.locator(".reply-footer")))
      .toBe(true);
  });
});

test.describe("Job details", () => {
  test("opens from the line, labelled by its title, with every term", async ({
    page,
  }) => {
    await openTerms(page);
    await line(page).click();
    const dialog = details(page);
    await expect(dialog).toBeVisible();
    expect(
      await dialog.evaluate(
        (element) => element instanceof HTMLDialogElement && element.open,
      ),
    ).toBe(true);
    await expect(dialog.getByRole("heading", { level: 3 })).toHaveText(
      "Terms · What Viktor understood from your words.",
    );
    await expect(dialog.locator("dt")).toHaveText([
      "Outcome",
      "Runs",
      "Asks first",
      "Without asking",
      "Credits",
    ]);
    await expect(dialog.locator("dd")).toHaveText([
      "Weekly release notes for ekutnik/planning-poker, from that week's merged PRs and commits.From your request, Tue 8 DecDocs-only PRs (#109, #116, #120) are left out for now. Not settled.Keep them outPut them backCan't post yet: Slack isn't connected.",
      "Two runs are set for Friday: 11:00 as a routine and 15:00 in this job. Both stay on until you choose. Not settled.Keep here, 11:00 your timeKeep here, 15:00 your timeKeep the routine instead",
      "Posting to #releases or anywhere outside this jobFrom your request, Tue 8 DecChanging the schedule, or pausing or deleting the routineAdded by ViktorPushing anything to the repoAdded by Viktor",
      "Reading the repoDrafting and revising the notesChecking them against the PRsKeeping notes on this jobAdded by Viktor",
      "About 150 –⁠ 300 a runViktor's estimate1,291 used so far. No limit set.Nothing is spent while Viktor waits on you.",
    ]);
    await expect(dialog.locator(".unsettled")).toHaveText([
      "Not settled.",
      "Not settled.",
    ]);
    await expect(dialog.locator(".unsettled").first()).toHaveCSS(
      "color",
      VIOLET_TEXT,
    );
    await expect(dialog.locator(".details-foot p")).toHaveText([
      "To change a term, tell Viktor in the job. The terms update when Viktor confirms.",
      "Access, Model and Mute stay here as they are today.",
    ]);
  });

  test("no settings: its only controls are Close and Viktor's buttons", async ({
    page,
  }) => {
    await openTerms(page);
    await line(page).click();
    const dialog = details(page);
    await expect(
      dialog.locator("input, select, textarea, [contenteditable]"),
    ).toHaveCount(0);
    for (const role of ["checkbox", "switch", "combobox", "textbox"] as const)
      await expect(dialog.getByRole(role)).toHaveCount(0);
    await expect(dialog.getByRole("button")).toHaveText([
      "",
      "Keep them out",
      "Put them back",
      "Keep here, 11:00 your time",
      "Keep here, 15:00 your time",
      "Keep the routine instead",
    ]);
    await expect(page.getByText("See the question")).toHaveCount(0);
    await expect(dialog.getByRole("button").first()).toHaveAccessibleName(
      "Close",
    );
  });

  test("Esc closes it, and focus returns to the line", async ({ page }) => {
    await openTerms(page);
    await line(page).click();
    await expect(details(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(details(page)).toBeHidden();
    await expect(line(page)).toBeFocused();
  });

  test("Close closes it, and focus returns to the line", async ({ page }) => {
    await openTerms(page);
    await line(page).click();
    await button(details(page), "Close").click();
    await expect(details(page)).toBeHidden();
    await expect(line(page)).toBeFocused();
  });
});

/** Every answer, as given in Job details (spec v2 5.5). */
const ANSWERS = [
  {
    label: "Keep them out",
    term: 0,
    settled: "Docs-only PRs are left out.",
    reply: "Done. Docs-only PRs stay out of the notes.",
    update: "Terms updated: docs-only PRs are left out.",
    line: "Fridays, 2 runs set · Asks before posting · About 150 – 300 credits a run",
  },
  {
    label: "Put them back",
    term: 0,
    settled: "Docs-only PRs are included.",
    reply: "Done. #109, #116 and #120 are back in the draft.",
    update: "Terms updated: docs-only PRs are included.",
    line: "Fridays, 2 runs set · Asks before posting · About 150 – 300 credits a run",
  },
  {
    label: "Keep here, 11:00 your time",
    term: 1,
    settled: "Fridays at 11:00, your time. The routine is paused.",
    reply:
      "Done. Drafts land here Fridays at 11:00 your time. The routine is paused.",
    update: "Terms updated: Fridays 11:00.",
    line: "Fridays 11:00 · Asks before posting · About 150 – 300 credits a run",
  },
  {
    label: "Keep here, 15:00 your time",
    term: 1,
    settled: "Fridays at 15:00, your time. The routine is paused.",
    reply:
      "Done. Drafts land here Fridays at 15:00 your time. The routine is paused.",
    update: "Terms updated: Fridays 15:00.",
    line: "Fridays 15:00 · Asks before posting · About 150 – 300 credits a run",
  },
  {
    label: "Keep the routine instead",
    term: 1,
    settled:
      "Fridays at 11:00, your time, as a routine. Drafts land in the Viktor chat.",
    reply:
      "Done. The routine keeps Fridays at 11:00 your time, and its drafts land in the Viktor chat. This job's check-in is off.",
    update: "Terms updated: Fridays 11:00, as a routine.",
    line: "Fridays 11:00, as a routine · Asks before posting · About 150 – 300 credits a run",
  },
] as const;

/** The names of the animations running on Job details and its backdrop. */
const openingAnimations = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .filter(
        (animation) =>
          animation instanceof CSSAnimation &&
          ["details-in", "fade-in"].includes(animation.animationName),
      )
      .map((animation) => (animation as CSSAnimation).animationName)
      .sort(),
  );

test.describe("Job details eases in", () => {
  test("the dialog fades in and rises 8px, the backdrop fades in", async ({
    page,
  }) => {
    await openTerms(page);
    await line(page).click();
    const dialog = details(page);
    const names = await openingAnimations(page);
    expect(names).toEqual(["details-in", "fade-in"]);
    expect(
      await dialog.evaluate((element) =>
        element
          .getAnimations()
          .map((animation) => animation.effect?.getComputedTiming().duration),
      ),
    ).toEqual([240]);
    const from = await page.evaluate(() => {
      const rule = [...document.styleSheets]
        .flatMap((sheet) => [...sheet.cssRules])
        .find(
          (item): item is CSSKeyframesRule =>
            item instanceof CSSKeyframesRule && item.name === "details-in",
        );
      const first = rule?.cssRules[0];
      return first instanceof CSSKeyframeRule
        ? [first.style.opacity, first.style.transform]
        : [];
    });
    expect(from).toEqual(["0", "translateY(var(--space-8))"]);
    await detailsOpened(page);
    await expect(dialog).toHaveCSS("opacity", "1");
    await expect(dialog).toHaveCSS("transform", "none");
  });

  test("closing is instant", async ({ page }) => {
    await openTerms(page);
    await line(page).click();
    await detailsOpened(page);
    await page.keyboard.press("Escape");
    expect(await details(page).isVisible()).toBe(false);
  });

  test("with reduced motion it opens with no animation", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openTerms(page);
    await line(page).click();
    await expect(details(page)).toBeVisible();
    expect(await openingAnimations(page)).toEqual([]);
    await expect(details(page)).toHaveCSS("opacity", "1");
  });
});

test.describe('"Not settled." in Job details', () => {
  for (const width of [360, 1280]) {
    test(`stays on one line at ${String(width)}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await openTerms(page);
      await line(page).click();
      const words = details(page).locator(".unsettled");
      await expect(words).toHaveCount(2);
      for (const item of await words.all())
        expect(
          await item.evaluate((element) => element.getClientRects().length),
        ).toBe(1);
    });
  }
});

test.describe("answering in Job details", () => {
  for (const answer of ANSWERS) {
    test(`"${answer.label}": the dialog stays open, and everything updates`, async ({
      page,
    }) => {
      await openTerms(page);
      await line(page).click();
      const dialog = details(page);
      await button(dialog, answer.label).click();

      await expect(dialog).toBeVisible();
      const term = dialog.locator(".term dd").nth(answer.term);
      const settled = term.locator(".term-item", { hasText: answer.settled });
      await expect(settled).toHaveText(`${answer.settled}Agreed today, 22:14`);
      await expect(settled).toBeFocused();
      await expect(term.locator(".unsettled")).toHaveCount(0);
      await expect(term.getByRole("button")).toHaveCount(0);

      // Behind the dialog: the thread, the line, Catch up, the live region.
      await expect(page.getByText(`You · ${answer.label}`)).toHaveCount(1);
      await expect(page.getByText(answer.reply)).toHaveCount(1);
      expect(await lineName(page)).toBe(`Terms: ${answer.line}`);
      await expect(page.locator(".catch-up")).toHaveAccessibleName(
        "Catch up: 1 open question",
      );
      await expect(status(page)).toHaveText(answer.update);
    });
  }

  test("both answered there: no buttons left, Catch up gone, then Esc to the line", async ({
    page,
  }) => {
    await openTerms(page);
    await line(page).click();
    const dialog = details(page);
    await button(dialog, "Put them back").click();
    await button(dialog, "Keep here, 15:00 your time").click();
    await expect(dialog.getByRole("button")).toHaveCount(1);
    await expect(dialog.locator(".unsettled")).toHaveCount(0);
    await expect(page.locator(".catch-up")).toHaveCount(0);
    await expect(page.locator(".thread .reply-footer")).toHaveCount(2);
    await page.keyboard.press("Escape");
    await expect(line(page)).toBeFocused();
  });

  test("the settled text is ink on lavender once, then back", async ({
    page,
  }) => {
    await openTerms(page);
    await line(page).click();
    await button(details(page), "Keep them out").click();
    const text = details(page).locator(".term-changed");
    await expect(text).toHaveText("Docs-only PRs are left out.");
    await expect(text).toHaveCSS("background-color", LAVENDER);
    await expect(text).toHaveCSS("color", "rgb(39, 39, 42)");
    await expect(text).toHaveCSS("background-color", NONE, { timeout: 3_000 });
    await expect(text).toHaveCSS("color", "rgb(39, 39, 42)");
  });

  test("with reduced motion, no highlight", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openTerms(page);
    await line(page).click();
    await button(details(page), "Keep them out").click();
    await expect(details(page).locator(".term-changed")).toHaveCSS(
      "background-color",
      NONE,
    );
  });

  test("an answer in the thread updates it too, with no highlight", async ({
    page,
  }) => {
    await openTerms(page);
    await button(page, "Keep the routine instead").click();
    await line(page).click();
    await expect(details(page).locator(".term dd").nth(1)).toHaveText(
      "Fridays at 11:00, your time, as a routine. Drafts land in the Viktor chat.Agreed today, 22:14",
    );
    await expect(details(page).locator(".term-changed")).toHaveCount(0);
  });

  test("the highlight doesn't play again when the dialog reopens", async ({
    page,
  }) => {
    await openTerms(page);
    await line(page).click();
    await button(details(page), "Keep them out").click();
    await page.keyboard.press("Escape");
    await line(page).click();
    await expect(details(page).locator(".term-changed")).toHaveCount(0);
  });

  test("from the keyboard: Tab to a button, Enter, focus on the new text", async ({
    page,
  }) => {
    await openTerms(page);
    await line(page).focus();
    await page.keyboard.press("Enter");
    const dialog = details(page);
    await expect(button(dialog, "Close")).toBeFocused();
    await page.keyboard.press("Tab"); // the terms, which scroll
    await page.keyboard.press("Tab");
    await expect(button(dialog, "Keep them out")).toBeFocused();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(dialog.locator("#term-docs")).toBeFocused();
    await expect(dialog.locator("#term-docs")).toContainText(
      "Docs-only PRs are included.",
    );
    // The next Tab goes on down the dialog.
    await page.keyboard.press("Tab");
    await expect(button(dialog, "Keep here, 11:00 your time")).toBeFocused();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(dialog.locator("#term-friday")).toBeFocused();
    await expect(status(page)).toHaveText("Terms updated: Fridays 15:00.");
    await page.keyboard.press("Escape");
    await expect(line(page)).toBeFocused();
  });

  test("at 360px the buttons wrap and nothing scrolls sideways", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await openTerms(page);
    await line(page).click();
    const actions = details(page).locator(".actions").nth(1);
    const boxes = await Promise.all(
      (await actions.getByRole("button").all()).map((item) =>
        item.boundingBox(),
      ),
    );
    const tops = new Set(boxes.map((box) => Math.round(box?.y ?? 0)));
    expect(tops.size).toBeGreaterThan(1);
    const body = details(page).locator(".details-body");
    expect(
      await body.evaluate(
        (element) => element.scrollWidth <= element.clientWidth,
      ),
    ).toBe(true);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  });
});

test.describe("Job details keeps its title row and footer in view", () => {
  for (const [width, height] of [
    [1280, 800],
    [1280, 650],
    [360, 740],
  ] as const) {
    test(`at ${String(width)}×${String(height)} only the terms scroll`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await openTerms(page);
      await line(page).click();
      const dialog = details(page);
      const head = dialog.locator(".details-head");
      const foot = dialog.locator(".details-foot");
      const terms = dialog.getByRole("region", {
        name: "Terms · What Viktor understood from your words.",
      });
      await expect(head).toBeInViewport({ ratio: 1 });
      await expect(foot).toBeInViewport({ ratio: 1 });
      await expect(foot).toContainText(
        "To change a term, tell Viktor in the job.",
      );
      // The terms are taller than the room left, so they scroll.
      expect(
        await terms.evaluate(
          (element) => element.scrollHeight > element.clientHeight,
        ),
      ).toBe(true);

      // From the keyboard: the terms take focus and scroll to the end.
      await terms.focus();
      await page.keyboard.press("End");
      await expect
        .poll(() =>
          terms.evaluate(
            (element) =>
              element.scrollTop + element.clientHeight >=
              element.scrollHeight - 1,
          ),
        )
        .toBe(true);
      await expect(head).toBeInViewport({ ratio: 1 });
      await expect(foot).toBeInViewport({ ratio: 1 });
      // Nothing scrolls behind the title row or the footer.
      const [h, t, f] = await Promise.all(
        [head, terms, foot].map((part) => part.boundingBox()),
      );
      expect(t?.y ?? 0).toBeGreaterThanOrEqual((h?.y ?? 0) + (h?.height ?? 0));
      expect((t?.y ?? 0) + (t?.height ?? 0)).toBeLessThanOrEqual(f?.y ?? 0);
    });
  }
});

test.describe("Catch up", () => {
  const OUTLINE = "1px solid rgb(39, 39, 42)";
  const docsBubble = (page: Page) => page.locator("#question-docs");
  const fridayBubble = (page: Page) => page.locator("#question-friday");

  test("marks the first open question, even when it's already on screen", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openTerms(page);
    const chip = page.locator(".catch-up");
    await expect(chip).toHaveText("Catch up 2");
    await expect(chip).toHaveAccessibleName("Catch up: 2 open questions");
    await expect(docsBubble(page)).toHaveCSS("outline-style", "none");

    // Scroll so the first question is wholly on screen: nothing should move.
    await docsBubble(page).evaluate((bubble) => {
      const header = document.querySelector(".terms-header");
      const top = header?.getBoundingClientRect().bottom ?? 0;
      window.scrollBy(0, bubble.getBoundingClientRect().top - top - 8);
    });
    expect(await between(page, docsBubble(page))).toBe(true);
    const scrolled = await page.evaluate(() => window.scrollY);
    await chip.click();
    await expect(docsBubble(page)).toHaveCSS("outline", OUTLINE);
    await expect(docsBubble(page)).toHaveCSS("outline-offset", "3px");
    await expect(button(page, "Keep them out")).toBeFocused();
    expect(await page.evaluate(() => window.scrollY)).toBe(scrolled);
  });

  test("each click goes to the next open question and marks it, round again", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 650 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openTerms(page);
    const chip = page.locator(".catch-up");

    await chip.click();
    await expect(docsBubble(page)).toHaveCSS("outline", OUTLINE);
    await expect(button(page, "Keep them out")).toBeFocused();

    await chip.click();
    await expect(fridayBubble(page)).toHaveCSS("outline", OUTLINE);
    await expect(docsBubble(page)).toHaveCSS("outline-style", "none");
    await expect(button(page, "Keep here, 11:00 your time")).toBeFocused();
    await expect.poll(() => between(page, fridayBubble(page))).toBe(true);

    await chip.click();
    await expect(docsBubble(page)).toHaveCSS("outline", OUTLINE);
    await expect(fridayBubble(page)).toHaveCSS("outline-style", "none");
    await expect.poll(() => between(page, docsBubble(page))).toBe(true);
  });

  test("at 360px, from the top of the page, it brings the question under the header", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openTerms(page);
    await page.locator(".catch-up").click();
    await expect(docsBubble(page)).toHaveCSS("outline", OUTLINE);
    await expect.poll(() => between(page, docsBubble(page))).toBe(true);
    const [header, bubble] = await Promise.all([
      page.locator(".terms-header").boundingBox(),
      docsBubble(page).boundingBox(),
    ]);
    // Just under the header: 16px of room, as for new messages.
    expect(
      Math.round((bubble?.y ?? 0) - (header?.y ?? 0) - (header?.height ?? 0)),
    ).toBe(16);
  });

  test("the mark goes when its question is answered; then only one is left", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openTerms(page);
    const chip = page.locator(".catch-up");
    await chip.click();
    await page.keyboard.press("Enter");
    await expect(docsBubble(page)).toHaveCSS("outline-style", "none");
    await expect(chip).toHaveAccessibleName("Catch up: 1 open question");

    await chip.click();
    await expect(fridayBubble(page)).toHaveCSS("outline", OUTLINE);
    await chip.click();
    await expect(fridayBubble(page)).toHaveCSS("outline", OUTLINE);
    await expect(button(page, "Keep here, 11:00 your time")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(fridayBubble(page)).toHaveCSS("outline-style", "none");
    await expect(chip).toHaveCount(0);
  });

  test("answering the other question keeps the mark", async ({ page }) => {
    await openTerms(page);
    await page.locator(".catch-up").click();
    await button(page, "Keep here, 15:00 your time").click();
    await expect(docsBubble(page)).toHaveCSS("outline", OUTLINE);
  });

  test("an answer in Job details takes the mark away", async ({ page }) => {
    await openTerms(page);
    await page.locator(".catch-up").click();
    await expect(docsBubble(page)).toHaveClass(/bubble--marked/);
    await line(page).click();
    await button(details(page), "Keep them out").click();
    await page.keyboard.press("Escape");
    await expect(docsBubble(page)).not.toHaveClass(/bubble--marked/);
  });
});

const SENTENCE = "Check in with me before a run spends more than 300 credits.";
const box = (page: Page) =>
  page.getByRole("textbox", { name: "Message Viktor" });
const suggestion = (page: Page) =>
  page.getByRole("button", { name: `Use the suggestion: ${SENTENCE}` });
const refused = (page: Page) =>
  page.getByText("Only the suggested message can be sent in this concept.", {
    exact: true,
  });

/** After the limit sentence is sent: everywhere the limit shows. */
async function expectLimitSet(page: Page) {
  await expect(page.locator(".thread .bubble--user").last()).toHaveText(
    SENTENCE,
  );
  await expect(
    page.getByText(
      "Done. If a run is about to pass 300 credits, I'll pause and ask first.",
    ),
  ).toBeVisible();
  await expect(box(page)).toHaveValue("");
  await expect(suggestion(page)).toHaveCount(0);
  await expect(status(page)).toHaveText(
    "Terms updated: asks before a run passes 300 credits.",
  );
  expect(await lineName(page)).toBe(
    "Terms: Fridays, 2 runs set · Asks before posting · Asks at 300 credits a run",
  );
  await line(page).click();
  await expect(details(page).locator(".term").nth(4).locator("dd")).toHaveText(
    "About 150 –\u2060 300 a runViktor's estimate1,291 used so far. Asks before a run passes 300.Set today, 22:14Nothing is spent while Viktor waits on you.",
  );
  await page.keyboard.press("Escape");
}

test.describe("the message box", () => {
  test("has no placeholder; it suggests the limit sentence", async ({
    page,
  }) => {
    await openTerms(page);
    await expect(box(page)).not.toHaveAttribute("placeholder");
    await expect(page.getByText("Add to what I'm doing")).toHaveCount(0);
    await expect(page.locator(".model")).toHaveText("Smart");
    // Seen: the sentence and a Tab chip. Heard: "Use the suggestion: …".
    await expect(suggestion(page)).toHaveText(
      `Use the suggestion: ${SENTENCE} Tab`,
    );
    await expect(suggestion(page).locator(".key")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    await expect(suggestion(page)).toHaveCSS("font-style", "italic");
    await expect(box(page)).toHaveAccessibleDescription(
      "Press Tab to use the suggestion.",
    );
    // Send can send here: not unavailable, and ink.
    const send = button(page, "Send");
    await expect(send).not.toHaveAttribute("aria-disabled");
    await expect(send).toHaveCSS("background-color", "rgb(39, 39, 42)");
  });

  test("Tab takes the suggestion, Enter sends it", async ({ page }) => {
    await openTerms(page);
    await box(page).focus();
    await page.keyboard.press("Tab");
    await expect(box(page)).toBeFocused();
    await expect(box(page)).toHaveValue(SENTENCE);
    await expect(suggestion(page)).toHaveCount(0);
    await expect(box(page)).not.toHaveAttribute("aria-describedby");
    await page.keyboard.press("Enter");
    await expect(box(page)).toBeFocused();
    await expectLimitSet(page);
  });

  test("a click takes the suggestion, Send sends it", async ({ page }) => {
    await openTerms(page);
    await suggestion(page).click();
    await expect(box(page)).toBeFocused();
    await expect(box(page)).toHaveValue(SENTENCE);
    await button(page, "Send").click();
    await expectLimitSet(page);
  });

  test("the sentence with spaces at either end still counts", async ({
    page,
  }) => {
    await openTerms(page);
    await box(page).fill(`  ${SENTENCE} `);
    await box(page).press("Enter");
    await expect(status(page)).toHaveText(
      "Terms updated: asks before a run passes 300 credits.",
    );
  });

  test("other text isn't sent, and the line under the box says why", async ({
    page,
  }) => {
    await openTerms(page);
    await box(page).fill("Check in first");
    await box(page).press("Enter");
    await expect(refused(page)).toBeVisible();
    await expect(box(page)).toHaveValue("Check in first");
    await expect(page.locator(".thread .bubble--user")).toHaveCount(1);
    await box(page).press("s");
    await expect(refused(page)).toHaveCount(0);
    await button(page, "Send").click();
    await expect(refused(page)).toBeVisible();
    await box(page).press("Shift+Enter");
    await expect(box(page)).toHaveValue("Check in firsts\n");
  });

  test("with text in the box, or once a limit is set, Tab moves on", async ({
    page,
  }) => {
    await openTerms(page);
    await box(page).fill("x");
    await box(page).press("Tab");
    await expect(button(page, "Send")).toBeFocused();
    await expect(box(page)).toHaveValue("x");

    await box(page).fill(SENTENCE);
    await box(page).press("Enter");
    await box(page).press("Tab");
    await expect(button(page, "Send")).toBeFocused();
    await expect(box(page)).toHaveValue("");
  });

  test("Shift+Tab always moves focus", async ({ page }) => {
    await openTerms(page);
    await box(page).focus();
    await page.keyboard.press("Shift+Tab");
    await expect(suggestion(page)).toBeFocused();
    await expect(box(page)).toHaveValue("");
  });

  test("after the limit, the thread keeps the order things were said", async ({
    page,
  }) => {
    await openTerms(page);
    await button(page, "Keep them out").click();
    await box(page).fill(SENTENCE);
    await box(page).press("Enter");
    await button(page, "Keep here, 11:00 your time").click();
    const today = page.locator(".thread > :nth-child(n+4)");
    await expect(today).toHaveText([
      "Today",
      "VViktorDone. Docs-only PRs stay out of the notes.Terms updated.",
      SENTENCE,
      "VViktorDone. If a run is about to pass 300 credits, I'll pause and ask first.Terms updated.Done. Drafts land here Fridays at 11:00 your time. The routine is paused.Terms updated.",
    ]);
  });
});

test("at 1280×800 a sent limit and Viktor's reply come into view", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openTerms(page);
  await box(page).fill(SENTENCE);
  await box(page).press("Enter");
  await expect
    .poll(() => between(page, page.locator(".thread .bubble--user").last()))
    .toBe(true);
  await expect
    .poll(() => between(page, page.locator(".reply-footer").last()))
    .toBe(true);
});

test.describe("the line's change highlight", () => {
  test("the changed part is ink on lavender, then fades back", async ({
    page,
  }) => {
    await openTerms(page);
    await button(page, "Keep here, 15:00 your time").click();
    const part = line(page).locator(".terms-part").first();
    await expect(part).toHaveCSS("background-color", LAVENDER);
    await expect(part).toHaveCSS("color", "rgb(39, 39, 42)");
    await expect(part).toHaveCSS("background-color", NONE, { timeout: 3_000 });
    await expect(part).toHaveCSS("color", QUIET);
  });

  test("the limit highlights only its own words", async ({ page }) => {
    await openTerms(page);
    await box(page).fill(SENTENCE);
    await box(page).press("Enter");
    await expect(line(page).locator(".terms-part--changed")).toHaveText(
      "Asks at 300 credits a run",
    );
  });

  test("with reduced motion the part changes with no highlight", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openTerms(page);
    await button(page, "Keep here, 15:00 your time").click();
    const part = line(page).locator(".terms-part").first();
    await expect(part).toHaveText("Fridays 15:00");
    await expect(part).toHaveCSS("background-color", NONE);
  });
});

test.describe("Start again, in the problem panel", () => {
  test("resets everything and moves focus to the job title", async ({
    page,
  }) => {
    await openTerms(page);
    await page.locator(".catch-up").click();
    await button(page, "Put them back").click();
    await button(page, "Keep the routine instead").click();
    await box(page).fill(SENTENCE);
    await box(page).press("Enter");
    await box(page).fill("half a thought");

    const panel = page.getByRole("region", { name: HEADING });
    await button(panel, "Start again").click();
    await expect(
      page.getByRole("heading", { name: "Planning poker release notes" }),
    ).toBeFocused();
    await expect(status(page)).toHaveText("Started again.");
    await expect(page.locator(".thread .thread-button")).toHaveCount(5);
    await expect(page.locator(".thread-date")).toHaveText(["Tue 8 Dec"]);
    await expect(page.locator(".bubble--marked")).toHaveCount(0);
    expect(await lineName(page)).toBe(
      "Terms: Fridays, 2 runs set · Asks before posting · About 150 – 300 credits a run",
    );
    await expect(box(page)).toHaveValue("");
    await expect(suggestion(page)).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Catch up: 2 open questions" }),
    ).toBeVisible();
  });

  for (const width of [360, 1280]) {
    test(`at ${String(width)}px the note sits under the button, under a rule`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await openTerms(page);
      const startAgain = button(page, "Start again");
      await expect(startAgain).toHaveCSS("white-space", "nowrap");
      await expect(startAgain).toHaveClass("thread-button");
      await expect(page.locator(".panel-demo")).toHaveCSS(
        "border-top",
        "1px solid rgb(231, 231, 232)",
      );
      const note = page.getByText(
        "Viktor's replies to your answers are scripted.",
      );
      const [buttonBox, noteBox] = await Promise.all([
        startAgain.boundingBox(),
        note.boundingBox(),
      ]);
      expect(noteBox?.y).toBeGreaterThanOrEqual(
        (buttonBox?.y ?? 0) + (buttonBox?.height ?? 0),
      );
      expect(Math.round(noteBox?.x ?? 0)).toBe(Math.round(buttonBox?.x ?? -1));
    });
  }

  test("the job column holds no demo bar", async ({ page }) => {
    await openTerms(page);
    const job = page.getByRole("region", {
      name: "Planning poker release notes",
    });
    await expect(
      job.getByRole("region", { name: "Demo controls" }),
    ).toHaveCount(0);
    await expect(page.locator(".demo")).toHaveCount(0);
    await expect(button(job, "Start again")).toHaveCount(0);
  });
});

test.describe("the job's header", () => {
  test("has a small lavender tile before the title, hidden from screen readers", async ({
    page,
  }) => {
    await openTerms(page);
    const tile = page.locator(".terms-header .job-tile");
    await expect(tile).toHaveAttribute("aria-hidden", "true");
    await expect(tile).toHaveCSS("width", "28px");
    await expect(tile).toHaveCSS("height", "28px");
    await expect(tile).toHaveCSS("border-radius", "8px");
    await expect(tile).toHaveCSS("background-color", LAVENDER);
    await expect(tile).toHaveCSS("color", VIOLET_TEXT);
    const [tileBox, titleBox] = await Promise.all([
      tile.boundingBox(),
      page.locator(".terms-title").boundingBox(),
    ]);
    expect(
      Math.round(
        (titleBox?.x ?? 0) - (tileBox?.x ?? 0) - (tileBox?.width ?? 0),
      ),
    ).toBe(10);
    await line(page).click();
    await expect(details(page).locator(".job-tile")).toHaveCount(0);
  });
});

test.describe("the opening highlight", () => {
  const parts = (page: Page) => line(page).locator(".terms-part");

  test("the whole line is ink on lavender once, then back", async ({
    page,
  }) => {
    await openTerms(page);
    await expect(parts(page)).toHaveCount(3);
    for (const part of await parts(page).all()) {
      await expect(part).toHaveCSS("background-color", LAVENDER);
      await expect(part).toHaveCSS("color", "rgb(39, 39, 42)");
    }
    for (const part of await parts(page).all()) {
      await expect(part).toHaveCSS("background-color", NONE, {
        timeout: 3_000,
      });
    }
    await expect(parts(page).first()).toHaveCSS("color", VIOLET_TEXT);
    await expect(parts(page).last()).toHaveCSS("color", QUIET);
  });

  test("not after Start again", async ({ page }) => {
    await openTerms(page);
    await button(page, "Keep them out").click();
    await button(page, "Start again").click();
    await expect(line(page)).not.toHaveClass(/terms-line--opening/);
    for (const part of await parts(page).all()) {
      await expect(part).toHaveCSS("background-color", NONE);
    }
  });

  test("again when the concept is switched to", async ({ page }) => {
    await openTerms(page);
    await page.getByRole("link", { name: /^What a run costs/ }).click();
    await page.getByRole("link", { name: /^The terms of the job/ }).click();
    await expect(parts(page).first()).toHaveCSS("background-color", LAVENDER);
  });

  test("not with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openTerms(page);
    for (const part of await parts(page).all()) {
      await expect(part).toHaveCSS("background-color", NONE);
    }
  });
});

test.describe("from the keyboard alone", () => {
  /** Presses `key` until `target` has focus. */
  async function pressTo(page: Page, target: Locator, key = "Tab") {
    for (let presses = 0; presses < 40; presses++) {
      await page.keyboard.press(key);
      if (
        await target.evaluate((element) => element === document.activeElement)
      )
        return;
    }
    throw new Error(`${key} never reached ${target.toString()}`);
  }

  test("the whole concept: Job details, both answers, the limit, Start again", async ({
    page,
  }) => {
    await openTerms(page);
    await pressTo(page, line(page));
    await page.keyboard.press("Enter");
    await expect(details(page)).toBeVisible();
    await expect(button(details(page), "Close")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(line(page)).toBeFocused();

    await pressTo(page, page.locator(".catch-up"));
    await page.keyboard.press("Enter");
    await expect(button(page, "Keep them out")).toBeFocused();
    await expect(page.locator("#question-docs")).toHaveClass(/bubble--marked/);

    await pressTo(page, button(page, "Put them back"));
    await page.keyboard.press("Enter");
    await expect(line(page)).toBeFocused();
    await pressTo(page, button(page, "Keep here, 15:00 your time"));
    await page.keyboard.press("Enter");
    await expect(line(page)).toBeFocused();
    await expect(status(page)).toHaveText("Terms updated: Fridays 15:00.");

    await pressTo(page, box(page));
    await page.keyboard.press("Tab");
    await expect(box(page)).toHaveValue(SENTENCE);
    await page.keyboard.press("Enter");
    await expect(box(page)).toBeFocused();
    await expect(status(page)).toHaveText(
      "Terms updated: asks before a run passes 300 credits.",
    );

    await pressTo(page, line(page), "Shift+Tab");
    await page.keyboard.press("Enter");
    await expect(details(page).locator(".unsettled")).toHaveCount(0);
    await page.keyboard.press("Escape");

    // Start again is in the problem panel, before the job.
    await pressTo(page, button(page, "Start again"), "Shift+Tab");
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("heading", { name: "Planning poker release notes" }),
    ).toBeFocused();
    await expect(status(page)).toHaveText("Started again.");
  });
});

test.describe("on a touch screen", () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 360, height: 740 },
  });

  test("the suggestion shows no Tab chip, and a tap uses it", async ({
    page,
  }) => {
    await openTerms(page);
    expect(
      await page.evaluate(() => matchMedia("(pointer: coarse)").matches),
    ).toBe(true);
    await expect(suggestion(page)).toBeVisible();
    await expect(suggestion(page).locator(".key")).toBeHidden();
    await suggestion(page).tap();
    await expect(box(page)).toHaveValue(SENTENCE);
    await expect(box(page)).toBeFocused();
    await button(page, "Send").tap();
    await expectLimitSet(page);
  });
});

test.describe("with a mouse", () => {
  test("the suggestion shows its Tab chip", async ({ page }) => {
    await openTerms(page);
    expect(
      await page.evaluate(() => matchMedia("(pointer: fine)").matches),
    ).toBe(true);
    await expect(suggestion(page).locator(".key")).toHaveText("Tab");
    await expect(suggestion(page).locator(".key")).toBeVisible();
  });
});
