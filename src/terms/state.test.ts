import { describe, expect, it } from "vitest";
import {
  answerTo,
  initialTerms,
  nextToLook,
  openQuestions,
  reduce,
  type TermsEvent,
  type TermsState,
} from "./state";

const play = (...events: TermsEvent[]): TermsState =>
  events.reduce(reduce, initialTerms);

describe("the opening state", () => {
  it("has both questions open, nothing said, no send note, no restarts", () => {
    expect(openQuestions(initialTerms)).toEqual(["docs", "friday"]);
    expect(initialTerms.said).toEqual([]);
    expect(initialTerms.sendNote).toBe(false);
    expect(initialTerms.restarts).toBe(0);
    expect(initialTerms.lookingAt).toBeUndefined();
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

describe("setLimit", () => {
  it("records the limit, and when, after any answers", () => {
    const state = play(
      { type: "answerDocs", answer: "out", at: 1 },
      { type: "setLimit", at: 4 },
    );
    expect(answerTo(state, "limit")).toEqual({ question: "limit", at: 4 });
    expect(state.said.map((said) => said.question)).toEqual(["docs", "limit"]);
  });

  it("isn't a question: both questions stay open", () => {
    expect(openQuestions(play({ type: "setLimit", at: 4 }))).toEqual([
      "docs",
      "friday",
    ]);
  });

  it("clears the send note", () => {
    expect(
      play({ type: "refuseSend" }, { type: "setLimit", at: 4 }).sendNote,
    ).toBe(false);
  });

  it("a second limit changes nothing", () => {
    const once = play({ type: "setLimit", at: 4 });
    expect(reduce(once, { type: "setLimit", at: 9 })).toBe(once);
  });
});

describe("reset", () => {
  it("goes back to the opening state and counts the restart", () => {
    const state = play(
      { type: "answerDocs", answer: "back", at: 1 },
      { type: "answerFriday", answer: "routine", at: 2 },
      { type: "setLimit", at: 3 },
      { type: "refuseSend" },
      { type: "reset" },
    );
    expect(state).toEqual({
      said: [],
      sendNote: false,
      restarts: 1,
      lookingAt: undefined,
    });
    expect(openQuestions(state)).toEqual(["docs", "friday"]);
  });

  it("counts every restart", () => {
    expect(play({ type: "reset" }, { type: "reset" }).restarts).toBe(2);
  });
});

describe("lookAt and nextToLook (Catch up)", () => {
  it("first goes to the first open question", () => {
    expect(nextToLook(initialTerms)).toBe("docs");
  });

  it("marks the question it goes to", () => {
    expect(play({ type: "lookAt", question: "docs" }).lookingAt).toBe("docs");
  });

  it("each next goes to the open question after the marked one, round again", () => {
    const atDocs = play({ type: "lookAt", question: "docs" });
    expect(nextToLook(atDocs)).toBe("friday");
    const atFriday = reduce(atDocs, { type: "lookAt", question: "friday" });
    expect(nextToLook(atFriday)).toBe("docs");
  });

  it("with one question open, always goes to it", () => {
    const state = play(
      { type: "answerDocs", answer: "out", at: 1 },
      { type: "lookAt", question: "friday" },
    );
    expect(nextToLook(state)).toBe("friday");
  });

  it("with nothing open, goes nowhere", () => {
    expect(
      nextToLook(
        play(
          { type: "answerDocs", answer: "out", at: 1 },
          { type: "answerFriday", answer: "here15", at: 2 },
        ),
      ),
    ).toBeUndefined();
  });

  it("the same question again changes nothing", () => {
    const once = play({ type: "lookAt", question: "friday" });
    expect(reduce(once, { type: "lookAt", question: "friday" })).toBe(once);
  });

  it("an answered question can't be marked", () => {
    const answered = play({ type: "answerDocs", answer: "back", at: 1 });
    expect(reduce(answered, { type: "lookAt", question: "docs" })).toBe(
      answered,
    );
  });

  it("answering the marked question takes the mark away", () => {
    const state = play(
      { type: "lookAt", question: "docs" },
      { type: "answerDocs", answer: "out", at: 1 },
    );
    expect(state.lookingAt).toBeUndefined();
    expect(nextToLook(state)).toBe("friday");
  });

  it("answering the other question keeps the mark", () => {
    expect(
      play(
        { type: "lookAt", question: "friday" },
        { type: "answerDocs", answer: "out", at: 1 },
      ).lookingAt,
    ).toBe("friday");
  });

  it("the limit, typing and a refused send keep the mark", () => {
    expect(
      play(
        { type: "lookAt", question: "docs" },
        { type: "setLimit", at: 1 },
        { type: "typed" },
        { type: "refuseSend" },
      ).lookingAt,
    ).toBe("docs");
  });

  it("Start again takes the mark away", () => {
    expect(
      play({ type: "lookAt", question: "docs" }, { type: "reset" }).lookingAt,
    ).toBeUndefined();
  });
});
