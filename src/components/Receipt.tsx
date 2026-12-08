import { useId, useState, type ReactNode } from "react";
import { RECEIPT } from "../copy";
import { CheckIcon } from "./icons";

interface ReceiptProps {
  /** The check icon: only for a finished run. */
  readonly check?: boolean;
  /** The figure, in ink: "524 credits". */
  readonly lead: string;
  readonly detail: string;
  /** A second line behind a Details button. */
  readonly details?: string;
  /** What to do next, such as Start again. */
  readonly children?: ReactNode;
}

/**
 * Spec 5.6: every ending is one quiet line under Viktor's last message,
 * shown in full when it appears (see reveal.ts).
 */
export function Receipt({
  check = false,
  lead,
  detail,
  details,
  children,
}: ReceiptProps) {
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  return (
    <div
      className={check ? "receipt receipt--check" : "receipt"}
      data-reveal=""
    >
      <p className="receipt-line">
        {check && <CheckIcon />}
        <strong>{lead}</strong> {detail}
      </p>
      {details !== undefined && (
        <button
          type="button"
          className="text-button"
          aria-expanded={open}
          aria-controls={detailsId}
          onClick={() => {
            setOpen(!open);
          }}
        >
          {RECEIPT.details}
        </button>
      )}
      {children}
      {details !== undefined && (
        <p className="receipt-details" id={detailsId} hidden={!open}>
          {details}
        </p>
      )}
    </div>
  );
}
