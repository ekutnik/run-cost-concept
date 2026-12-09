import { Banner } from "./components/Banner";
import { ConceptNav } from "./components/ConceptNav";
import { JobThread } from "./components/JobThread";
import { ProblemPanel } from "./components/ProblemPanel";
import { TermsJob } from "./components/terms/TermsJob";
import { PROBLEM } from "./copy";
import { useRun } from "./run/useRun";
import { TERMS_PROBLEM } from "./terms/copy";
import { useView, type View } from "./view";

/** The page, showing the concept the address bar's hash names. */
export function App() {
  return <Prototype view={useView()} />;
}

/**
 * Banner, the concept nav, then one concept in two columns: its problem
 * panel, and its job. Switching unmounts the other concept, timers and all.
 */
export function Prototype({ view }: { readonly view: View }) {
  return (
    <>
      <Banner />
      <ConceptNav current={view} />
      {view === "cost" ? <CostConcept /> : <TermsConcept />}
    </>
  );
}

/** Version 1: what a run costs. */
function CostConcept() {
  const [state, dispatch] = useRun();
  return (
    <main className="layout">
      <ProblemPanel content={PROBLEM} />
      <JobThread state={state} dispatch={dispatch} />
    </main>
  );
}

/** Version 2: the terms of the job. */
function TermsConcept() {
  return (
    <main className="layout">
      <ProblemPanel content={TERMS_PROBLEM} />
      <TermsJob />
    </main>
  );
}
