import { useId, type ReactNode } from "react";
import { JOB } from "../copy";

/** My message: a dark bubble on the right. */
export function UserMessage({ children }: { readonly children: ReactNode }) {
  return (
    <article className="message message--user" aria-label={JOB.you}>
      <p className="bubble bubble--user">{children}</p>
    </article>
  );
}

interface ViktorMessageProps {
  /** A grey status line in place of a bubble, while Viktor works. */
  readonly status?: string;
  /** The bubble's content. */
  readonly children?: ReactNode;
  /** A quiet line under the bubble, where Viktor puts its timestamps. */
  readonly footer?: ReactNode;
}

/** Viktor's message: avatar, name, then a status line or a bubble. */
export function ViktorMessage({
  status,
  children,
  footer,
}: ViktorMessageProps) {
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
        {status !== undefined && <p className="status-line">{status}</p>}
        {children !== undefined && <div className="bubble">{children}</div>}
        {footer}
      </div>
    </article>
  );
}
