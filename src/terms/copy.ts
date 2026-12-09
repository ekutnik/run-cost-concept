import type { RichText } from "../copy";
import { formatClock, formatCredits as credits, formatRange } from "../format";
import { TERMS_SCENARIO as FACTS } from "./scenario";
import type { DocsAnswer, FridayAnswer } from "./state";

/**
 * Every string in the terms concept, word for word from spec v2
 * (handoff/spec-v2.md). Sentence case, no exclamation marks, no emoji.
 * Figures come from scenario.ts and go through format.ts.
 */

const strong = (text: string) => ({ strong: text });
/** An hour of the day as a clock: 11 → "11:00". */
const hour = (value: number) => `${String(value)}:00`;

const limit = credits(FACTS.limit.value);
const range = formatRange(FACTS.estimate.low.value, FACTS.estimate.high.value);
const routineAt = hour(FACTS.routineHour.value);
const checkInAt = hour(FACTS.checkInHour.value);
const prs = FACTS.docsOnlyPrs.value.map((pr) => `#${String(pr)}`);
/** "#109, #116 and #120" */
const prsInWords = `${prs.slice(0, -1).join(", ")} and ${prs.at(-1) ?? ""}`;

/** Spec v2 5.1: the concept nav, under the banner. */
export const NAV = {
  label: "Concepts",
  terms: { label: "The terms of the job", tag: "v2 · 10 Dec" },
  cost: { label: "What a run costs", tag: "v1 · 8 Dec" },
} as const;

/** Spec v2 5.2: the problem panel, figures and leads in bold. */
export const TERMS_PROBLEM = {
  heading: "Show the terms of the job in the job",
  intro:
    "I gave Viktor a job in plain words: draft release notes every Friday and post only after I approve. Two days later I wanted to check what we had agreed.",
  moments: [
    [
      strong("I had to ask."),
      " Viktor listed everything in one answer: the outcome, the schedule, three things it asks before doing, and about ",
      strong(range),
      " credits a run. None of it is on a screen. Asking cost ",
      strong(credits(FACTS.termsAnswerCost.value)),
      " credits, as much as Viktor expects a weekly run to cost.",
    ],
    [
      strong("Two runs were set for Friday"),
      `, because I had sent the request in two places. One is at ${routineAt} and one at ${checkInAt}, and only one is on the Routines page. Both stay on until I choose.`,
    ],
    [
      strong("Two of Viktor's questions were still open."),
      " Catch up took me straight to each one, which works well. What it can't show is which part of the job stays unsettled until I answer.",
    ],
  ] satisfies readonly RichText[],
  insight:
    "Viktor knows the terms and tracks its open questions. This concept puts the terms on one line under the job's title, with the full list in Job details. They stay plain words: to change one you tell Viktor, and the line changes when Viktor confirms.",
  tryIt:
    "Open the line under the title. Then answer one of the two questions, or press Tab in the message box and send the suggestion.",
  note: 'This is version 2. Version 1 looked only at what a run costs. It\'s still here, under "What a run costs". Cost turned out to be one term among several.',
};

/** Spec v2 5.3 and 5.4: the job, its title and the thread's date lines. */
export const TERMS_JOB = {
  title: "Planning poker release notes",
  setUpOn: FACTS.setUpOn.value,
  today: "Today",
  request: FACTS.request.value,
  lockedIn: FACTS.lockedIn.value,
} as const;

/** Spec v2 5.3: the terms line under the title. */
export const LINE = {
  /** Visually hidden: starts the line's accessible name. */
  prefix: "Terms: ",
  schedule: {
    open: "Fridays, 2 runs set",
    here11: `Fridays ${routineAt}`,
    here15: `Fridays ${checkInAt}`,
    routine: `Fridays ${routineAt}, as a routine`,
  } satisfies Record<FridayAnswer | "open", string>,
  asking: "Asks before posting",
  credits: `About ${range} credits a run`,
  limit: `Asks at ${limit} credits a run`,
  separator: " · ",
};

/** Spec v2 5.4: Viktor's two questions (real, shortened) and their buttons. */
export const QUESTION = {
  docs: {
    text: [
      `Eva, the draft leaves out ${prsInWords}, the PRs that only changed docs. I'd keep it that way, since it reads cleaner. Keep them out or put them back?`,
    ],
    answers: { out: "Keep them out", back: "Put them back" },
  },
  friday: {
    text: [
      `Eva, two things are set up for Friday, not one: a routine at ${routineAt} your time and this job's check-in at ${checkInAt}. Neither one posts to #releases. Both wait for your yes. `,
      strong("I'd keep this job's draft and pause the routine"),
      ", so all approvals stay in one place. What time should it land?",
    ],
    answers: {
      here11: `Keep here, ${routineAt} your time`,
      here15: `Keep here, ${checkInAt} your time`,
      routine: "Keep the routine instead",
    },
  },
} as const satisfies Record<
  string,
  { text: RichText; answers: Record<string, string> }
>;

/** In place of a question's buttons once it is answered. */
export const answered = (label: string) => `You · ${label}`;

/** Spec v2 5.4: Viktor's replies. Illustrative. */
export const REPLY = {
  docs: {
    out: "Done. Docs-only PRs stay out of the notes.",
    back: `Done. ${prsInWords} are back in the draft.`,
  } satisfies Record<DocsAnswer, string>,
  friday: {
    here11: `Done. Drafts land here Fridays at ${routineAt} your time. The routine is paused.`,
    here15: `Done. Drafts land here Fridays at ${checkInAt} your time. The routine is paused.`,
    routine: `Done. The routine keeps Fridays at ${routineAt} your time, and its drafts land in the Viktor chat. This job's check-in is off.`,
  } satisfies Record<FridayAnswer, string>,
  limit: `Done. If a run is about to pass ${limit} credits, I'll pause and ask first.`,
  footer: "Terms updated.",
};

/** Spec v2 5.5: Job details. */
export const DETAILS = {
  close: "Close",
  heading: "Terms",
  subheading: "What Viktor understood from your words.",
  labels: {
    outcome: "Outcome",
    runs: "Runs",
    asksFirst: "Asks first",
    withoutAsking: "Without asking",
    credits: "Credits",
  },
  outcome: `Weekly release notes for ${FACTS.repo.value}, from that week's merged PRs and commits.`,
  docs: {
    open: `Docs-only PRs (${prs.join(", ")}) are left out for now.`,
    out: "Docs-only PRs are left out.",
    back: "Docs-only PRs are included.",
  } satisfies Record<DocsAnswer | "open", string>,
  slack: "Can't post yet: Slack isn't connected.",
  runs: {
    open: `Two runs are set for Friday: ${routineAt} as a routine and ${checkInAt} in this job. Both stay on until you choose.`,
    here11: `Fridays at ${routineAt}, your time. The routine is paused.`,
    here15: `Fridays at ${checkInAt}, your time. The routine is paused.`,
    routine: `Fridays at ${routineAt}, your time, as a routine. Drafts land in the Viktor chat.`,
  } satisfies Record<FridayAnswer | "open", string>,
  asksFirst: FACTS.asksFirst.value,
  withoutAsking: FACTS.withoutAsking.value,
  estimate: `About ${range} a run`,
  used: `${credits(FACTS.usedSoFar.value)} used so far. No limit set.`,
  usedWithLimit: `${credits(FACTS.usedSoFar.value)} used so far. Asks before a run passes ${limit}.`,
  nothingSpent: "Nothing is spent while Viktor waits on you.",
  notSettled: "Not settled.",
  seeQuestion: "See the question",
  source: {
    request: `From your request, ${FACTS.setUpOn.value}`,
    viktor: "Added by Viktor",
    estimate: "Viktor's estimate",
    agreed: (at: number) => `Agreed today, ${formatClock(at)}`,
    set: (at: number) => `Set today, ${formatClock(at)}`,
  },
  footer: [
    "To change a term, tell Viktor in the job. The terms update when Viktor confirms.",
    "Access, Model and Mute stay here as they are today.",
  ],
} as const;

/** Spec v2 5.7: the Catch up chip above the message box. */
export const CATCH_UP = {
  label: "Catch up",
  name: (open: number) =>
    `Catch up: ${String(open)} open question${open === 1 ? "" : "s"}`,
};

/** Spec v2 5.6: the message box, its suggestion and the limit sentence. */
export const TERMS_COMPOSER = {
  /** No placeholder in this concept: the box's name. */
  label: "Message Viktor",
  suggestion: `Check in with me before a run spends more than ${limit} credits.`,
  /** The small chip after the suggestion. */
  key: "Tab",
  /** Starts the suggestion button's accessible name. */
  use: "Use the suggestion: ",
  /** Visually hidden; the box points at it with aria-describedby. */
  hint: "Press Tab to use the suggestion.",
  onlySuggested: "Only the suggested message can be sent in this concept.",
} as const;

/** Spec v2 5.8: the demo controls. */
export const TERMS_DEMO = {
  note: "Not part of the proposal. Viktor's replies to your answers are scripted.",
  startAgain: "Start again",
} as const;

/** Spec v2 5.1: the page's title, by concept. index.html carries the terms one. */
export const TITLE = {
  terms: "The terms of the job, on screen: concept prototype by Eva Kutnik",
  cost: "Run cost in the job: concept prototype by Eva Kutnik",
} as const;

/** Spec v2 5.9: what the live region says when a term changes. */
export const UPDATED = {
  docs: {
    out: "Terms updated: docs-only PRs are left out.",
    back: "Terms updated: docs-only PRs are included.",
  } satisfies Record<DocsAnswer, string>,
  friday: (answer: FridayAnswer) => `Terms updated: ${LINE.schedule[answer]}.`,
  limit: `Terms updated: asks before a run passes ${limit} credits.`,
  startedAgain: "Started again.",
};
