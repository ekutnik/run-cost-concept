import type { Dispatch } from "react";
import { DONE } from "../copy";
import { SCENARIO } from "../run/scenario";
import type { RunEvent } from "../run/state";
import { useHandOff, useTakeFocus } from "./focus";
import { ArrowIcon, FileIcon } from "./icons";
import { Rich } from "./Rich";

/** Spec 5.6 and 5.7: the result, the file, and how to spend less next time. */
export function DoneMessage({
  credits,
  balanced,
  dispatch,
}: {
  readonly credits: number;
  readonly balanced: boolean;
  readonly dispatch: Dispatch<RunEvent>;
}) {
  const overEstimate = credits > SCENARIO.estimate.high.value;
  return (
    <>
      <p>
        {DONE.ready}
        {overEstimate && ` ${DONE.disagreed}`}
      </p>
      <div className="file-card">
        <span className="file-icon">
          <FileIcon />
        </span>
        <span className="file-name">
          <span>{DONE.file}</span>
          <span className="file-type">{DONE.fileType}</span>
        </span>
      </div>
      <p className="suggestion">
        <Rich text={DONE.suggestion} />
      </p>
      {balanced ? <BalancedNote /> : <UseBalanced dispatch={dispatch} />}
    </>
  );
}

function UseBalanced({ dispatch }: { readonly dispatch: Dispatch<RunEvent> }) {
  const handOff = useHandOff();
  // The first action after a run that ends while Stop has focus.
  const ref = useTakeFocus<HTMLButtonElement>("afterRun");
  return (
    <button
      type="button"
      className="thread-button suggestion-button"
      ref={ref}
      onClick={() => {
        handOff("balanced");
        dispatch({ type: "useBalanced" });
      }}
    >
      <ArrowIcon />
      {DONE.useBalanced}
    </button>
  );
}

/** The button's confirmation, in its place; it takes focus from the button. */
function BalancedNote() {
  const ref = useTakeFocus<HTMLParagraphElement>("balanced");
  return (
    <p ref={ref} tabIndex={-1}>
      {DONE.balanced}
    </p>
  );
}
