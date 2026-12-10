import { afterEach, describe, expect, it, vi } from "vitest";
import { viewOf, watchHash } from "./view";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("viewOf", () => {
  it("shows what a run costs for #cost", () => {
    expect(viewOf("#cost")).toBe("cost");
  });

  it.each(["", "#", "#terms", "#Cost", "#cost/", "#anything"])(
    "shows the terms for %j",
    (hash) => {
      expect(viewOf(hash)).toBe("terms");
    },
  );
});

describe("watchHash", () => {
  it("reports each hash change until it is stopped", () => {
    const target = new EventTarget();
    vi.stubGlobal("window", target);
    const onChange = vi.fn();
    const stop = watchHash(onChange);
    target.dispatchEvent(new Event("hashchange"));
    target.dispatchEvent(new Event("hashchange"));
    expect(onChange).toHaveBeenCalledTimes(2);
    stop();
    target.dispatchEvent(new Event("hashchange"));
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it("ignores other events", () => {
    const target = new EventTarget();
    vi.stubGlobal("window", target);
    const onChange = vi.fn();
    watchHash(onChange);
    target.dispatchEvent(new Event("popstate"));
    expect(onChange).not.toHaveBeenCalled();
  });
});
