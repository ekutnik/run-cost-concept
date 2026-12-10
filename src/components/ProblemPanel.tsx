import type { ReactNode } from "react";
import type { RichText } from "../copy";
import { Rich } from "./Rich";

/** What a concept's problem panel says. */
export interface ProblemContent {
  readonly heading: string;
  readonly intro: string | RichText;
  /** v1: the three moments, as a list. */
  readonly moments?: readonly RichText[];
  readonly insight: string | RichText;
  readonly tryIt?: string;
  /** Terms: the steps to try it, numbered (spec v2 5.2). */
  readonly steps?: readonly string[];
  /** A quiet, small last line. */
  readonly note?: string | RichText;
}

/**
 * The left column: what happened, why it matters, and how to try it. The
 * terms concept's is pinned on wide, tall enough screens, and holds its
 * demo control (spec v2 5.2, 5.8).
 */
export function ProblemPanel({
  content,
  pinned = false,
  children,
}: {
  readonly content: ProblemContent;
  readonly pinned?: boolean;
  /** Under the steps, before the last line: the demo control. */
  readonly children?: ReactNode;
}) {
  return (
    <section
      className={pinned ? "problem problem--pinned" : "problem"}
      aria-labelledby="problem-heading"
    >
      <h1 id="problem-heading">{content.heading}</h1>
      <p>
        <Rich text={content.intro} />
      </p>
      {content.moments !== undefined && (
        <ul>
          {content.moments.map((moment, index) => (
            <li key={index}>
              <Rich text={moment} />
            </li>
          ))}
        </ul>
      )}
      <p>
        <Rich text={content.insight} />
      </p>
      {content.tryIt !== undefined && <p>{content.tryIt}</p>}
      {content.steps !== undefined && (
        // Its markers are drawn in CSS: the role keeps it a list to
        // screen readers that drop it with list-style: none.
        <ol className="steps" role="list">
          {content.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      )}
      {children}
      {content.note !== undefined && (
        <p className="quiet small">
          <Rich text={content.note} />
        </p>
      )}
    </section>
  );
}
