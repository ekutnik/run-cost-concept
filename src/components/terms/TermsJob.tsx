import { Fragment, useEffect, useReducer, useRef, type RefObject } from "react";
import {
  QUESTION,
  REPLY,
  TERMS_COMPOSER,
  TERMS_DEMO,
  TERMS_JOB,
  UPDATED,
} from "../../terms/copy";
import {
  answerTo,
  initialTerms,
  openQuestions,
  reduce,
  type Question as QuestionId,
  type Said,
} from "../../terms/state";
import { DemoBar } from "../DemoBar";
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
 * Spec v2 5.3: the header sticks just under the banner, whose height
 * changes with the width of the page.
 */
function useUnderBanner(headerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const header = headerRef.current;
    const banner = document.querySelector(".banner");
    if (header === null || banner === null) return;
    const observer = new ResizeObserver(() => {
      header.style.top = `${String(banner.getBoundingClientRect().height)}px`;
    });
    observer.observe(banner);
    return () => {
      observer.disconnect();
    };
  }, [headerRef]);
}

/**
 * Spec v2 5.3 to 5.8: the job. A sticky header with the title and the terms
 * line, the thread with Viktor's two open questions, the live region, the
 * dock (Catch up and the message box) and the demo controls under it. Job
 * details opens from the line.
 */
export function TermsJob() {
  const [state, dispatch] = useReducer(reduce, initialTerms);
  const jobRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const lineRef = useRef<HTMLButtonElement>(null);
  const detailsRef = useRef<HTMLDialogElement>(null);
  useRevealNew(jobRef, BOUNDS);
  useUnderBanner(headerRef);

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

  /** Catch up and "See the question": the question, then its first button. */
  const goTo = (question: QuestionId) => {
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
      <header ref={headerRef} className="terms-header">
        <h2
          id="terms-job-heading"
          className="terms-title"
          ref={titleRef}
          tabIndex={-1}
        >
          {TERMS_JOB.title}
        </h2>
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
      <div className="composer-area">
        <div className="terms-dock">
          <CatchUp open={openQuestions(state)} onGo={goTo} />
          <TermsComposer
            key={state.restarts}
            limitSet={limitSet}
            sendNote={state.sendNote}
            dispatch={dispatch}
          />
        </div>
        <DemoBar inline note={<p className="quiet small">{TERMS_DEMO.note}</p>}>
          <button
            type="button"
            className="thread-button"
            onClick={() => {
              dispatch({ type: "reset" });
              titleRef.current?.focus();
            }}
          >
            {TERMS_DEMO.startAgain}
          </button>
        </DemoBar>
      </div>
      <JobDetails
        state={state}
        ref={detailsRef}
        onSeeQuestion={goTo}
        onClosed={() => {
          // Esc or Close. Browsers that don't focus a clicked button leave
          // focus nowhere; it belongs back on the line.
          if (document.activeElement === document.body) focusLine();
        }}
      />
    </section>
  );
}
