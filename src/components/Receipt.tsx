import type { ReactNode } from "react";

interface ReceiptProps {
  /** The figure, in ink: "Stopped after 16 s · 42 credits." */
  readonly lead: string;
  readonly detail: string;
  /** What to do next, such as Start again. */
  readonly children?: ReactNode;
}

/** Spec 5.6: every ending is one quiet line under Viktor's last message. */
export function Receipt({ lead, detail, children }: ReceiptProps) {
  return (
    <div className="receipt">
      <p>
        <strong>{lead}</strong> {detail}
      </p>
      {children}
    </div>
  );
}
