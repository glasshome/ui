import { createSignal, For } from "solid-js";
import { ChipButton } from "../../../src/solid";
import { defineScenarios } from "../../harness/types";

const KINDS = ["All", "Climate", "Media"];

const Kinds = () => {
  const [kind, setKind] = createSignal("All");
  return (
    <div class="flex w-96 flex-wrap gap-2 py-2">
      <For each={KINDS}>
        {(name) => (
          <ChipButton pressed={kind() === name} onClick={() => setKind(name)}>
            {name}
          </ChipButton>
        )}
      </For>
      <ChipButton icon="lucide:search" data-word="light" onClick={() => setKind("Light")}>
        Light
      </ChipButton>
      <span data-out="">{kind()}</span>
    </div>
  );
};

export default defineScenarios({
  component: "ChipButton",
  scenarios: [
    {
      id: "choice",
      title: "One of a row of chips chosen",
      render: Kinds,
      steps: [{ press: { role: "button", name: "Media" } }],
    },
  ],
});
