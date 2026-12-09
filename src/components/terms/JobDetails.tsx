import type { ReactNode, RefObject } from "react";
import { DETAILS, TERMS_JOB } from "../../terms/copy";
import { answerTo, type Question, type TermsState } from "../../terms/state";
import { CloseIcon } from "../icons";

/**
 * Spec v2 5.5: Job details, a modal dialog with the full terms, each with
 * where it came from. Read-only: nothing here changes a term.
 */
export function JobDetails({
  state,
  ref,
  onSeeQuestion,
  onClosed,
}: {
  readonly state: TermsState;
  readonly ref: RefObject<HTMLDialogElement | null>;
  /** "See the question": the dialog has closed; go to the question. */
  readonly onSeeQuestion: (question: Question) => void;
  /** Closed by Esc or Close. */
  readonly onClosed: () => void;
}) {
  const docs = answerTo(state, "docs");
  const friday = answerTo(state, "friday");
  const limit = answerTo(state, "limit");
  const close = () => {
    ref.current?.close();
  };
  const see = (question: Question) => {
    close();
    onSeeQuestion(question);
  };
  return (
    <dialog
      ref={ref}
      className="details"
      aria-labelledby="details-title"
      onClose={onClosed}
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
                onSee={() => {
                  see("docs");
                }}
              >
                {DETAILS.docs.open}
              </Unsettled>
            ) : (
              <Item source={DETAILS.source.agreed(docs.at)}>
                {DETAILS.docs[docs.answer]}
              </Item>
            )}
            <Item>{DETAILS.slack}</Item>
          </Term>
          <Term label={DETAILS.labels.runs}>
            {friday === undefined ? (
              <Unsettled
                onSee={() => {
                  see("friday");
                }}
              >
                {DETAILS.runs.open}
              </Unsettled>
            ) : (
              <Item source={DETAILS.source.agreed(friday.at)}>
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

/** A term, and the quiet line saying where it came from, if known. */
function Item({
  source,
  children,
}: {
  readonly source?: string;
  readonly children: ReactNode;
}) {
  return (
    <div className="term-item">
      <p>{children}</p>
      {source !== undefined && <p className="term-source">{source}</p>}
    </div>
  );
}

/** A term waiting on one of Viktor's questions. */
function Unsettled({
  onSee,
  children,
}: {
  readonly onSee: () => void;
  readonly children: string;
}) {
  return (
    <div className="term-item">
      <p>
        {children} <span className="unsettled">{DETAILS.notSettled}</span>{" "}
        <button type="button" className="inline-link" onClick={onSee}>
          {DETAILS.seeQuestion}
        </button>
      </p>
    </div>
  );
}
