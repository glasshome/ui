import { createSignal } from "solid-js";
import { GroupCard } from "../../../src/solid";
import { defineScenarios } from "../../harness/types";

const Picture = () => <div class="bg-primary/25" />;

const Half = () => (
  <div class="w-48">
    <GroupCard href="#look" label="Look" picture={<Picture />} meta={<span>Dark</span>} />
  </div>
);

const Wide = () => (
  <div class="max-w-96">
    <GroupCard href="#home" label="Home" size="wide" current picture={<Picture />} />
  </div>
);

const WithControls = () => {
  const [sun, setSun] = createSignal(false);
  return (
    <div class="w-48">
      <GroupCard href="#look" label="Look" picture={<Picture />} meta={<span>Dark</span>}>
        <button
          type="button"
          class="h-7"
          aria-pressed={sun() ? "true" : "false"}
          onClick={() => setSun(!sun())}
        >
          Sun
        </button>
      </GroupCard>
    </div>
  );
};

const Live = () => {
  const [sun, setSun] = createSignal(false);
  const [copy, setCopy] = createSignal(0);
  return (
    <div class="max-w-96">
      <GroupCard
        href="#look"
        label="Look"
        size="wide"
        live
        picture={
          <button type="button" class="bg-primary/25" onClick={() => setCopy(copy() + 1)}>
            Copy {copy()}
          </button>
        }
        corner={
          <button
            type="button"
            class="h-7"
            aria-pressed={sun() ? "true" : "false"}
            onClick={() => setSun(!sun())}
          >
            Sun
          </button>
        }
      />
    </div>
  );
};

export default defineScenarios({
  component: "GroupCard",
  scenarios: [
    { id: "default", title: "A half card, label left and meta right", render: Half },
    { id: "wide-current", title: "A wide card for the current page", render: Wide },
    {
      id: "controls",
      title: "A button over the card takes its own press",
      render: WithControls,
      steps: [{ press: { role: "button", name: "Sun" } }],
      keyboard: [{ key: "Tab" }, { key: "Tab" }, { key: "Enter" }],
    },
    {
      id: "live-corner",
      title: "A live picture and a corner control each take their own press",
      render: Live,
      steps: [
        { press: { role: "button", name: "Sun" } },
        { press: { role: "button", name: "Copy 0" } },
      ],
    },
  ],
});
