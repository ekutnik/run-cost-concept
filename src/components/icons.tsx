/** Small inline icons, decorative: every control they sit in has a label. */

export function CheckIcon() {
  return (
    <svg
      className="icon icon--ok"
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 8.5l3.5 3.5L13 5" />
    </svg>
  );
}

export function StopIcon() {
  return (
    <svg className="icon icon--stop" aria-hidden="true" viewBox="0 0 10 10">
      <rect width="10" height="10" rx="2.5" fill="currentColor" />
    </svg>
  );
}

export function ChevronIcon() {
  return (
    <svg
      className="icon icon--chevron"
      aria-hidden="true"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 4.5l3 3 3-3" />
    </svg>
  );
}

/** At the right end of the terms line: it opens Job details. */
export function ChevronRightIcon() {
  return (
    <svg
      className="icon icon--chevron"
      aria-hidden="true"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4.5 3l3 3-3 3" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg
      className="icon"
      aria-hidden="true"
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    >
      <path d="M2 2l10 10M12 2L2 12" />
    </svg>
  );
}

export function SendIcon() {
  return (
    <svg
      className="icon"
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 13V3M4 7l4-4 4 4" />
    </svg>
  );
}

/** The arrow on Viktor's choice buttons ("→ Keep them out"). */
export function ArrowIcon() {
  return (
    <svg
      className="icon"
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

export function FileIcon() {
  return (
    <svg
      className="icon icon--file"
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 1.5h5l3 3v10H4z" />
      <path d="M6.5 8h3M6.5 10.5h3" />
    </svg>
  );
}

/** Three plain lines: the job's tile. Not Viktor's icon. */
export function JobIcon() {
  return (
    <svg
      className="icon"
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    >
      <path d="M3 4.5h10M3 8h10M3 11.5h7" />
    </svg>
  );
}
