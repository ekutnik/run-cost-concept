import { PROBLEM } from "../copy";
import { Rich } from "./Rich";

export function ProblemPanel() {
  return (
    <section className="problem" aria-labelledby="problem-heading">
      <h1 id="problem-heading">{PROBLEM.heading}</h1>
      <p>{PROBLEM.intro}</p>
      <ul>
        {PROBLEM.moments.map((moment, index) => (
          <li key={index}>
            <Rich text={moment} />
          </li>
        ))}
      </ul>
      <p>{PROBLEM.insight}</p>
      <p>{PROBLEM.tryIt}</p>
    </section>
  );
}
