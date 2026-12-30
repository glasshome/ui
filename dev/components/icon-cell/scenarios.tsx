import { createSignal } from "solid-js";
import { IconCell } from "../../../src/solid";
import { defineScenarios } from "../../harness/types";

const Updates = () => {
  const [updated, setUpdated] = createSignal(0);
  return (
    <div class="flex w-120 max-w-full flex-wrap items-start gap-2.5">
      <div class="w-32">
        <IconCell
          icon="lucide:cloud-sun"
          name="Weather"
          ring
          pressLabel="Update Weather"
          onPress={() => setUpdated(updated() + 1)}
        />
      </div>
      <div class="w-32">
        <IconCell icon="lucide:camera" name="Camera" mark="people" paused note="paused" />
      </div>
      <div class="w-32">
        <IconCell
          icon="lucide:plus"
          name="Add"
          pressLabel="Add widget"
          onPress={() => setUpdated(updated() + 10)}
        />
      </div>
      <span data-out="">{updated()}</span>
    </div>
  );
};

export default defineScenarios({
  component: "IconCell",
  scenarios: [
    {
      id: "update",
      title: "A ringed cell is one button; a paused one is a word under a grey picture",
      render: Updates,
      steps: [{ press: { role: "button", name: "Update Weather" } }],
      keyboard: [{ key: "Tab" }, { key: "Enter" }],
    },
  ],
});
