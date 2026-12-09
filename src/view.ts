import { useSyncExternalStore } from "react";

/** Spec v2 5.1: which concept the page shows. */
export type View = "terms" | "cost";

/** "#cost" shows what a run costs; no hash, or any other, shows the terms. */
export function viewOf(hash: string): View {
  return hash === "#cost" ? "cost" : "terms";
}

/** Calls `onChange` whenever the hash changes, Back and Forward included. */
export function watchHash(onChange: () => void): () => void {
  window.addEventListener("hashchange", onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
  };
}

/** The concept to show, from the address bar's hash. */
export function useView(): View {
  return useSyncExternalStore(
    watchHash,
    () => viewOf(window.location.hash),
    () => "terms",
  );
}
