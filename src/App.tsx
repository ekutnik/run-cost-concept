import { Banner } from "./components/Banner";
import { ProblemPanel } from "./components/ProblemPanel";

/** Banner, then two columns: the problem panel, and the job (from PR 3). */
export function App() {
  return (
    <>
      <Banner />
      <main className="layout">
        <ProblemPanel />
      </main>
    </>
  );
}
