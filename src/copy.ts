/**
 * Every string on the page, word for word from the spec (handoff/spec.md).
 * Sentence case, no exclamation marks, no emoji.
 */

/** Spec section 4: always visible, at the top of the page. */
export const BANNER =
  "Concept prototype by Eva Kutnik, built after using Viktor Jobs on the free plan. Not made by or affiliated with Viktor.";

/** Spec section 11: the problem panel, as approved. */
export const PROBLEM = {
  heading: "Show the cost where the work happens",
  intro:
    "I used Viktor Jobs for one night on the free plan. Three moments made me hesitate:",
  moments: [
    "A run was spending credits and I couldn't find Stop. It only appears when you hover over the grey status line.",
    "Setting up my first job used 1,507 credits, about 15% of my free credits. I found out only by asking (the answer cost 79 credits), and it pointed me to top-ups my plan can't buy.",
    "When I asked before a run, Viktor estimated 700–1,200 credits; the run used 524. It knows. It just doesn't say unless you ask, and the estimate alone cost 174.",
  ],
  insight:
    "Viktor already has the estimate, the count per run and a cheaper preset for routine work. This concept puts them in the job: an estimate before it starts, a running count with Stop always in view, a pause at a limit you set, and a receipt that shows how to spend less next time.",
} as const;
