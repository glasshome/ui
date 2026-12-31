import { createSignal, For } from "solid-js";
import { Chip, ChipAdd, ChipButton } from "../../../src/solid";
import { defineScenarios } from "../../harness/types";

const Addresses = () => {
  const [list, setList] = createSignal(["home.example.net"]);
  return (
    <div class="flex w-96 flex-wrap gap-2">
      <For each={list()}>
        {(address) => (
          <Chip
            icon="lucide:link"
            onRemove={() => setList(list().filter((a) => a !== address))}
            removeLabel={`Remove ${address}`}
          >
            {address}
          </Chip>
        )}
      </For>
      <ChipAdd
        label="Add"
        aria-label="New address"
        type="url"
        onAdd={(next) => {
          if (!next.includes(".")) return false;
          setList([...list(), next]);
          return true;
        }}
      />
      <span data-out="">{list().join("|")}</span>
    </div>
  );
};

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
  component: "Chip",
  scenarios: [
    {
      id: "remove",
      title: "An address removed from its chip",
      render: Addresses,
      steps: [{ press: { role: "button", name: "Remove home.example.net" } }],
    },
    {
      id: "add",
      title: "An address typed into the dashed chip",
      render: Addresses,
      steps: [
        { press: { role: "textbox", name: "New address" } },
        { type: "cabin.example.net" },
        { key: "Enter" },
      ],
      keyboard: [{ key: "Tab" }, { key: "Tab" }, { type: "cabin.example.net" }, { key: "Enter" }],
    },
    {
      id: "choice",
      title: "One of a row of chips chosen",
      render: Kinds,
      steps: [{ press: { role: "button", name: "Media" } }],
    },
  ],
});
