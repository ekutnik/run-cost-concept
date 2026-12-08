import { useRef } from "react";
import { Banner } from "./components/Banner";
import { DemoControls } from "./components/DemoControls";
import { JobThread } from "./components/JobThread";
import { ProblemPanel } from "./components/ProblemPanel";
import { useRun } from "./run/useRun";

/** Banner, then two columns: the problem panel, and the job with its demo controls. */
export function App() {
  const [state, dispatch] = useRun();
  const jobHeadingRef = useRef<HTMLHeadingElement>(null);
  return (
    <>
      <Banner />
      <main className="layout">
        <ProblemPanel />
        <JobThread
          state={state}
          dispatch={dispatch}
          headingRef={jobHeadingRef}
        />
        <DemoControls
          outcome={state.outcome}
          dispatch={dispatch}
          onReset={() => {
            dispatch({ type: "reset", at: Date.now() });
            // Spec section 7: after Reset, focus goes to the job heading.
            jobHeadingRef.current?.focus();
          }}
        />
      </main>
    </>
  );
}
