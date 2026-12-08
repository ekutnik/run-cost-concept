import { PROBLEM } from "../copy";

export function ProblemPanel() {
  return (
    <section className="problem" aria-labelledby="problem-heading">
      <h1 id="problem-heading">{PROBLEM.heading}</h1>
      <p>{PROBLEM.intro}</p>
      <ul>
        {PROBLEM.moments.map((moment) => (
          <li key={moment}>{moment}</li>
        ))}
      </ul>
      <p>{PROBLEM.insight}</p>
    </section>
  );
}
