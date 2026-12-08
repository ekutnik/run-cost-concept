import { PROBLEM, type RichText } from "../copy";

function Rich({ text }: { readonly text: RichText }) {
  return text.map((part) =>
    typeof part === "string" ? (
      part
    ) : (
      <strong key={part.strong}>{part.strong}</strong>
    ),
  );
}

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
    </section>
  );
}
