import { createSignal } from "solid-js";
import { AddItem } from "../../../src/solid";
import { defineScenarios } from "../../harness/types";

const Shapes = () => {
  const [taps, setTaps] = createSignal(0);
  const add = () => setTaps(taps() + 1);
  return (
    <div class="flex w-140 max-w-full flex-wrap items-start gap-5">
      <AddItem shape="face" label="Add" name="Add person" onPress={add} />
      <div class="w-32">
        <AddItem shape="cell" label="Add" name="Add widget" onPress={add} />
      </div>
      <div class="w-40">
        <AddItem shape="wide" label="Add" name="Add dashboard" onPress={add} />
      </div>
      <div class="w-24">
        <AddItem shape="square" label="Add" name="Add picture" onPress={add} />
      </div>
      <div class="w-60">
        <AddItem shape="row" label="Connect a device" onPress={add} />
      </div>
      <span data-out="">{taps()}</span>
    </div>
  );
};

export default defineScenarios({
  component: "AddItem",
  scenarios: [
    {
      id: "shapes",
      title: "One dashed look in the shape of what it adds",
      render: Shapes,
      steps: [{ press: { role: "button", name: "Add person" } }],
      keyboard: [{ key: "Tab" }, { key: "Enter" }],
    },
  ],
});
