import { createSignal } from "solid-js";
import { Button } from "../../../src/solid/button.js";
import {
  DockedPanel,
  DockedPanelBody,
  DockedPanelFooter,
  DockedPanelHeader,
} from "../../../src/solid/docked-panel.js";
import { defineScenarios } from "../../harness/types";

const Studio = (props: { glass?: boolean; narrow?: boolean }) => {
  const [open, setOpen] = createSignal(true);
  const [collapsed, setCollapsed] = createSignal(false);
  const [presses, setPresses] = createSignal(0);
  return (
    <div class="p-6">
      <Button onClick={() => setPresses((n) => n + 1)}>Page button</Button>
      <p>Pressed {presses()}</p>
      <DockedPanel
        open={open()}
        glass={props.glass}
        docksFrom={props.narrow ? "lg" : "md"}
        width={props.narrow ? "21rem" : undefined}
        right={props.narrow ? "5rem" : undefined}
        aria-label="Studio"
        collapsed={collapsed()}
        onCollapsedChange={setCollapsed}
      >
        <DockedPanelHeader>
          <h2 class="font-semibold">Studio</h2>
        </DockedPanelHeader>
        <DockedPanelBody>
          <p>Colors</p>
          <p class="text-muted-foreground text-sm">Pick the main color of your home.</p>
        </DockedPanelBody>
        <DockedPanelFooter>
          <Button class="flex-1" onClick={() => setOpen(false)}>
            Done
          </Button>
        </DockedPanelFooter>
      </DockedPanel>
    </div>
  );
};

const pagePress = { press: { role: "button", name: "Page button" } };
const done = { press: { role: "button", name: "Done" } };

export default defineScenarios({
  component: "DockedPanel",
  scenarios: [
    {
      id: "beside",
      title: "Beside the page, which stays live",
      render: () => <Studio />,
      steps: [pagePress, done],
    },
    {
      id: "glass",
      title: "The page shows through it",
      render: () => <Studio glass />,
    },
    {
      id: "narrow",
      title: "21 rem wide, 5 rem from the edge, docked from 1024 px",
      render: () => <Studio glass narrow />,
    },
    {
      id: "folded",
      title: "On a phone the handle folds it to its header",
      render: () => <Studio glass />,
      width: "phone",
      phoneOnly: true,
      steps: [
        { touch: { role: "button", name: "Hide panel" } },
        { touch: { role: "button", name: "Show panel" } },
      ],
    },
  ],
});
