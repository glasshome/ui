import { type Component, Repeat } from "solid-js";
import { cn } from "../lib/utils.js";
import type { DockPlacement } from "./dock-paging.js";
import { useUiText } from "./locale.js";

const DOTS_AT: Record<DockPlacement, string> = {
  bottom: "inset-x-0 bottom-1.5",
  // 10px from the glass rim, which draws a 1px border.
  left: "inset-y-0 left-[9px] -z-1 flex-col items-center",
  right: "inset-y-0 right-[9px] -z-1 flex-col items-center",
};

/** The dock's page dots. Every slot has one, and CSS draws as many as there are pages. */
export const DockPages: Component<{
  ref: (el: HTMLDivElement) => void;
  placement: DockPlacement;
  slots: number;
  pages: number;
  page: number;
  /** Called as each dot renders; the ref it gives watches that dot. */
  dotRef: () => (el: Element) => void;
  onTurn: (page: number) => void;
}> = (props) => {
  const text = useUiText();
  return (
    <div
      ref={props.ref}
      data-slot="dock-pages"
      class={cn("pointer-events-auto absolute flex justify-center", DOTS_AT[props.placement])}
    >
      <Repeat count={props.slots}>
        {(i) => (
          <button
            ref={props.dotRef()}
            type="button"
            data-slot="dock-page"
            aria-label={text("ui.dock.page", { page: i + 1 })}
            aria-current={props.page === i ? "true" : undefined}
            inert={i >= props.pages || props.pages < 2}
            onClick={() => props.onTurn(i)}
            style={{ "--dock-page": i }}
            class={cn(
              "transition-glass rounded-full",
              props.page === i ? "bg-foreground/70" : "bg-foreground/25",
            )}
          />
        )}
      </Repeat>
    </div>
  );
};
