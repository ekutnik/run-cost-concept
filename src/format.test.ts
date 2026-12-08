import { describe, expect, it } from "vitest";
import {
  formatClock,
  formatCredits,
  formatRange,
  formatSeconds,
  formatShare,
} from "./format";

describe("formatting", () => {
  it("groups thousands the British way", () => {
    expect(formatCredits(8_053)).toBe("8,053");
    expect(formatCredits(524)).toBe("524");
  });

  it("joins a range with an en dash that cannot wrap", () => {
    expect(formatRange(700, 1_200)).toBe("700 –⁠ 1,200");
  });

  it("gives a share as a whole percentage", () => {
    expect(formatShare(1_507, 10_000)).toBe("15%");
  });

  it("gives whole seconds, never zero", () => {
    expect(formatSeconds(16_000)).toBe("16 s");
    expect(formatSeconds(15_600)).toBe("16 s");
    expect(formatSeconds(200)).toBe("1 s");
  });

  it("gives a clock time as HH:MM, local time", () => {
    expect(formatClock(new Date(2026, 11, 8, 0, 58, 30).getTime())).toBe(
      "00:58",
    );
  });
});
