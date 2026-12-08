import type { RichText } from "../copy";

/** Text with its bold parts in <strong>. */
export function Rich({ text }: { readonly text: RichText }) {
  return text.map((part) =>
    typeof part === "string" ? (
      part
    ) : (
      <strong key={part.strong}>{part.strong}</strong>
    ),
  );
}
