/**
 * Every figure the page shows, as in spec section 9. Real figures come from
 * Eva's use of Viktor Jobs on 8 Dec 2026 (Settings → Usage and Viktor's
 * replies); illustrative ones stand in for runs that didn't happen.
 */

export interface Figure {
  readonly value: number;
  readonly source: "real" | "illustrative";
}

const real = (value: number): Figure => ({ value, source: "real" });
const illustrative = (value: number): Figure => ({
  value,
  source: "illustrative",
});

/** How the demo run ends: the demo controls' choice (spec 5.10). */
export type Outcome = "under" | "over" | "limit" | "fails";

/** The endings, in the demo controls' order; the first is the default. */
export const OUTCOMES: readonly Outcome[] = ["under", "over", "limit", "fails"];

export const SCENARIO = {
  /** The first night, as the problem panel tells it. */
  firstNight: {
    /** The free plan's credits (spec section 1). */
    freeCredits: real(10_000),
    setupCost: real(1_507),
    balanceAnswerCost: real(79),
    estimateAnswerCost: real(174),
  },

  /** The repo the job reads: ekutnik/planning-poker. */
  repo: {
    releases: real(10),
    pullRequests: real(96),
    commits: real(87),
  },

  /** Balance when Viktor gave the estimate. */
  balance: real(8_053),
  estimate: { low: real(700), high: real(1_200) },
  /** Viktor's own ceiling: the default "Pause at". */
  ceiling: real(1_500),
  /** The third "Pause at" option, above Viktor's ceiling (spec 5.3). */
  highLimit: illustrative(2_000),

  /** The real run, from its Usage row. */
  underRun: {
    total: real(524),
    viktor: real(226),
    subagents: real(298),
  },
  overRun: {
    total: illustrative(1_340),
    /** "The release notes and the commits disagreed in 4 places." */
    disagreements: illustrative(4),
  },
  /**
   * A run that reaches the limit: Viktor expects about 300 more and
   * finishes 260 past the limit (1,500 → 1,760, "up to 1,800").
   */
  limitRun: {
    finishEstimate: illustrative(300),
    finishPastLimit: illustrative(260),
  },
  failedRun: {
    total: illustrative(210),
    /** "GitHub stopped answering after 2 min." */
    afterMinutes: illustrative(2),
  },
} as const;

/** The "Pause at" options, in order: 1,200, 1,500, 2,000. */
export const LIMITS: readonly number[] = [
  SCENARIO.estimate.high.value,
  SCENARIO.ceiling.value,
  SCENARIO.highLimit.value,
];

export const DEFAULT_LIMIT = SCENARIO.ceiling.value;
