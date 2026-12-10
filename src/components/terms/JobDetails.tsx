import { useEffect, useState, type ReactNode, type RefObject } from "react";
import { DETAILS, QUESTION, TERMS_JOB } from "../../terms/copy";
import {
  answerTo,
  type DocsAnswer,
  type FridayAnswer,
  type Question,
  type TermsState,
} from "../../terms/state";
import { CloseIcon } from "../icons";
import { AnswerButtons } from "./Question";

/** The id of a term settled by an answer: focus goes there after it. */
const termId = (question: Question) => `term-${question}`;

/**
 * Spec v2 5.5: Job details, a modal dialog with the full terms, each with
 * where it came from. No settings: an unsettled term carries Viktor's own
 * question buttons, and answering there is the same answer as in the
 * thread. The dialog stays open; the settled text takes focus and is
 * highlighted once.
 */
export function JobDetails({
  state,
  ref,
  onAnswerDocs,
  onAnswerFriday,
  onClosed,
}: {
  readonly state: TermsState;
  readonly ref: RefObject<HTMLDialogElement | null>;
  readonly onAnswerDocs: (answer: DocsAnswer) => void;
  readonly onAnswerFriday: (answer: FridayAnswer) => void;
  /** Closed by Esc or Close. */
  readonly onClosed: () => void;
}) {
  const docs = answerTo(state, "docs");
  const friday = answerTo(state, "friday");
  const limit = answerTo(state, "limit");
  // UI only: the term just answered here, highlighted until the dialog
  // closes. An answer given in the thread isn't highlighted here.
  const [answeredHere, setAnsweredHere] = useState<Question>();
  useEffect(() => {
    if (answeredHere !== undefined)
      document.getElementById(termId(answeredHere))?.focus();
  }, [answeredHere]);
  const close = () => {
    ref.current?.close();
  };
  /** A settled term: focusable, highlighted if it was answered here. */
  const settled = (question: Question) => ({
    id: termId(question),
    changed: answeredHere === question,
  });
  return (
    <dialog
      ref={ref}
      className="details"
      aria-labelledby="details-title"
      onClose={() => {
        setAnsweredHere(undefined);
        onClosed();
      }}
    >
      <div className="details-head">
        <h2 id="details-title">{TERMS_JOB.title}</h2>
        <button
          type="button"
          className="close"
          aria-label={DETAILS.close}
          onClick={close}
        >
          <CloseIcon />
        </button>
      </div>
      {/* Only the terms scroll: the title row and the footer stay in view. */}
      <div
        className="details-body"
        role="region"
        aria-labelledby="details-terms"
        tabIndex={0}
      >
        <h3 id="details-terms" className="details-heading">
          {DETAILS.heading}{" "}
          <span className="quiet">· {DETAILS.subheading}</span>
        </h3>
        <dl className="terms">
          <Term label={DETAILS.labels.outcome}>
            <Item source={DETAILS.source.request}>{DETAILS.outcome}</Item>
            {docs === undefined ? (
              <Unsettled
                answers={QUESTION.docs.answers}
                onAnswer={(answer) => {
                  setAnsweredHere("docs");
                  onAnswerDocs(answer);
                }}
              >
                {DETAILS.docs.open}
              </Unsettled>
            ) : (
              <Item
                source={DETAILS.source.agreed(docs.at)}
                {...settled("docs")}
              >
                {DETAILS.docs[docs.answer]}
              </Item>
            )}
            <Item>{DETAILS.slack}</Item>
          </Term>
          <Term label={DETAILS.labels.runs}>
            {friday === undefined ? (
              <Unsettled
                answers={QUESTION.friday.answers}
                onAnswer={(answer) => {
                  setAnsweredHere("friday");
                  onAnswerFriday(answer);
                }}
              >
                {DETAILS.runs.open}
              </Unsettled>
            ) : (
              <Item
                source={DETAILS.source.agreed(friday.at)}
                {...settled("friday")}
              >
                {DETAILS.runs[friday.answer]}
              </Item>
            )}
          </Term>
          <Term label={DETAILS.labels.asksFirst}>
            {DETAILS.asksFirst.map((rule) => (
              <Item key={rule.text} source={DETAILS.source[rule.from]}>
                {rule.text}
              </Item>
            ))}
          </Term>
          <Term label={DETAILS.labels.withoutAsking}>
            <Item source={DETAILS.source.viktor}>
              {DETAILS.withoutAsking.map((line) => (
                <span key={line} className="term-row">
                  {line}
                </span>
              ))}
            </Item>
          </Term>
          <Term label={DETAILS.labels.credits}>
            <Item source={DETAILS.source.estimate}>{DETAILS.estimate}</Item>
            {limit === undefined ? (
              <Item>{DETAILS.used}</Item>
            ) : (
              <Item source={DETAILS.source.set(limit.at)}>
                {DETAILS.usedWithLimit}
              </Item>
            )}
            <Item>{DETAILS.nothingSpent}</Item>
          </Term>
        </dl>
      </div>
      <div className="details-foot quiet small">
        {DETAILS.footer.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </dialog>
  );
}

/** One row of the terms: its label, and its items. */
function Term({
  label,
  children,
}: {
  readonly label: string;
  readonly children: ReactNode;
}) {
  return (
    <div className="term">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/**
 * A term, and the quiet line saying where it came from, if known. A term
 * settled by an answer can take focus; one just answered here is
 * highlighted once.
 */
function Item({
  source,
  id,
  changed = false,
  children,
}: {
  readonly source?: string;
  readonly id?: string;
  readonly changed?: boolean;
  readonly children: ReactNode;
}) {
  return (
    <div
      className="term-item"
      id={id}
      tabIndex={id === undefined ? undefined : -1}
    >
      <p>
        {changed ? <span className="term-changed">{children}</span> : children}
      </p>
      {source !== undefined && <p className="term-source">{source}</p>}
    </div>
  );
}

/** A term waiting on one of Viktor's questions, with its buttons. */
function Unsettled<A extends string>({
  answers,
  onAnswer,
  children,
}: {
  readonly answers: Readonly<Record<A, string>>;
  readonly onAnswer: (answer: A) => void;
  readonly children: string;
}) {
  return (
    <div className="term-item term-item--open">
      <p>
        {children} <span className="unsettled">{DETAILS.notSettled}</span>
      </p>
      <AnswerButtons answers={answers} onAnswer={onAnswer} />
    </div>
  );
}
