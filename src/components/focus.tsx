import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";

/**
 * Spec section 7, focus: never take focus from where the person put it.
 * When the focused control itself goes away, focus moves to what replaces
 * it. A control that is about to go hands off by naming its replacement;
 * the replacement takes focus when it appears, but only if focus was lost
 * with the control (it is on the page itself), never from somewhere else.
 */
export type FocusTarget =
  /** The estimate's Start button. */
  | "start"
  /** The Start text button after Not now. */
  | "declinedStart"
  | "stop"
  | "startAgain"
  /** The first action after a run that ends on its own. */
  | "afterRun"
  /** "This job now uses Balanced.", in place of its button. */
  | "balanced";

const Handoff = createContext<RefObject<FocusTarget | null> | null>(null);

export function FocusHandoff({ children }: { readonly children: ReactNode }) {
  const pendingRef = useRef<FocusTarget | null>(null);
  return <Handoff value={pendingRef}>{children}</Handoff>;
}

function usePending(): RefObject<FocusTarget | null> {
  const pendingRef = useContext(Handoff);
  if (pendingRef === null) throw new Error("FocusHandoff is missing");
  return pendingRef;
}

/** Names the control that should take focus when this one goes. */
export function useHandOff(): (target: FocusTarget) => void {
  const pendingRef = usePending();
  return (target) => {
    pendingRef.current = target;
  };
}

/**
 * A ref for a control that takes focus if it was handed off to it. Checked
 * after every render, since a control can be replaced while its successor
 * is already on screen (Continue → Stop).
 */
export function useTakeFocus<T extends HTMLElement>(
  target: FocusTarget,
): RefObject<T | null> {
  const pendingRef = usePending();
  const elementRef = useRef<T>(null);
  useEffect(() => {
    if (elementRef.current === null || pendingRef.current !== target) return;
    pendingRef.current = null;
    const active = document.activeElement;
    if (active === null || active === document.body) elementRef.current.focus();
  });
  return elementRef;
}
