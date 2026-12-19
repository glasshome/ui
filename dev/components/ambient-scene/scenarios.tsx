import { AmbientScene, Card, Icon } from "../../../src/solid";
import { defineScenarios } from "../../harness/types";

const NIGHT_SKY = {
  background: "linear-gradient(to bottom, oklch(0.32 0.05 255), oklch(0.18 0.03 265))",
};

export const SnowyWall = (props: { intensity?: number }) => (
  <div class="relative h-72 w-80 overflow-hidden rounded-3xl p-4" style={NIGHT_SKY}>
    <AmbientScene scene="snow" intensity={props.intensity} />
    <Card padding="md" class="relative w-40 gap-1">
      <span class="flex items-center gap-2 text-sm font-medium">
        <Icon icon="lucide:thermometer-snowflake" width={18} />
        Outside
      </span>
      <span class="text-3xl font-semibold tracking-tight">-3°</span>
    </Card>
  </div>
);

export default defineScenarios({
  component: "AmbientScene",
  scenarios: [
    {
      id: "behind-a-widget",
      title: "Snow at the default intensity behind a glass widget",
      render: () => <SnowyWall />,
    },
    {
      id: "heaviest",
      title: "Full intensity: the flake cap",
      render: () => <SnowyWall intensity={1} />,
    },
  ],
});
