import { Banner } from "./components/Banner";
import { JobThread } from "./components/JobThread";
import { ProblemPanel } from "./components/ProblemPanel";
import { useRun } from "./run/useRun";

/** Banner, then two columns: the problem panel, and the job. */
export function App() {
  const [state, dispatch] = useRun();
  return (
    <>
      <Banner />
      <main className="layout">
        <ProblemPanel />
        <JobThread state={state} dispatch={dispatch} />
      </main>
    </>
  );
}
