import { answered } from "../../terms/copy";
import type { RichText } from "../../copy";
import type { Question as QuestionId } from "../../terms/state";
import { ArrowIcon } from "../icons";
import { Bubble } from "../Message";
import { Rich } from "../Rich";

/** The id of a question's bubble, for Catch up and "See the question". */
export const questionId = (question: QuestionId) => `question-${question}`;

/**
 * Spec v2 5.4: one of Viktor's questions. Until it is answered, its buttons;
 * then, in their place, which one Eva chose.
 */
export function Question<A extends string>({
  question,
  text,
  answers,
  chosen,
  marked,
  onAnswer,
}: {
  readonly question: QuestionId;
  readonly text: RichText;
  /** Each answer and its button's label, in order. */
  readonly answers: Readonly<Record<A, string>>;
  /** Eva's answer, once given. */
  readonly chosen: A | undefined;
  /** Catch up or "See the question" went here last. */
  readonly marked: boolean;
  readonly onAnswer: (answer: A) => void;
}) {
  const choices = Object.entries(answers) as [A, string][];
  return (
    <Bubble id={questionId(question)} marked={marked}>
      <p>
        <Rich text={text} />
      </p>
      {chosen === undefined ? (
        <div className="actions">
          {choices.map(([answer, label]) => (
            <button
              key={answer}
              type="button"
              className="thread-button"
              onClick={() => {
                onAnswer(answer);
              }}
            >
              <ArrowIcon />
              {label}
            </button>
          ))}
        </div>
      ) : (
        <p className="quiet small">{answered(answers[chosen])}</p>
      )}
    </Bubble>
  );
}
