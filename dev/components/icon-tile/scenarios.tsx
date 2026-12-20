import { createSignal } from "solid-js";
import { IconTile } from "../../../src/solid";
import { defineScenarios } from "../../harness/types";

const Choices = () => {
  const [on, setOn] = createSignal("See");
  return (
    <div class="grid w-64 grid-cols-3 gap-2">
      {["See", "Control", "Set up"].map((label, i) => (
        <IconTile
          icon={["lucide:eye", "lucide:sliders-horizontal", "lucide:wrench"][i] ?? "lucide:eye"}
          label={label}
          on={on() === label}
          onPress={() => setOn(label)}
        />
      ))}
    </div>
  );
};

const Guide = () => {
  const [taps, setTaps] = createSignal(0);
  return (
    <div class="flex w-40 items-start gap-3">
      <IconTile
        icon="lucide:book-open"
        label="Guides"
        mark="play"
        onPress={() => setTaps(taps() + 1)}
      />
      <span data-out="">{taps()}</span>
    </div>
  );
};

export default defineScenarios({
  component: "IconTile",
  scenarios: [
    {
      id: "default",
      title: "Three choices, one on",
      render: Choices,
      steps: [{ press: { role: "button", name: "Control" } }],
      keyboard: [{ key: "Tab" }, { key: "Tab" }, { key: "Enter" }],
    },
    {
      id: "play",
      title: "A guide tile with a play mark is one button",
      render: Guide,
      steps: [{ press: { role: "button", name: "Guides" } }],
      keyboard: [{ key: "Tab" }, { key: "Enter" }],
    },
  ],
});
