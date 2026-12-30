import { createSignal } from "solid-js";

/** Whether the picture inside `watch`'s element failed to load; its `error` and `load` do not bubble, so both are caught going down. */
export function createPictureState(): { failed: () => boolean; watch: (box: Element) => void } {
  const [failed, setFailed] = createSignal(false);
  const watch = (box: Element) => {
    box.addEventListener("error", () => setFailed(true), true);
    box.addEventListener("load", () => setFailed(false), true);
  };
  return { failed, watch };
}
