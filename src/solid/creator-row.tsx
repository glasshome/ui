import { type ComponentProps, type JSX } from "@solidjs/web";
import { children, omit, Show } from "solid-js";
import { drawsSomething } from "../lib/draws-something.js";
import { cn } from "../lib/utils.js";
import { Avatar, AvatarFallback } from "./avatar.js";
import { Item, ItemActions, ItemContent, ItemMedia, ItemTitle } from "./item.js";

export type CreatorRowProps = Omit<ComponentProps<"div">, "children"> & {
  name: string;
  /** `AvatarImage` and `AvatarFallback`; left out, the name's first letter stands. */
  avatar?: JSX.Element;
  /** Beside the name and always whole, such as a verified mark. */
  mark?: JSX.Element;
  /** One line under the name. */
  facts?: string;
  /** Buttons and links: beside the name on a wide row, on a line of their own on a narrow one. */
  actions?: JSX.Element;
};

const firstLetter = (name: string) => Array.from(name.trim())[0]?.toUpperCase() ?? "";

/** Who made something: their picture, their name, a line about them, and what to do with them. */
export function CreatorRow(props: CreatorRowProps) {
  const rest = omit(props, "name", "avatar", "mark", "facts", "actions", "class");
  const avatar = children(() => props.avatar);
  const actions = children(() => props.actions);
  return (
    <div data-slot="creator-row" class={cn("@container w-full", props.class)} {...rest}>
      <Item class="gap-x-3 gap-y-3 border-0 p-0">
        <ItemMedia>
          <Avatar class="size-13">
            <Show
              when={drawsSomething(avatar)}
              fallback={
                <AvatarFallback aria-hidden="true" class="text-lg">
                  {firstLetter(props.name)}
                </AvatarFallback>
              }
            >
              {avatar()}
            </Show>
          </Avatar>
        </ItemMedia>
        <ItemContent class="min-w-0 gap-0.5">
          <ItemTitle class="w-full gap-1 text-base font-semibold">
            <span data-slot="creator-row-name" class="min-w-0 truncate">
              {props.name}
            </span>
            <Show when={props.mark}>
              {(mark) => (
                <span data-slot="creator-row-mark" class="flex shrink-0 items-center">
                  {mark()}
                </span>
              )}
            </Show>
          </ItemTitle>
          <Show when={props.facts}>
            <span data-slot="creator-row-facts" class="text-muted-foreground truncate text-sm">
              {props.facts}
            </span>
          </Show>
        </ItemContent>
        <Show when={drawsSomething(actions)}>
          <ItemActions class="basis-full flex-wrap *:flex-auto @min-[40rem]:basis-auto @min-[40rem]:flex-nowrap @min-[40rem]:*:flex-none">
            {actions()}
          </ItemActions>
        </Show>
      </Item>
    </div>
  );
}
