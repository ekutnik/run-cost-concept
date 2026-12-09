import type { Dispatch } from "react";
import { COMPOSER } from "../../copy";
import { TERMS_COMPOSER } from "../../terms/copy";
import type { TermsEvent } from "../../terms/state";
import { ComposerShell, sendOnEnter } from "../ComposerShell";

/**
 * Spec v2 5.6: the terms concept's message box, in the shared shell. No
 * placeholder. Nothing can be sent yet, and the line under the box says so.
 */
export function TermsComposer({
  sendNote,
  dispatch,
}: {
  /** Send was pressed: show the line under the box. */
  readonly sendNote: boolean;
  readonly dispatch: Dispatch<TermsEvent>;
}) {
  const send = () => {
    dispatch({ type: "refuseSend" });
  };
  return (
    <ComposerShell
      model={COMPOSER.model}
      note={sendNote ? COMPOSER.unavailable : null}
      onSend={send}
    >
      <textarea
        aria-label={TERMS_COMPOSER.label}
        rows={1}
        onChange={() => {
          dispatch({ type: "typed" });
        }}
        onKeyDown={sendOnEnter(send)}
      />
    </ComposerShell>
  );
}
