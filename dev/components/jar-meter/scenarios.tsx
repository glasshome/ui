import { createSignal } from "solid-js";
import { JarMeter } from "../../../src/solid";
import { defineScenarios } from "../../harness/types";

const Jar = (props: { used: number; initialLimit: number; max?: number; busy?: boolean }) => {
  const [limit, setLimit] = createSignal(props.initialLimit);
  const [commits, setCommits] = createSignal(0);
  return (
    <div class="p-6" data-limit={limit()} data-commits={commits()}>
      <JarMeter
        label="Files"
        icon="lucide:folder"
        used={props.used}
        limit={limit()}
        max={props.max ?? 100}
        step={5}
        busy={props.busy}
        format={(n) => `${n} GB`}
        onLimit={(n) => {
          setLimit(n);
          setCommits(commits() + 1);
        }}
      />
    </div>
  );
};

const slider = { role: "slider", name: "Files" };

export default defineScenarios({
  component: "JarMeter",
  scenarios: [
    {
      id: "under-limit",
      title: "35 of 100 used, the limit line at 60; dragging the grip moves the line",
      render: () => <Jar used={35} initialLimit={60} />,
      steps: [{ drag: { ...slider, by: { x: 0, y: -30 }, stepMs: 16 } }],
    },
    {
      id: "over-limit",
      title: "80 used past a limit at 50: the fill and the line turn destructive",
      render: () => <Jar used={80} initialLimit={50} />,
    },
    {
      id: "keyboard-step",
      title: "Arrow keys move the limit by one step, each release commits",
      render: () => <Jar used={35} initialLimit={60} />,
      steps: [{ key: "Tab" }, { key: "ArrowUp" }, { key: "ArrowUp" }, { key: "ArrowDown" }],
      keyboard: [{ key: "Tab" }, { key: "ArrowUp" }, { key: "ArrowUp" }, { key: "ArrowDown" }],
    },
    {
      id: "escape-revert",
      title: "Escape while editing puts the limit back; with nothing pending it changes nothing",
      render: () => <Jar used={35} initialLimit={60} />,
      steps: [{ key: "Tab" }, { key: "Escape" }],
      keyboard: [{ key: "Tab" }, { key: "Escape" }],
    },
    {
      id: "busy",
      title: "While the write for the last edit runs the line shows busy and takes no edit",
      render: () => <Jar used={35} initialLimit={60} busy />,
      steps: [{ key: "Tab" }, { key: "ArrowUp" }],
      keyboard: [{ key: "Tab" }, { key: "ArrowUp" }],
    },
  ],
});
