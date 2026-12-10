import { useEffect, useReducer, useRef, type RefObject } from "react";
import { Banner } from "./components/Banner";
import { ConceptNav } from "./components/ConceptNav";
import { JobThread } from "./components/JobThread";
import { ProblemPanel } from "./components/ProblemPanel";
import { TermsJob } from "./components/terms/TermsJob";
import { PROBLEM } from "./copy";
import { useRun } from "./run/useRun";
import { TERMS_DEMO, TERMS_PROBLEM, TITLE } from "./terms/copy";
import { initialTerms, reduce } from "./terms/state";
import { useView, type View } from "./view";

/**
 * The page, showing the concept the address bar's hash names. The tab's
 * title follows it; index.html carries the terms one (spec v2 5.1).
 */
export function App() {
  const view = useView();
  useEffect(() => {
    document.title = TITLE[view];
  }, [view]);
  return <Prototype view={view} />;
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

/**
 * Spec v2 5.3 and 5.2: the job's header, and the terms panel when pinned,
 * stick just under the banner, whose height changes with the page's width.
 * Its height is `--banner-height` on the concept's main, and the nav's is
 * `--nav-height`: the pinned panel is never taller than the window below
 * them both.
 */
function useBannerHeight(mainRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const main = mainRef.current;
    const banner = document.querySelector(".banner");
    const nav = document.querySelector(".concepts");
    if (main === null || banner === null || nav === null) return;
    const observer = new ResizeObserver(() => {
      for (const [name, element] of [
        ["--banner-height", banner],
        ["--nav-height", nav],
      ] as const)
        main.style.setProperty(
          name,
          `${String(element.getBoundingClientRect().height)}px`,
        );
    });
    observer.observe(banner);
    observer.observe(nav);
    return () => {
      observer.disconnect();
    };
  }, [mainRef]);
}

/**
 * Version 2: the terms of the job. The panel and the job share one state:
 * Start again is in the panel, so nothing in the job column is the demo's.
 */
function TermsConcept() {
  const [state, dispatch] = useReducer(reduce, initialTerms);
  const mainRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  useBannerHeight(mainRef);
  return (
    <main ref={mainRef} className="layout">
      <ProblemPanel content={TERMS_PROBLEM} pinned>
        <div className="panel-demo">
          <button
            type="button"
            className="thread-button"
            onClick={() => {
              dispatch({ type: "reset" });
              titleRef.current?.focus();
            }}
          >
            {TERMS_DEMO.startAgain}
          </button>
          <p className="quiet small">{TERMS_DEMO.note}</p>
        </div>
      </ProblemPanel>
      <TermsJob state={state} dispatch={dispatch} titleRef={titleRef} />
    </main>
  );
}
