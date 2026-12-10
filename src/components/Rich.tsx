import type { RichText } from "../copy";

/** Text with its bold parts in <strong> and its links as links. */
export function Rich({ text }: { readonly text: string | RichText }) {
  if (typeof text === "string") return text;
  return text.map((part) => {
    if (typeof part === "string") return part;
    if ("link" in part)
      return (
        <a key={part.link} className="text-link" href={part.href}>
          {part.link}
        </a>
      );
    return <strong key={part.strong}>{part.strong}</strong>;
  });
}
