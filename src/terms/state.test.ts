import { describe, expect, it } from "vitest";
import {
  answerTo,
  initialTerms,
  openQuestions,
  reduce,
  type TermsEvent,
  type TermsState,
} from "./state";

const play = (...events: TermsEvent[]): TermsState =>
  events.reduce(reduce, initialTerms);

describe("the opening state", () => {
  it("has both questions open, nothing said and no send note", () => {
    expect(openQuestions(initialTerms)).toEqual(["docs", "friday"]);
    expect(initialTerms.said).toEqual([]);
    expect(initialTerms.sendNote).toBe(false);
  });
});

describe("answerDocs", () => {
  it.each(["out", "back"] as const)("records %s, and when", (choice) => {
    const state = play({ type: "answerDocs", answer: choice, at: 5 });
    expect(answerTo(state, "docs")).toEqual({
      question: "docs",
      answer: choice,
      at: 5,
    });
    expect(openQuestions(state)).toEqual(["friday"]);
  });

  it("keeps the first answer: a second one changes nothing", () => {
    const once = play({ type: "answerDocs", answer: "out", at: 5 });
    expect(reduce(once, { type: "answerDocs", answer: "back", at: 9 })).toBe(
      once,
    );
  });
});

describe("answerFriday", () => {
  it.each(["here11", "here15", "routine"] as const)(
    "records %s, and when",
    (choice) => {
      const state = play({ type: "answerFriday", answer: choice, at: 7 });
      expect(answerTo(state, "friday")).toEqual({
        question: "friday",
        answer: choice,
        at: 7,
      });
      expect(openQuestions(state)).toEqual(["docs"]);
    },
  );

  it("keeps the first answer: a second one changes nothing", () => {
    const once = play({ type: "answerFriday", answer: "here15", at: 7 });
    expect(
      reduce(once, { type: "answerFriday", answer: "routine", at: 9 }),
    ).toBe(once);
  });
});

describe("the order of answers", () => {
  it("is kept, so the thread shows replies in the order given", () => {
    const state = play(
      { type: "answerFriday", answer: "here11", at: 1 },
      { type: "answerDocs", answer: "back", at: 2 },
    );
    expect(state.said.map((said) => said.question)).toEqual(["friday", "docs"]);
    expect(openQuestions(state)).toEqual([]);
  });
});

describe("the send note", () => {
  it("shows after refuseSend, once", () => {
    const shown = play({ type: "refuseSend" });
    expect(shown.sendNote).toBe(true);
    expect(reduce(shown, { type: "refuseSend" })).toBe(shown);
  });

  it("goes when something is typed; typing with no note changes nothing", () => {
    expect(play({ type: "refuseSend" }, { type: "typed" }).sendNote).toBe(
      false,
    );
    expect(reduce(initialTerms, { type: "typed" })).toBe(initialTerms);
  });

  it("is left alone by an answer", () => {
    const state = play(
      { type: "refuseSend" },
      { type: "answerDocs", answer: "out", at: 1 },
    );
    expect(state.sendNote).toBe(true);
  });
});
