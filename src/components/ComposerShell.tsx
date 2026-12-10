import type { KeyboardEvent, ReactNode } from "react";
import { COMPOSER } from "../copy";
import { ChevronIcon, SendIcon } from "./icons";

/**
 * The message box both concepts share: the box, the model label, Send and
 * the line under it (spec 5.4, 5.10; spec v2 5.6). Each concept puts its own
 * text box in it, and anything above the box, such as the run strip.
 */
export function ComposerShell({
  top,
  children,
  model,
  note,
  sendable = false,
  onSend,
}: {
  /** Along the box's top edge, above the text box. */
  readonly top?: ReactNode;
  /** The text box. */
  readonly children: ReactNode;
  readonly model: string;
  /** The line under the box, if Send was pressed. */
  readonly note: string | null;
  /** Send can send something (spec v2 5.6); otherwise it looks unavailable. */
  readonly sendable?: boolean;
  readonly onSend: () => void;
}) {
  return (
    <div className="composer-dock">
      <div className="composer">
        {top}
        <div className="composer-input">
          {children}
          <div className="composer-row">
            <span className="model" title={COMPOSER.notInConcept}>
              {model}
              <ChevronIcon />
            </span>
            <button
              type="button"
              className="send"
              aria-label={COMPOSER.send}
              aria-disabled={sendable ? undefined : "true"}
              title={sendable ? undefined : COMPOSER.notInConcept}
              onClick={onSend}
            >
              <SendIcon />
            </button>
          </div>
        </div>
      </div>
      {/* Always in the page, so the line is announced when it appears. */}
      <p className="send-note quiet small" aria-live="polite">
        {note}
      </p>
    </div>
  );
}

/** Enter sends; Shift+Enter, and Enter while composing text, don't. */
export function sendOnEnter(send: () => void) {
  return (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      event.key !== "Enter" ||
      event.shiftKey ||
      event.nativeEvent.isComposing
    )
      return;
    event.preventDefault();
    send();
  };
}
