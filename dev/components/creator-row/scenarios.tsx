import { createSignal } from "solid-js";
import { Button, CreatorRow, Icon, WidgetTrustBadge } from "../../../src/solid";
import { LONG_NAME } from "../../catalog-pictures";
import { defineScenarios } from "../../harness/types";

const Makers = () => {
  const [asked, setAsked] = createSignal("nobody");
  return (
    <div class="flex w-full flex-col gap-8 p-4">
      <CreatorRow
        name="GlassHome"
        mark={<WidgetTrustBadge isOfficial />}
        facts="21 widgets, in 35.3k homes"
        actions={
          <Button variant="outline" size="touch" onClick={() => setAsked("GlassHome")}>
            <Icon icon="lucide:message-circle" />
            Ask for help
          </Button>
        }
      />
      <CreatorRow name="mira" facts="1 widget" />
      <CreatorRow
        name={LONG_NAME}
        mark={<WidgetTrustBadge isOfficial />}
        facts="142 widgets in twelve languages, in 1,204,553 homes"
      />
      <span data-out="">{asked()}</span>
    </div>
  );
};

export default defineScenarios({
  component: "CreatorRow",
  scenarios: [
    {
      id: "makers",
      title: "A maker to ask, one with nothing to press, one with a very long name",
      render: Makers,
      steps: [{ press: { role: "button", name: "Ask for help" } }],
      keyboard: [{ key: "Tab" }, { key: "Enter" }],
    },
  ],
});
