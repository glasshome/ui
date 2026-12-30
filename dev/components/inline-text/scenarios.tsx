import { createSignal } from "solid-js";
import { InlineText } from "../../../src/solid";
import { defineScenarios } from "../../harness/types";

const Name = () => {
  const [name, setName] = createSignal("Samira");
  const [commits, setCommits] = createSignal(0);
  return (
    <div class="flex w-64 flex-col gap-2">
      <InlineText
        value={name()}
        onCommit={(next) => {
          setName(next);
          setCommits(commits() + 1);
        }}
        aria-label="Your name"
        class="text-xl font-semibold"
      />
      <span data-out="">{`${name()}|${commits()}`}</span>
    </div>
  );
};

export default defineScenarios({
  component: "InlineText",
  scenarios: [
    {
      id: "default",
      title: "A name edited where it stands",
      render: Name,
      steps: [{ press: { role: "textbox", name: "Your name" } }, { type: " K" }, { key: "Enter" }],
      keyboard: [{ key: "Tab" }, { type: " K" }, { key: "Enter" }],
    },
    {
      id: "escape",
      title: "Escape puts the name back",
      render: Name,
      steps: [{ press: { role: "textbox", name: "Your name" } }, { type: " K" }, { key: "Escape" }],
    },
  ],
});
