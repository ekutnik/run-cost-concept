import {
  formatClock,
  formatCredits as credits,
  formatRange,
  formatSeconds,
  formatShare,
} from "./format";
import { SCENARIO } from "./run/scenario";
import type { Outcome } from "./run/scenario";
import type { Milestone } from "./run/state";

/**
 * Every string on the page, word for word from the spec (handoff/spec.md).
 * Sentence case, no exclamation marks, no emoji. Figures come from
 * scenario.ts.
 */

const { firstNight, repo, estimate, balance } = SCENARIO;
const estimateRange = formatRange(estimate.low.value, estimate.high.value);

/** Text with some parts in bold. */
export type RichText = readonly (
  | string
  | { readonly strong: string }
  | { readonly link: string; readonly href: string }
)[];
const strong = (text: string) => ({ strong: text });

/** Spec section 4: always visible, at the top of the page. */
export const BANNER =
  "Concept prototype by Eva Kutnik, built after using Viktor Jobs on the free plan. Not made by or affiliated with Viktor.";

/** Spec section 11: the problem panel, as approved, figures in bold. */
export const PROBLEM: {
  readonly heading: string;
  readonly intro: string;
  readonly moments: readonly RichText[];
  readonly insight: string;
  readonly tryIt: string;
} = {
  heading: "Show the cost where the work happens",
  intro:
    "I used Viktor Jobs for one night on the free plan. Three moments made me hesitate:",
  moments: [
    [
      "A run was spending credits and I couldn't find Stop. It only appears when you hover over the grey status line.",
    ],
    [
      "Setting up my first job used ",
      strong(credits(firstNight.setupCost.value)),
      ` credits, about ${formatShare(firstNight.setupCost.value, firstNight.freeCredits.value)} of my free credits. I found out only by asking (the answer cost `,
      strong(credits(firstNight.balanceAnswerCost.value)),
      " credits), and it pointed me to top-ups my plan can't buy.",
    ],
    [
      "When I asked before a run, Viktor estimated ",
      strong(estimateRange),
      " credits; the run used ",
      strong(credits(SCENARIO.underRun.total.value)),
      ". It knows. It just doesn't say unless you ask, and the estimate alone cost ",
      strong(credits(firstNight.estimateAnswerCost.value)),
      ".",
    ],
  ],
  insight:
    "Viktor already has the estimate, the count per run and a cheaper preset for routine work. This concept puts them in the job: an estimate before it starts, a running count with Stop always in view, a pause at a limit you set, and a receipt that shows how to spend less next time.",
  tryIt:
    "Press Start to try it. The demo controls under the message box choose how the run ends.",
};

/** Spec 5.1: the job and my message. */
export const JOB = {
  title: "CHANGELOG for planning-poker",
  request:
    "Write a CHANGELOG.md for the whole history of ekutnik/planning-poker.",
  /** The accessible name of my message. */
  you: "Eva",
  viktor: "Viktor",
  avatar: "V",
} as const;

/** Spec 5.2: Viktor's status line while it works out the estimate. */
export const ESTIMATING = "Working out what this will cost…";

/** Spec 5.3: the estimate, one sentence with the limit set inside it. */
export const ESTIMATE = {
  lead: "Eva, this should take ",
  range: `${estimateRange} credits`,
  /** Between the range and the "Pause at" choice. */
  balance: ` of your ${credits(balance.value)}. I'll pause and ask if it reaches `,
  end: ".",
  pauseAt: "Pause at",
  start: "Start",
  notNow: "Not now",
  declined: "Not started. Nothing was spent.",
  how: "How I worked this out",
  reasoning: `${credits(repo.releases.value)} releases, ${credits(repo.pullRequests.value)} PRs and ${credits(repo.commits.value)} commits. Every release already has notes, which keeps it cheap. It goes over ${credits(estimate.high.value)} only if the notes and the commits disagree a lot.`,
} as const;

/** Viktor's reply on Start, as in the design reference. */
export function onIt(limit: number): string {
  return `On it. I'll pause at ${credits(limit)}.`;
}

/** Spec 5.4: the composer's input area. */
export const COMPOSER = {
  placeholder: "Add to what I'm doing",
  /** The model label: Smart, or Balanced once the job uses it (spec 5.6). */
  model: "Smart",
  balancedModel: "Balanced",
  send: "Send",
  /** The tooltip on Send and on the model label: neither does anything here. */
  notInConcept: "Not part of this concept",
  /** Spec 5.10: under the composer when Send or Enter is pressed. */
  unavailable: "Sending a message isn't part of this concept.",
} as const;

/** Spec 5.4: the status strip and the meter. */
export const STRIP = {
  estimating: "Working out the estimate",
  steps: [
    `Reading ${credits(repo.releases.value)} releases`,
    `Checking ${credits(repo.pullRequests.value)} PRs against the notes`,
    "Writing CHANGELOG.md",
  ],
  paused: "Paused",
  /** After the count, on screens 40rem and wider: what the meter's band is. */
  estimateNote: ` · estimate ${estimateRange}`,
  stop: "Stop",
  stopping: "Stopping…",
  meter: "Credits used",
} as const;

/** "412 credits". */
export function count(value: number): string {
  return `${credits(value)} credits`;
}

/** "412 of 1,500 credits; estimate 700 to 1,200". */
export function meterText(value: number, limit: number): string {
  return `${credits(value)} of ${credits(limit)} credits; estimate ${credits(estimate.low.value)} to ${credits(estimate.high.value)}`;
}

/** Spec 5.5 and 5.8: the receipt line after Stop. */
export const STOPPED = {
  afterRun: (ms: number, value: number) =>
    `Stopped after ${formatSeconds(ms)} · ${credits(value)} credits.`,
  atLimit: (value: number) => `Stopped at ${credits(value)} credits.`,
  nothingTouched: "Nothing was written and the repo wasn't touched.",
  nothingWritten: "Nothing was written.",
  startAgain: "Start again",
} as const;

/** Spec 5.6 and 5.7: Viktor's message when the run is done. */
export const DONE = {
  ready: `Eva, CHANGELOG.md is ready: all ${credits(repo.releases.value)} releases, v0.1.0 to v1.1.1. Two entries didn't match git (#101, #120); I put both where git has them.`,
  /** Spec 5.7: in place of `ready` when the run went over the estimate. */
  readyOver: `Eva, CHANGELOG.md is ready: all ${credits(repo.releases.value)} releases, v0.1.0 to v1.1.1. The notes and the commits disagreed in ${credits(SCENARIO.overRun.disagreements.value)} places; I checked each one and went with git.`,
  file: "CHANGELOG.md",
  fileType: "Markdown",
  suggestion: [
    "Running this again? ",
    strong("Balanced costs less"),
    " for routine work like this.",
  ] satisfies RichText,
  useBalanced: "Use Balanced for this job",
  balanced: "This job will use Balanced from its next run.",
} as const;

/** Spec 5.6–5.8: the receipt line when the run is done. */
export const RECEIPT = {
  lead: (value: number) => `${credits(value)} credits`,
  under: `under the ${estimateRange} estimate`,
  over: (value: number) =>
    `${credits(value - estimate.high.value)} over the ${estimateRange} estimate`,
  pastLimit: (value: number, limit: number) =>
    `${credits(value - estimate.high.value)} over the estimate, after you let it go past ${credits(limit)}`,
  details: "Details",
  /** The real run's Usage row: the two parts add up to the receipt. */
  breakdown: `Viktor ${credits(SCENARIO.underRun.viktor.value)} · Subagents ${credits(SCENARIO.underRun.subagents.value)} · ${credits(balance.value - SCENARIO.underRun.total.value)} left`,
} as const;

/** Spec 5.8: paused at the limit. */
export const PAUSED = {
  message: (limit: number): RichText => [
    `Paused at ${credits(limit)} credits, the limit you set. The notes and the commits disagree more than I expected. `,
    strong(
      `Finishing should take about ${credits(SCENARIO.limitRun.finishEstimate.value)} more.`,
    ),
  ],
  continueTo: (limit: number) => `Continue, up to ${credits(limit)}`,
  stopHere: "Stop here",
  waiting: "Nothing is spent while I wait. If you don't answer, I stay paused.",
  since: (at: number) => `Waiting since ${formatClock(at)}.`,
} as const;

/** Spec 5.9: the failed run. */
export const FAILED = {
  lead: (value: number) => `Couldn't finish · ${credits(value)} credits.`,
  detail: `GitHub stopped answering after ${credits(SCENARIO.failedRun.afterMinutes.value)} min. Nothing was written.`,
  tryAgain: "Try again",
} as const;

/** Spec 5.10: the demo controls, a two-row bar under the composer. */
export const DEMO: {
  readonly heading: string;
  readonly note: string;
  readonly cue: string;
  readonly legend: string;
  readonly outcomes: Readonly<Record<Outcome, string>>;
  readonly runAgain: string;
} = {
  heading: "Demo controls",
  note: "Not part of the proposal. Scripted and faster than real time.",
  /** In place of the note once a run has ended, until the estimate is back. */
  cue: "That's one ending. Choose another and run again.",
  legend: "How the run ends",
  outcomes: {
    under: "Under the estimate (real)",
    over: "Over the estimate",
    limit: "Reaches the limit",
    fails: "Fails",
  },
  runAgain: "Run again",
};

/**
 * Spec 5.4: what the live region says, milestones only. An ending is
 * followed by the demo controls' cue (spec 5.10).
 */
export function announcement(milestone: Milestone): string {
  switch (milestone.kind) {
    case "started":
      return "Started";
    case "pastEstimate":
      return "Past the estimate";
    case "paused":
      return `Paused at ${credits(milestone.credits)} credits`;
    case "done":
      return `Done. ${DEMO.cue}`;
    case "stopped":
      return `Stopped. ${DEMO.cue}`;
    case "failed":
      return `Couldn't finish. ${DEMO.cue}`;
  }
}
