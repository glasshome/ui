import { cva } from "cva";
import { type Component, omit } from "solid-js";
import { type ComponentProps } from "@solidjs/web";
import { cn } from "../lib/utils.js";

const buttonGroupVariants: (props?: {
  orientation?: "horizontal" | "vertical";
  class?: string;
}) => string = cva({
  base: "flex w-fit items-stretch has-[>[data-slot=button-group]]:gap-2 [&>*]:focus-visible:relative [&>*]:focus-visible:z-10 has-[select[aria-hidden=true]:last-child]:[&>[data-slot=select-trigger]:last-of-type]:rounded-r-md [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1",
  variants: {
    orientation: {
      horizontal:
        "[&>*:not(:first-child)]:rounded-l-none [&>*:not(:first-child)]:border-l-0 [&>*:not(:last-child)]:rounded-r-none",
      vertical:
        "flex-col [&>*:not(:first-child)]:rounded-t-none [&>*:not(:first-child)]:border-t-0 [&>*:not(:last-child)]:rounded-b-none",
    },
  },
  defaultVariants: {
    orientation: "horizontal",
  },
});

const ButtonGroup: Component<
  ComponentProps<"div"> & { orientation?: "horizontal" | "vertical" }
> = (props) => {
  const rest = omit(props, "class", "orientation");
  return (
    <div
      data-slot="button-group"
      data-orientation={props.orientation}
      class={cn(buttonGroupVariants({ orientation: props.orientation }), props.class)}
      {...rest}
    />
  );
};

export { ButtonGroup };
