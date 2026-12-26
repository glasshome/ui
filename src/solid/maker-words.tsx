import { type JSX } from "@solidjs/web";

const isWord = (part: unknown): part is string | number =>
  typeof part === "string" || typeof part === "number";

/** What a `by` line holds: its words, cut short where the line ends, and its mark, always whole. */
export function MakerWords(props: { slot: string; parts: JSX.Element[] }) {
  return (
    <>
      <span data-slot={props.slot} class="truncate empty:hidden">
        {props.parts.filter(isWord).join("")}
      </span>
      {props.parts.filter((part) => !isWord(part))}
    </>
  );
}
