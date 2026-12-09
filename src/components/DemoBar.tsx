import type { ReactNode } from "react";
import { DEMO } from "../copy";

/**
 * The demo controls' bar, under the message box (spec 5.10, spec v2 5.8):
 * boxed off from the proposal, its heading, a note, then its controls.
 */
export function DemoBar({
  note,
  inline = false,
  children,
}: {
  /** Beside the heading: what the bar is, or what to do next. */
  readonly note: ReactNode;
  /** The controls follow the note on the same row, wrapping if need be. */
  readonly inline?: boolean;
  readonly children: ReactNode;
}) {
  return (
    <section
      className={inline ? "demo demo--inline" : "demo"}
      aria-labelledby="demo-heading"
    >
      <div className="demo-head">
        <h2 id="demo-heading">{DEMO.heading}</h2>
        {note}
      </div>
      {children}
    </section>
  );
}
