import { createSignal, Show } from "solid-js";
import { DeviceTile } from "../../../src/solid";
import { defineScenarios } from "../../harness/types";

const Shapes = () => (
  <div class="flex items-start gap-3">
    <DeviceTile name="Phone" shape="phone" />
    <DeviceTile name="Kitchen" shape="tablet" current caption={<span>This device</span>} />
    <DeviceTile name="Study" shape="desk" />
  </div>
);

const Waiting = () => {
  const [state, setState] = createSignal<"waiting" | "allowed" | "refused">("waiting");
  return (
    <div class="flex items-start gap-3">
      <Show when={state() === "waiting"}>
        <DeviceTile
          name="Guest phone"
          shape="phone"
          waiting={{
            onAllow: () => setState("allowed"),
            onRefuse: () => setState("refused"),
            allowLabel: "Let in",
            refuseLabel: "Refuse",
          }}
        />
      </Show>
      <span data-out="">{state()}</span>
    </div>
  );
};

const Pressable = () => {
  const [presses, setPresses] = createSignal(0);
  return (
    <div class="flex items-start gap-3">
      <DeviceTile
        name="Desk"
        shape="desk"
        pressLabel="Sign out Desk"
        onPress={() => setPresses(presses() + 1)}
      />
      <span data-out="">{presses()}</span>
    </div>
  );
};

const Add = () => {
  const [presses, setPresses] = createSignal(0);
  return (
    <div class="flex items-start gap-3">
      <DeviceTile
        name="Add"
        shape="tablet"
        dashed
        pressLabel="Connect a device"
        onPress={() => setPresses(presses() + 1)}
      />
      <span data-out="">{presses()}</span>
    </div>
  );
};

export default defineScenarios({
  component: "DeviceTile",
  scenarios: [
    { id: "default", title: "Phone, current tablet and desk", render: Shapes },
    {
      id: "waiting",
      title: "A waiting device offers let in and refuse",
      render: Waiting,
      steps: [{ press: { role: "button", name: "Let in" } }],
      keyboard: [{ key: "Tab" }, { key: "Enter" }],
    },
    {
      id: "pressable",
      title: "A pressable device is one button",
      render: Pressable,
      steps: [{ press: { role: "button", name: "Sign out Desk" } }],
      keyboard: [{ key: "Tab" }, { key: "Enter" }],
    },
    {
      id: "add",
      title: "A dashed tile is the press that adds a device",
      render: Add,
      steps: [{ press: { role: "button", name: "Connect a device" } }],
      keyboard: [{ key: "Tab" }, { key: "Enter" }],
    },
  ],
});
