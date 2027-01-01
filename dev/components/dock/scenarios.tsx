import { createSignal } from "solid-js";
import { Button, Dock, type DockPlacement, Icon } from "../../../src/solid";
import { defineScenarios } from "../../harness/types";

const ICONS = ["lucide:house", "lucide:sofa", "lucide:bed", "lucide:utensils", "lucide:car"];

const Boards = (props: { count: number; width: number }) => {
  const [active, setActive] = createSignal("board-1");
  const items = () =>
    Array.from({ length: props.count }, (_, i) => {
      const id = `board-${i + 1}`;
      return {
        id,
        icon: <Icon icon={ICONS[i % ICONS.length] ?? "lucide:house"} width={20} height={20} />,
        label: `Board ${i + 1}`,
        isActive: active() === id,
        onClick: () => setActive(id),
      };
    });
  return (
    <div style={{ width: `${props.width}px` }}>
      <Dock items={items()} />
    </div>
  );
};

const Tools = () => (
  <>
    <Button variant="ghost" size="icon" aria-label="Undo">
      <Icon icon="lucide:undo-2" width={18} height={18} />
    </Button>
    <Button variant="ghost" size="icon" aria-label="Add widget">
      <Icon icon="lucide:plus" width={18} height={18} />
    </Button>
    <Button size="sm">Done</Button>
  </>
);

/** A dock while its dashboard is edited: the open one carries its name and a pencil, the tools stand on their own glass. */
const Editing = (props: {
  width: string;
  height?: string;
  placement?: DockPlacement;
  name?: string;
}) => {
  const [edited, setEdited] = createSignal(false);
  const items = ["Home", "Living room", "Kitchen"].map((label, i) => ({
    id: label,
    icon: <Icon icon={ICONS[i] ?? "lucide:house"} width={20} height={20} />,
    label,
    isActive: i === 1,
  }));
  return (
    <div class="flex max-w-full" style={{ width: props.width, height: props.height }}>
      <Dock
        items={items}
        placement={props.placement}
        editing
        editLook="plain"
        open={{
          id: "Living room",
          label: edited() ? "Living room, close" : "Living room, edit",
          name: props.name,
          onEdit: () => setEdited(!edited()),
        }}
        onAdd={() => {}}
        onReorder={() => {}}
        companion={<Tools />}
        companionOpen
        companionBeside
      />
    </div>
  );
};

const PRESS_OPEN = [{ press: { role: "button", name: "Living room, edit" } }];

export default defineScenarios({
  component: "Dock",
  scenarios: [
    {
      id: "fits",
      title: "Every board fits on one page",
      render: () => <Boards count={3} width={360} />,
      steps: [{ press: { role: "button", name: "Board 2" } }],
    },
    {
      id: "pages",
      title: "More boards than room: whole items per page, and dots to turn",
      render: () => <Boards count={20} width={240} />,
      steps: [{ press: { role: "button", name: "Page 2" } }],
    },
    {
      id: "editing",
      title: "Editing with room: the dock and its tools in one row",
      render: () => <Editing width="1000px" name="Living room" />,
      steps: PRESS_OPEN,
    },
    {
      id: "editing-narrow",
      title: "Editing on a phone: the tools above the dock, the pencil without the name",
      render: () => <Editing width="360px" />,
      width: "phone",
      steps: PRESS_OPEN,
    },
    {
      id: "editing-side",
      title: "Editing on a side edge: the tools under the dock",
      render: () => <Editing width="96px" height="480px" placement="left" name="Living room" />,
      steps: PRESS_OPEN,
    },
  ],
});
