import type { Dispatch } from "react";
import { count, meterText, STRIP } from "../copy";
import { SCENARIO } from "../run/scenario";
import { finalCredits, type Run, type RunEvent } from "../run/state";
import { useHandOff, useTakeFocus } from "./focus";
import { StopIcon } from "./icons";

/** The states that show the strip: a run in progress, or about to be. */
export type ActiveRun = Extract<
  Run,
  { status: "estimating" | "running" | "paused" | "stopping" }
>;

export function isActive(run: Run): run is ActiveRun {
  return (
    run.status === "estimating" ||
    run.status === "running" ||
    run.status === "paused" ||
    run.status === "stopping"
  );
}

type Shown = Extract<
  ActiveRun,
  { status: "estimating" | "running" | "paused" }
>;

function stepOf(run: Shown): string {
  switch (run.status) {
    case "estimating":
      return STRIP.estimating;
    case "paused":
      return STRIP.paused;
    case "running": {
      const third = Math.floor((3 * run.credits) / finalCredits(run));
      return STRIP.steps[Math.min(third, STRIP.steps.length - 1)] ?? "";
    }
  }
}

/** Spec 5.4: step, count and Stop on the composer's top edge, then the meter. */
export function RunStrip({
  run,
  dispatch,
}: {
  readonly run: ActiveRun;
  readonly dispatch: Dispatch<RunEvent>;
}) {
  const stopping = run.status === "stopping";
  const shown = stopping ? run.from : run;
  const handOff = useHandOff();
  const stop = useTakeFocus<HTMLButtonElement>("stop");

  return (
    <>
      <div className="strip">
        <span
          className={shown.status === "paused" ? "dot dot--paused" : "dot"}
          aria-hidden="true"
        />
        <span className="step">{stepOf(shown)}</span>
        {shown.status !== "estimating" && (
          <span className="count">
            {count(shown.credits)}
            <span className="count-estimate">{STRIP.estimateNote}</span>
          </span>
        )}
        <button
          type="button"
          className="stop"
          ref={stop}
          aria-disabled={stopping || undefined}
          onFocus={() => {
            // If the run ends on its own, focus goes to what follows.
            handOff("afterRun");
          }}
          onClick={() => {
            handOff("startAgain");
            dispatch({ type: "stop", at: Date.now() });
          }}
        >
          <StopIcon />
          {stopping ? STRIP.stopping : STRIP.stop}
        </button>
      </div>
      {shown.status !== "estimating" && (
        <Meter credits={shown.credits} limit={shown.limit} />
      )}
    </>
  );
}

const share = (value: number, limit: number) =>
  `${String((Math.min(value, limit) / limit) * 100)}%`;

/** A 3px line: the estimate as a band, the count as the fill, up to the limit. */
function Meter({
  credits,
  limit,
}: {
  readonly credits: number;
  readonly limit: number;
}) {
  const { low, high } = SCENARIO.estimate;
  return (
    <div
      className="meter"
      role="meter"
      aria-label={STRIP.meter}
      aria-valuemin={0}
      aria-valuemax={limit}
      aria-valuenow={credits}
      aria-valuetext={meterText(credits, limit)}
    >
      <span
        className="meter-band"
        style={{
          left: share(low.value, limit),
          width: `calc(${share(high.value, limit)} - ${share(low.value, limit)})`,
        }}
      />
      <span className="meter-fill" style={{ width: share(credits, limit) }} />
    </div>
  );
}
