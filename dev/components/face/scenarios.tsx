import { createSignal } from "solid-js";
import { Face } from "../../../src/solid";
import { defineScenarios } from "../../harness/types";

const Marks = () => (
  <div class="flex items-start gap-4">
    <Face name="Maya" color="oklch(0.8 0.1 150)" mark="crown" caption={<span>Owner</span>} />
    <Face name="Leo" color="oklch(0.8 0.1 40)" mark="waiting" caption={<span>Waiting</span>} />
    <Face name="Add" dashed />
  </div>
);

const Pressable = () => {
  const [taps, setTaps] = createSignal(0);
  return (
    <div class="flex items-start gap-4">
      <Face name="Maya" onPress={() => setTaps(taps() + 1)} />
      <span data-out="">{taps()}</span>
    </div>
  );
};

export default defineScenarios({
  component: "Face",
  scenarios: [
    { id: "default", title: "A crown, a waiting mark and a dashed placeholder", render: Marks },
    {
      id: "press",
      title: "A face with onPress is one button",
      render: Pressable,
      steps: [{ press: { role: "button", name: "Maya" } }],
      keyboard: [{ key: "Tab" }, { key: "Enter" }],
    },
  ],
});
