import type { Dispatch } from "react";
import { FAILED, RECEIPT, STOPPED } from "../copy";
import { SCENARIO } from "../run/scenario";
import type { Run, RunEvent } from "../run/state";
import { useHandOff, useTakeFocus } from "./focus";
import { Receipt } from "./Receipt";

type RunIn<S extends Run["status"]> = Extract<Run, { status: S }>;

/** Spec 5.5 and 5.8: "Stopped after 16 s · 42 credits." or "Stopped at 1,500 credits." */
export function StoppedReceipt({
  run,
  dispatch,
}: {
  readonly run: RunIn<"stopped">;
  readonly dispatch: Dispatch<RunEvent>;
}) {
  const handOff = useHandOff();
  const startAgain = useTakeFocus<HTMLButtonElement>("startAgain");
  const atLimit = run.after === "paused";
  return (
    <Receipt
      lead={
        atLimit
          ? STOPPED.atLimit(run.credits)
          : STOPPED.afterRun(run.elapsedMs, run.credits)
      }
      detail={atLimit ? STOPPED.nothingWritten : STOPPED.nothingTouched}
    >
      <button
        type="button"
        className="text-button"
        ref={startAgain}
        onClick={() => {
          // Back to working out the estimate (Stop) or to the estimate (Start).
          handOff(run.after === "estimating" ? "stop" : "start");
          dispatch({ type: "retry", at: Date.now() });
        }}
      >
        {STOPPED.startAgain}
      </button>
    </Receipt>
  );
}

/** Spec 5.6–5.8: the figure against the estimate, with a check. */
export function DoneReceipt({ run }: { readonly run: RunIn<"done"> }) {
  const over = run.credits > SCENARIO.estimate.high.value;
  return (
    <Receipt
      check
      lead={RECEIPT.lead(run.credits)}
      detail={
        run.pastLimit !== null
          ? RECEIPT.pastLimit(run.credits, run.pastLimit)
          : over
            ? RECEIPT.over(run.credits)
            : RECEIPT.under
      }
      // Only the real run has a Usage row to break down.
      details={run.outcome === "under" ? RECEIPT.breakdown : undefined}
    />
  );
}

/** Spec 5.9: "Couldn't finish · 210 credits." */
export function FailedReceipt({
  run,
  dispatch,
}: {
  readonly run: RunIn<"failed">;
  readonly dispatch: Dispatch<RunEvent>;
}) {
  const handOff = useHandOff();
  const tryAgain = useTakeFocus<HTMLButtonElement>("afterRun");
  return (
    <Receipt lead={FAILED.lead(run.credits)} detail={FAILED.detail}>
      <button
        type="button"
        className="text-button"
        ref={tryAgain}
        onClick={() => {
          handOff("start");
          dispatch({ type: "retry", at: Date.now() });
        }}
      >
        {FAILED.tryAgain}
      </button>
    </Receipt>
  );
}
