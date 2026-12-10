import { createSignal } from "solid-js";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../../src/solid";
import { defineScenarios } from "../../harness/types";

export const Actions = () => {
  const [chosen, setChosen] = createSignal("nothing");
  const [size, setSize] = createSignal("small");
  return (
    <div class="flex items-center gap-4">
      <DropdownMenu>
        <DropdownMenuTrigger as={Button} variant="outline">
          Actions
        </DropdownMenuTrigger>
        <DropdownMenuContent class="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Edit</DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => setChosen("Copy")}>Copy</DropdownMenuItem>
            <DropdownMenuItem disabled>Paste</DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuRadioGroup value={size()} onChange={setSize}>
            <DropdownMenuRadioItem value="small">Small</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="large">Large</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <span role="status" aria-label="Chosen" class="text-muted-foreground text-sm">
        {chosen()}
      </span>
    </div>
  );
};

export const ACTIONS_TRIGGER = { role: "button", name: "Actions" };
const OPEN = { press: ACTIONS_TRIGGER };

export default defineScenarios({
  component: "DropdownMenu",
  scenarios: [
    { id: "closed", title: "Closed", render: Actions },
    { id: "open", title: "Open", render: Actions, steps: [OPEN] },
    {
      id: "keyboard",
      title: "Choose an item by keys",
      render: Actions,
      steps: [OPEN, { press: { role: "menuitem", name: "Copy" } }],
      keyboard: [{ key: "Tab" }, { key: "Enter" }, { key: "Enter" }],
    },
    {
      id: "in-dialog",
      title: "Inside a dialog",
      render: Actions,
      within: "dialog",
      steps: [OPEN],
    },
    {
      id: "in-shadow-root",
      title: "Inside a closed shadow root",
      render: Actions,
      within: "shadow-root",
      steps: [OPEN, { press: { role: "menuitem", name: "Copy" } }],
    },
  ],
});
