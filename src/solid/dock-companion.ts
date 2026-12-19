import { type Accessor, createRenderEffect } from "solid-js";
import { focusedIn } from "../lib/behavior/focus-scope.js";

/** Marks the reveal aria-hidden once focus has left it, so assistive tech never loses a focused element. */
export function createCompanionHidden(
  open: Accessor<boolean>,
  reveal: Accessor<HTMLElement | undefined>,
): void {
  createRenderEffect(
    () => [open(), reveal()] as const,
    ([isOpen, el]) => {
      if (!el) return;
      if (isOpen) return el.removeAttribute("aria-hidden");
      const held = focusedIn(el);
      if (held instanceof HTMLElement && el.contains(held)) held.blur();
      el.setAttribute("aria-hidden", "true");
    },
  );
}
