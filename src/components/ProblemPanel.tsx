import type { RichText } from "../copy";
import { Rich } from "./Rich";

/** What a concept's problem panel says. */
export interface ProblemContent {
  readonly heading: string;
  readonly intro: string;
  readonly moments: readonly RichText[];
  readonly insight: string;
  readonly tryIt: string;
  /** A quiet, small last line. */
  readonly note?: string;
}

/** The left column: what happened, why it matters, and how to try it. */
export function ProblemPanel({
  content,
}: {
  readonly content: ProblemContent;
}) {
  return (
    <section className="problem" aria-labelledby="problem-heading">
      <h1 id="problem-heading">{content.heading}</h1>
      <p>{content.intro}</p>
      <ul>
        {content.moments.map((moment, index) => (
          <li key={index}>
            <Rich text={moment} />
          </li>
        ))}
      </ul>
      <p>{content.insight}</p>
      <p>{content.tryIt}</p>
      {content.note !== undefined && (
        <p className="quiet small">{content.note}</p>
      )}
    </section>
  );
}
