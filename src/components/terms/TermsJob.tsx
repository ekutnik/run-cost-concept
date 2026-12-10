import { Fragment, useRef, type Dispatch, type RefObject } from "react";
import {
  QUESTION,
  REPLY,
  TERMS_COMPOSER,
  TERMS_JOB,
  UPDATED,
} from "../../terms/copy";
import {
  answerTo,
  nextToLook,
  openQuestions,
  type Question as QuestionId,
  type Said,
  type TermsEvent,
  type TermsState,
} from "../../terms/state";
import { JobIcon } from "../icons";
import { Bubble, UserMessage, ViktorMessage } from "../Message";
import { showUnder, useRevealNew } from "../reveal";
import { CatchUp } from "./CatchUp";
import { JobDetails } from "./JobDetails";
import { Question, questionId } from "./Question";
import { TermsComposer } from "./TermsComposer";
import { TermsLine } from "./TermsLine";

/** New messages stay between the sticky job header and the dock. */
const BOUNDS = { floor: ".terms-dock", ceiling: ".terms-header" } as const;

/** What Viktor says back. */
function replyTo(said: Said): string {
  switch (said.question) {
    case "docs":
      return REPLY.docs[said.answer];
    case "friday":
      return REPLY.friday[said.answer];
    case "limit":
      return REPLY.limit;
  }
}

/** What the live region says once Viktor confirms (spec v2 5.9). */
function updateFor(said: Said): string {
  switch (said.question) {
    case "docs":
      return UPDATED.docs[said.answer];
    case "friday":
      return UPDATED.friday(said.answer);
    case "limit":
      return UPDATED.limit;
  }
}

/**
 * The thread after "Today", in the order things were said: Eva's limit
 * sentence is her own bubble; Viktor's replies in a row share one avatar.
 */
type Turn =
  | { readonly by: "eva"; readonly said: Said }
  | { readonly by: "viktor"; readonly replies: readonly Said[] };

function turnsOf(said: readonly Said[]): readonly Turn[] {
  const turns: Turn[] = [];
  for (const entry of said) {
    if (entry.question === "limit") turns.push({ by: "eva", said: entry });
    const last = turns.at(-1);
    if (last?.by === "viktor") {
      turns[turns.length - 1] = {
        by: "viktor",
        replies: [...last.replies, entry],
      };
    } else {
      turns.push({ by: "viktor", replies: [entry] });
    }
  }
  return turns;
}

/**
 * Spec v2 5.3 to 5.7: the job, and only Viktor's interface. A sticky header
 * with the title and the terms line, the thread with Viktor's two open
 * questions, the live region, and the dock (Catch up and the message box).
 * Job details opens from the line. Its state is the concept's, shared with
 * Start again in the problem panel.
 */
export function TermsJob({
  state,
  dispatch,
  titleRef,
}: {
  readonly state: TermsState;
  readonly dispatch: Dispatch<TermsEvent>;
  /** Start again moves focus here. */
  readonly titleRef: RefObject<HTMLHeadingElement | null>;
}) {
  const jobRef = useRef<HTMLElement>(null);
  const lineRef = useRef<HTMLButtonElement>(null);
  const detailsRef = useRef<HTMLDialogElement>(null);
  useRevealNew(jobRef, BOUNDS);

  const docs = answerTo(state, "docs");
  const friday = answerTo(state, "friday");
  const limitSet = answerTo(state, "limit") !== undefined;
  const latest = state.said.at(-1);
  const announcement =
    latest !== undefined
      ? updateFor(latest)
      : state.restarts > 0
        ? UPDATED.startedAgain
        : "";

  /**
   * Catch up: mark the question, bring it into view
   * if it isn't, then focus its first button.
   */
  const goTo = (question: QuestionId) => {
    dispatch({ type: "lookAt", question });
    const bubble = document.getElementById(questionId(question));
    if (bubble === null) return;
    showUnder(bubble, BOUNDS);
    bubble.querySelector("button")?.focus({ preventScroll: true });
  };
  /** The buttons go when answered: focus moves to where the result is. */
  const focusLine = () => {
    lineRef.current?.focus();
  };

  return (
    <section ref={jobRef} className="job" aria-labelledby="terms-job-heading">
      <header className="terms-header">
        <div className="terms-title-row">
          <span className="job-tile" aria-hidden="true">
            <JobIcon />
          </span>
          <h2
            id="terms-job-heading"
            className="terms-title"
            ref={titleRef}
            tabIndex={-1}
          >
            {TERMS_JOB.title}
          </h2>
        </div>
        <TermsLine
          state={state}
          ref={lineRef}
          onOpen={() => {
            detailsRef.current?.showModal();
          }}
        />
      </header>
      <div className="thread">
        <p className="thread-date">{TERMS_JOB.setUpOn}</p>
        <UserMessage>{TERMS_JOB.request}</UserMessage>
        <ViktorMessage>
          <Bubble>
            <p>{TERMS_JOB.lockedIn}</p>
          </Bubble>
          <Question
            question="docs"
            text={QUESTION.docs.text}
            answers={QUESTION.docs.answers}
            chosen={docs?.answer}
            marked={state.lookingAt === "docs"}
            onAnswer={(answer) => {
              dispatch({ type: "answerDocs", answer, at: Date.now() });
              focusLine();
            }}
          />
          <Question
            question="friday"
            text={QUESTION.friday.text}
            answers={QUESTION.friday.answers}
            chosen={friday?.answer}
            marked={state.lookingAt === "friday"}
            onAnswer={(answer) => {
              dispatch({ type: "answerFriday", answer, at: Date.now() });
              focusLine();
            }}
          />
        </ViktorMessage>
        {state.said.length > 0 && (
          <p className="thread-date">{TERMS_JOB.today}</p>
        )}
        {turnsOf(state.said).map((turn) =>
          turn.by === "eva" ? (
            <UserMessage key="eva" sent>
              {TERMS_COMPOSER.suggestion}
            </UserMessage>
          ) : (
            <ViktorMessage key={turn.replies[0]?.question}>
              {turn.replies.map((said) => (
                <Fragment key={said.question}>
                  <Bubble>
                    <p>{replyTo(said)}</p>
                  </Bubble>
                  <p className="reply-footer quiet small" data-reveal="">
                    {REPLY.footer}
                  </p>
                </Fragment>
              ))}
            </ViktorMessage>
          ),
        )}
      </div>
      <p className="visually-hidden" role="status">
        {announcement}
      </p>
      <div className="terms-dock">
        <CatchUp
          open={openQuestions(state).length}
          next={nextToLook(state)}
          onGo={goTo}
        />
        <TermsComposer
          key={state.restarts}
          limitSet={limitSet}
          sendNote={state.sendNote}
          dispatch={dispatch}
        />
      </div>
      <JobDetails
        state={state}
        ref={detailsRef}
        onAnswerDocs={(answer) => {
          dispatch({ type: "answerDocs", answer, at: Date.now() });
        }}
        onAnswerFriday={(answer) => {
          dispatch({ type: "answerFriday", answer, at: Date.now() });
        }}
        onClosed={() => {
          // Esc or Close. Browsers that don't focus a clicked button leave
          // focus nowhere; it belongs back on the line.
          if (document.activeElement === document.body) focusLine();
        }}
      />
    </section>
  );
}
