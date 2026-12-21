import { createSignal } from "solid-js";
import { ConnectionLine } from "../../../src/solid";
import { defineScenarios } from "../../harness/types";

const START = { icon: "lucide:house", label: "GlassHome" };
const END = { icon: "mdi:home-assistant", label: "Home Assistant" };

const Line = (props: {
  state: "connected" | "connecting" | "broken";
  size?: "sm" | "md";
  pressable?: boolean;
}) => {
  const [presses, setPresses] = createSignal(0);
  return (
    <div class="w-80" data-presses={presses()}>
      <ConnectionLine
        state={props.state}
        size={props.size}
        start={START}
        end={END}
        pressLabel="Connection to Home Assistant"
        onPress={props.pressable === false ? undefined : () => setPresses(presses() + 1)}
      />
    </div>
  );
};

export default defineScenarios({
  component: "ConnectionLine",
  scenarios: [
    {
      id: "connected",
      title: "Whole and lit, a glint crossing it",
      render: () => <Line state="connected" />,
      steps: [{ press: { role: "button", name: "Connection to Home Assistant" } }],
      keyboard: [{ key: "Tab" }, { key: "Enter" }],
    },
    {
      id: "connecting",
      title: "Lit with a faster glint",
      render: () => <Line state="connecting" />,
    },
    {
      id: "broken",
      title: "Red halves pulled back, end node ringed, no glint",
      render: () => <Line state="broken" />,
    },
    {
      id: "display-only",
      title: "No press: a labelled picture",
      render: () => <Line state="connected" size="sm" pressable={false} />,
    },
  ],
});
