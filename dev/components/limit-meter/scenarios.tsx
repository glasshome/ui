import { createSignal } from "solid-js";
import { LimitMeter } from "../../../src/solid";
import { defineScenarios } from "../../harness/types";

const Meter = (props: {
  used: number;
  initialLimit: number;
  max?: number;
  busy?: boolean;
  state?: { label: string; tone: string };
}) => {
  const [limit, setLimit] = createSignal(props.initialLimit);
  const [commits, setCommits] = createSignal(0);
  return (
    <div class="p-6" data-limit={limit()} data-commits={commits()}>
      <LimitMeter
        limitLabel="Limit"
        maxLabel="Max"
        state={props.state}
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
  component: "LimitMeter",
  scenarios: [
    {
      id: "under-limit",
      title: "35 used of a limit at 60; dragging the handle moves it",
      render: () => <Meter used={35} initialLimit={60} />,
      steps: [{ drag: { ...slider, by: { x: 40, y: 0 }, stepMs: 16 } }],
    },
    {
      id: "over-limit",
      title: "80 used past a limit at 50: the fill and the used value turn destructive",
      render: () => <Meter used={80} initialLimit={50} />,
    },
    {
      id: "nothing-used",
      title: "Nothing used: the bar is empty, and the limit stands on a line of its own",
      render: () => <Meter used={0} initialLimit={60} />,
    },
    {
      id: "almost-full",
      title: "57 of 60 used: a badge says so and the bar takes its colour",
      render: () => (
        <Meter
          used={57}
          initialLimit={60}
          state={{ label: "Almost full", tone: "var(--warning)" }}
        />
      ),
    },
    {
      id: "keyboard-step",
      title: "Arrow keys move the limit by one step, each release commits",
      render: () => <Meter used={35} initialLimit={60} />,
      steps: [{ key: "Tab" }, { key: "ArrowUp" }, { key: "ArrowUp" }, { key: "ArrowDown" }],
      keyboard: [{ key: "Tab" }, { key: "ArrowUp" }, { key: "ArrowUp" }, { key: "ArrowDown" }],
    },
    {
      id: "escape-revert",
      title: "Escape while editing puts the limit back; with nothing pending it changes nothing",
      render: () => <Meter used={35} initialLimit={60} />,
      steps: [{ key: "Tab" }, { key: "Escape" }],
      keyboard: [{ key: "Tab" }, { key: "Escape" }],
    },
    {
      id: "busy",
      title: "While the write for the last edit runs the handle shows busy and takes no edit",
      render: () => <Meter used={35} initialLimit={60} busy />,
      steps: [{ key: "Tab" }, { key: "ArrowUp" }],
      keyboard: [{ key: "Tab" }, { key: "ArrowUp" }],
    },
  ],
});
