import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Prototype } from "./App";
import { BANNER, ESTIMATING, PROBLEM, STRIP } from "./copy";

const html = renderToStaticMarkup(<Prototype view="cost" />);
const escape = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll("'", "&#x27;");
/** The page's text, without tags. */
const text = html.replace(/<[^>]+>/g, "").replaceAll("&#x27;", "'");

describe("the page", () => {
  it("opens with the banner, outside main", () => {
    expect(html.startsWith(`<header class="banner"><p>${escape(BANNER)}`)).toBe(
      true,
    );
  });

  it("labels the problem panel with its heading", () => {
    expect(html).toContain(
      '<section class="problem" aria-labelledby="problem-heading"><h1 id="problem-heading">',
    );
  });

  it("shows the problem panel word for word, as approved", () => {
    for (const line of [
      PROBLEM.heading,
      PROBLEM.intro,
      "A run was spending credits and I couldn't find Stop. It only appears when you hover over the grey status line.",
      "Setting up my first job used 1,507 credits, about 15% of my free credits. I found out only by asking (the answer cost 79 credits), and it pointed me to top-ups my plan can't buy.",
      "When I asked before a run, Viktor estimated 700 –⁠ 1,200 credits; the run used 524. It knows. It just doesn't say unless you ask, and the estimate alone cost 174.",
      PROBLEM.insight,
    ]) {
      expect(text).toContain(line);
    }
  });

  it("puts the figures of the three moments in bold", () => {
    const bold = [...html.matchAll(/<strong>([^<]*)<\/strong>/g)].map(
      ([, figure]) => figure,
    );
    expect(bold.slice(0, 5)).toEqual([
      "1,507",
      "79",
      "700 –⁠ 1,200",
      "524",
      "174",
    ]);
  });

  it("starts by working out the estimate, with Stop already on the composer", () => {
    expect(text).toContain(ESTIMATING);
    expect(text).toContain(STRIP.estimating);
    expect(html).toMatch(/<button type="button" class="stop">.*Stop<\/button>/);
    expect(html).not.toContain('role="meter"');
  });
});
