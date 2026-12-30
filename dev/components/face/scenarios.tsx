import { createSignal } from "solid-js";
import { Face } from "../../../src/solid";
import { defineScenarios } from "../../harness/types";

const Marks = () => (
  <div class="flex items-start gap-4">
    <Face name="Maya" color="oklch(0.8 0.1 150)" mark="crown" caption={<span>Owner</span>} />
    <Face name="Leo" color="oklch(0.8 0.1 40)" mark="waiting" caption={<span>Waiting</span>} />
    <Face name="Add" dashed />
  </div>
);

const OwnLook = () => (
  <div class="flex items-start gap-4">
    <Face name="Maya" color="oklch(0.8 0.1 150)" caption={<span>Maya</span>} />
    <Face name="Leo" color="oklch(0.8 0.1 40)" mark="own-look" caption={<span>Leo</span>} />
  </div>
);

const PHOTO =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' fill='%232563eb'/%3E%3Ccircle cx='20' cy='16' r='7' fill='%23bfdbfe'/%3E%3C/svg%3E";

const Picture = () => <Face name="Maya" image={PHOTO} mark="crown" size={64} />;

const Pressable = () => {
  const [taps, setTaps] = createSignal(0);
  return (
    <div class="flex items-start gap-4">
      <Face name="Maya" onPress={() => setTaps(taps() + 1)} />
      <span data-out="">{taps()}</span>
    </div>
  );
};

const Add = () => {
  const [taps, setTaps] = createSignal(0);
  return (
    <div class="flex items-start gap-4">
      <Face
        name="Add person"
        dashed
        icon="lucide:plus"
        size={56}
        caption={<span>Add</span>}
        onPress={() => setTaps(taps() + 1)}
      />
      <span data-out="">{taps()}</span>
    </div>
  );
};

const Stack = () => (
  <div class="flex" data-stack="">
    <Face name="Maya" size={34} overlap decorative />
    <Face name="Leo" size={34} overlap decorative />
    <Face name="Ines" size={34} overlap decorative />
  </div>
);

export default defineScenarios({
  component: "Face",
  scenarios: [
    { id: "default", title: "A crown, a waiting mark and a dashed placeholder", render: Marks },
    { id: "own-look", title: "A palette on the one who picked their own look", render: OwnLook },
    { id: "picture", title: "A picture under the crown", render: Picture },
    {
      id: "press",
      title: "A face with onPress is one button",
      render: Pressable,
      steps: [{ press: { role: "button", name: "Maya" } }],
      keyboard: [{ key: "Tab" }, { key: "Enter" }],
    },
    {
      id: "add",
      title: "A dashed face with onPress is the button that adds",
      render: Add,
      steps: [{ press: { role: "button", name: "Add person" } }],
      keyboard: [{ key: "Tab" }, { key: "Enter" }],
    },
    { id: "stack", title: "Faces in a stack each pull over the one before", render: Stack },
  ],
});
