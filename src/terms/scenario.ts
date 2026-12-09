/**
 * Every figure and fact in the terms concept, as in spec v2 section 9. Real
 * ones come from Eva's own job on 8 and 9 Dec 2026: her request, Viktor's
 * replies, and Settings → Usage. Viktor's replies to a click are
 * illustrative, and so is every "Agreed today" time (the clock at the click).
 * Two real facts are sentences, not figures, so they live in copy.ts only:
 * Slack isn't connected, and nothing is spent while Viktor waits (Viktor's
 * Jobs page; Eva's total stayed at 3,198 for two days).
 */

export interface Fact<T> {
  readonly value: T;
  readonly source: "real" | "illustrative";
}

const real = <T>(value: T): Fact<T> => ({ value, source: "real" });
const illustrative = <T>(value: T): Fact<T> => ({
  value,
  source: "illustrative",
});

/** Where a rule came from: Eva's request, or Viktor's own addition. */
export type Origin = "request" | "viktor";

export interface Rule {
  readonly text: string;
  readonly from: Origin;
}

export const TERMS_SCENARIO = {
  /** Eva's request, word for word, and the day she sent it. */
  request: real(
    "Every Friday, draft release notes for ekutnik/planning-poker from that week's merged PRs and commits. Show me the draft and post it in #releases only after I approve. Start today with a first edition covering everything since v1.0.0.",
  ),
  setUpOn: real("Tue 8 Dec"),
  /** Viktor's reply to the request, word for word. */
  lockedIn: real(
    "Locked in: drafts land here Fridays 14:00 UTC, first one this Friday.",
  ),
  repo: real("ekutnik/planning-poker"),
  /** The PRs that only changed docs, which the draft leaves out. */
  docsOnlyPrs: real([109, 116, 120]),
  /** The two Friday runs, in Eva's time: hours of the day. */
  routineHour: real(11),
  checkInHour: real(15),
  /** Viktor's answer on 9 Dec. Only the posting rule is in Eva's request. */
  asksFirst: real<readonly Rule[]>([
    {
      text: "Posting to #releases or anywhere outside this job",
      from: "request",
    },
    {
      text: "Changing the schedule, or pausing or deleting the routine",
      from: "viktor",
    },
    { text: "Pushing anything to the repo", from: "viktor" },
  ]),
  withoutAsking: real<readonly string[]>([
    "Reading the repo",
    "Drafting and revising the notes",
    "Checking them against the PRs",
    "Keeping notes on this job",
  ]),
  /** Viktor's own estimate ("my guess"), credits a run. */
  estimate: { low: real(150), high: real(300) },
  /** The limit in the message box's suggested sentence. */
  limit: illustrative(300),
  /** As Viktor reported on 9 Dec. */
  usedSoFar: real(1_291),
  /** The answer that listed the terms: its row in Usage, 9 Dec 20:42. */
  termsAnswerCost: real(225),
} as const;
