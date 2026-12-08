import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { BANNER, PROBLEM } from "./copy";

const html = renderToStaticMarkup(<App />);
const text = (value: string) =>
  value.replaceAll("&", "&amp;").replaceAll("'", "&#x27;");

describe("the page", () => {
  it("opens with the banner, outside main", () => {
    expect(html.startsWith(`<header class="banner"><p>${text(BANNER)}`)).toBe(
      true,
    );
  });

  it("labels the problem panel with its heading", () => {
    expect(html).toContain(
      '<section class="problem" aria-labelledby="problem-heading"><h1 id="problem-heading">',
    );
  });

  it("shows every line of the problem panel", () => {
    for (const line of [
      PROBLEM.heading,
      PROBLEM.intro,
      ...PROBLEM.moments,
      PROBLEM.insight,
    ]) {
      expect(html).toContain(text(line));
    }
  });
});
