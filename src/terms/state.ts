/**
 * The terms concept's state (spec v2 section 7). What Eva said, in order:
 * the thread shows Viktor's replies in that order, and the terms are derived
 * from it. The reducer below is the only place it changes. No timers.
 */

/** Viktor's two open questions, in the thread's order. */
export type Question = "docs" | "friday";
export const QUESTIONS: readonly Question[] = ["docs", "friday"];

export type DocsAnswer = "out" | "back";
export type FridayAnswer = "here11" | "here15" | "routine";

/**
 * What Eva said, and when (a clock reading in ms): an answer to one of
 * Viktor's questions, or the suggested limit sentence.
 */
export type Said =
  | {
      readonly question: "docs";
      readonly answer: DocsAnswer;
      readonly at: number;
    }
  | {
      readonly question: "friday";
      readonly answer: FridayAnswer;
      readonly at: number;
    }
  | { readonly question: "limit"; readonly at: number };

export interface TermsState {
  readonly said: readonly Said[];
  /** Send was pressed: the line under the message box says why not. */
  readonly sendNote: boolean;
  /** How many times Start again was pressed: the message box starts empty. */
  readonly restarts: number;
  /**
   * The question Catch up or "See the question" last went to, marked until
   * it is answered (spec v2 5.7).
   */
  readonly lookingAt: Question | undefined;
}

export type TermsEvent =
  | {
      readonly type: "answerDocs";
      readonly answer: DocsAnswer;
      readonly at: number;
    }
  | {
      readonly type: "answerFriday";
      readonly answer: FridayAnswer;
      readonly at: number;
    }
  /** The suggested sentence is sent: Viktor will ask at the limit. */
  | { readonly type: "setLimit"; readonly at: number }
  /** Catch up or "See the question" goes to a question and marks it. */
  | { readonly type: "lookAt"; readonly question: Question }
  /** Send or Enter with any other text: nothing is sent. */
  | { readonly type: "refuseSend" }
  /** Anything typed in the message box. */
  | { readonly type: "typed" }
  /** Start again: back to the opening state. */
  | { readonly type: "reset" };

export const initialTerms: TermsState = {
  said: [],
  sendNote: false,
  restarts: 0,
  lookingAt: undefined,
};

/** What Eva said about `question`, or undefined if nothing yet. */
export function answerTo<Q extends Said["question"]>(
  state: TermsState,
  question: Q,
): Extract<Said, { question: Q }> | undefined {
  return state.said.find(
    (said): said is Extract<Said, { question: Q }> =>
      said.question === question,
  );
}

/** The questions still waiting on Eva, in the thread's order. */
export function openQuestions(state: TermsState): readonly Question[] {
  return QUESTIONS.filter(
    (question) => answerTo(state, question) === undefined,
  );
}

/**
 * Where Catch up goes next: the open question after the one it last went
 * to, round again; the first open one if none is marked.
 */
export function nextToLook(state: TermsState): Question | undefined {
  const open = openQuestions(state);
  const marked =
    state.lookingAt === undefined ? -1 : open.indexOf(state.lookingAt);
  return open[(marked + 1) % open.length];
}

/**
 * Adds what Eva said; an answer, or a limit, is given once. Answering the
 * marked question takes its mark away.
 */
function answer(state: TermsState, said: Said): TermsState {
  if (answerTo(state, said.question) !== undefined) return state;
  return {
    ...state,
    said: [...state.said, said],
    lookingAt: state.lookingAt === said.question ? undefined : state.lookingAt,
  };
}

export function reduce(state: TermsState, event: TermsEvent): TermsState {
  switch (event.type) {
    case "answerDocs":
      return answer(state, {
        question: "docs",
        answer: event.answer,
        at: event.at,
      });
    case "answerFriday":
      return answer(state, {
        question: "friday",
        answer: event.answer,
        at: event.at,
      });
    case "setLimit": {
      const next = answer(state, { question: "limit", at: event.at });
      return next.sendNote ? { ...next, sendNote: false } : next;
    }
    case "lookAt":
      // Only an open question can be gone to, and marked.
      return state.lookingAt === event.question ||
        answerTo(state, event.question) !== undefined
        ? state
        : { ...state, lookingAt: event.question };
    case "refuseSend":
      return state.sendNote ? state : { ...state, sendNote: true };
    case "typed":
      return state.sendNote ? { ...state, sendNote: false } : state;
    case "reset":
      return { ...initialTerms, restarts: state.restarts + 1 };
  }
}
