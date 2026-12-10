import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Read from disk: Vitest turns every CSS import into an empty string.
const read = (file: string) =>
  readFileSync(new URL(file, import.meta.url), "utf8");
const tokens = read("./tokens.css");

/** Every colour token and its value, in the order defined. */
const colours = [
  ...tokens.matchAll(/^\s*--([a-z-]+):\s*(#[0-9a-f]{6});/gm),
].map(([, name = "", value = ""]) => ({ name, value }));
const palette = new Map(colours.map(({ name, value }) => [name, value]));

function luminance(hex: string): number {
  const channel = (offset: number) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrast(fore: string, back: string): number {
  const value = (name: string) => {
    const hex = palette.get(name);
    if (hex === undefined) throw new Error(`no colour token --${name}`);
    return luminance(hex);
  };
  const [light = 0, dark = 0] = [value(fore), value(back)].sort(
    (a, b) => b - a,
  );
  return (light + 0.05) / (dark + 0.05);
}

/** Each "N:1 on --name" figure in a colour token's comment. */
const stated = [
  ...tokens.matchAll(/^\s*--([a-z-]+):\s*#[0-9a-f]{6};\s*\/\*(.*)\*\//gm),
].flatMap(([, fore = "", comment = ""]) =>
  [...comment.matchAll(/([\d.]+):1 on --([a-z-]+)/g)].map(
    ([, ratio = "", back = ""]) => [fore, back, Number(ratio)] as const,
  ),
);

describe("colour tokens", () => {
  it("defines each colour once", () => {
    const values = colours.map(({ value }) => value);
    const names = colours.map(({ name }) => name);
    // --on-user-bubble is white on purpose: the one shared value, by name.
    expect(new Set(names).size).toBe(names.length);
    expect(
      values.filter((value, index) => values.indexOf(value) !== index),
    ).toEqual(["#ffffff"]);
  });

  it("states contrast figures for every colour that is text or an icon", () => {
    expect(new Set(stated.map(([fore]) => fore))).toEqual(
      new Set([
        "on-user-bubble",
        "ink",
        "quiet",
        "violet-text",
        "violet",
        "ok",
      ]),
    );
  });

  it.each(stated)("%s on %s is %s:1, as its comment says", (f, b, ratio) => {
    expect(Math.abs(contrast(f, b) - ratio)).toBeLessThan(0.06);
  });

  it.each([
    ["ink", "bg"],
    ["ink", "bubble"],
    ["ink", "lavender"],
    ["quiet", "bg"],
    ["quiet", "bubble"],
    ["violet-text", "bg"],
    ["violet-text", "bubble"],
    ["violet-text", "lavender"],
    ["on-user-bubble", "user-bubble"],
  ])("text %s on %s is at least 4.5:1", (fore, back) => {
    expect(contrast(fore, back)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("stylesheets", () => {
  const sheets = readdirSync(new URL("./", import.meta.url)).filter(
    (file) => file.endsWith(".css") && file !== "tokens.css",
  );

  it.each(sheets)("%s takes every colour from a token", (file) => {
    expect(read(`./${file}`)).not.toMatch(/#[0-9a-f]{3,8}\b|rgb|hsl/i);
  });
});
