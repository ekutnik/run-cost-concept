import { useId, type ReactNode } from "react";
import { JOB } from "../copy";

/**
 * My message: a dark bubble on the right. One just sent from the message
 * box is brought into view with Viktor's reply, wherever the page was.
 */
export function UserMessage({
  sent = false,
  children,
}: {
  readonly sent?: boolean;
  readonly children: ReactNode;
}) {
  return (
    <article
      className="message message--user"
      aria-label={JOB.you}
      data-reveal={sent ? "sent" : undefined}
    >
      <p className="bubble bubble--user">{children}</p>
    </article>
  );
}

/** One of Viktor's bubbles. Shown in full when it appears (see reveal.ts). */
export function Bubble({
  id,
  marked = false,
  children,
}: {
  /** For a bubble other controls bring into view. */
  readonly id?: string;
  /** The message Catch up went to: outlined (spec v2 5.7). */
  readonly marked?: boolean;
  readonly children: ReactNode;
}) {
  return (
    <div
      className={marked ? "bubble bubble--marked" : "bubble"}
      id={id}
      data-reveal=""
    >
      {children}
    </div>
  );
}

/** Viktor's grey status line, in place of a bubble while it works. */
export function StatusLine({ children }: { readonly children: string }) {
  return <p className="status-line">{children}</p>;
}

interface ViktorMessageProps {
  /** Consecutive bubbles or a status line: grouped under one avatar and name. */
  readonly children?: ReactNode;
  /** A quiet line under the last bubble, where Viktor puts its timestamps. */
  readonly footer?: ReactNode;
}

/** Viktor's turn in the thread: avatar and name once, then its messages. */
export function ViktorMessage({ children, footer }: ViktorMessageProps) {
  const nameId = useId();
  return (
    <article className="message" aria-labelledby={nameId}>
      <span className="avatar" aria-hidden="true">
        {JOB.avatar}
      </span>
      <div className="message-body">
        <span className="message-name" id={nameId}>
          {JOB.viktor}
        </span>
        <div className="message-stack">
          {children}
          {footer}
        </div>
      </div>
    </article>
  );
}
