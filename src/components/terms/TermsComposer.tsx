import { useId, useRef, useState, type Dispatch } from "react";
import { COMPOSER } from "../../copy";
import { TERMS_COMPOSER } from "../../terms/copy";
import type { TermsEvent } from "../../terms/state";
import { ComposerShell, sendOnEnter } from "../ComposerShell";

/**
 * Spec v2 5.6: the terms concept's message box, in the shared shell. While
 * no limit is set and the box is empty, it suggests one sentence; Tab, or a
 * click on it, puts it in the box. Only that sentence can be sent. The box's
 * text is this component's own state.
 */
export function TermsComposer({
  limitSet,
  sendNote,
  dispatch,
}: {
  /** The limit sentence was sent: no more suggestion. */
  readonly limitSet: boolean;
  /** Something else was sent: show the line under the box. */
  readonly sendNote: boolean;
  readonly dispatch: Dispatch<TermsEvent>;
}) {
  const [text, setText] = useState("");
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const hintId = useId();
  const suggesting = !limitSet && text === "";

  const accept = () => {
    setText(TERMS_COMPOSER.suggestion);
    dispatch({ type: "typed" });
  };
  const send = () => {
    if (!limitSet && text.trim() === TERMS_COMPOSER.suggestion) {
      dispatch({ type: "setLimit", at: Date.now() });
      setText("");
    } else {
      dispatch({ type: "refuseSend" });
    }
  };

  return (
    <ComposerShell
      model={COMPOSER.model}
      note={sendNote ? TERMS_COMPOSER.onlySuggested : null}
      sendable
      onSend={send}
    >
      <div className="composer-field">
        {suggesting && (
          <button
            type="button"
            className="suggestion"
            onClick={() => {
              accept();
              boxRef.current?.focus();
            }}
          >
            <span className="visually-hidden">{TERMS_COMPOSER.use}</span>
            {TERMS_COMPOSER.suggestion}{" "}
            <span className="key" aria-hidden="true">
              {TERMS_COMPOSER.key}
            </span>
          </button>
        )}
        <textarea
          ref={boxRef}
          aria-label={TERMS_COMPOSER.label}
          aria-describedby={suggesting ? hintId : undefined}
          rows={1}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            dispatch({ type: "typed" });
          }}
          onKeyDown={(event) => {
            // Tab takes the suggestion; once there is text, or a limit,
            // Tab moves focus as usual. Shift+Tab always does.
            if (event.key === "Tab" && !event.shiftKey && suggesting) {
              event.preventDefault();
              accept();
              return;
            }
            sendOnEnter(send)(event);
          }}
        />
        {suggesting && (
          <span id={hintId} className="visually-hidden">
            {TERMS_COMPOSER.hint}
          </span>
        )}
      </div>
    </ComposerShell>
  );
}
