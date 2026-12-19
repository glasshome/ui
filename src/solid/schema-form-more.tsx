import type { JSX } from "@solidjs/web";
import { createSignal, For, untrack } from "solid-js";
import { SECTION_ROW_SURFACE } from "../lib/card-classes.js";
import { cn } from "../lib/utils.js";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible.js";
import { CountPill } from "./count-pill.js";
import { Icon } from "./icon.js";
import { useUiText } from "./locale.js";
import type { FieldEntry } from "./schema-form-schema.js";
import { SectionIcon } from "./section-card.js";

/** The fields few homeowners change, folded into one unit that grows open around them. */
export function MoreSettings(props: {
  fields: FieldEntry[];
  /** The titles of the folded fields that show now. */
  names: string[];
  set: boolean;
  flagged: boolean;
  children: (entry: FieldEntry) => JSX.Element;
}) {
  const text = useUiText();
  const [opened, setOpened] = createSignal(untrack(() => props.set));
  return (
    <Collapsible
      open={opened() || props.flagged}
      onOpenChange={setOpened}
      data-slot="schema-form-more"
      class={cn(SECTION_ROW_SURFACE, "group/more rounded-lg")}
    >
      <CollapsibleTrigger
        class={cn(
          "flex min-h-14 w-full items-center gap-3 rounded-[inherit] px-3 py-2.5 text-left outline-none",
          "group-data-closed/more:hover:bg-foreground/[0.03] focus-visible:ring-ring/50 transition-colors duration-(--duration-micro) focus-visible:ring-[3px]",
        )}
      >
        <SectionIcon icon="lucide:settings-2" size="sm" />
        <span class="flex min-w-0 flex-1 flex-col gap-0.5">
          <span class="text-sm leading-snug font-medium">{text("ui.schema-form.more")}</span>
          <span class="text-muted-foreground truncate text-xs leading-snug group-data-expanded/more:hidden">
            {props.names.join(", ")}
          </span>
        </span>
        <CountPill>{props.names.length}</CountPill>
        <Icon
          icon="lucide:chevron-down"
          width={16}
          height={16}
          aria-hidden="true"
          class="text-muted-foreground shrink-0 transition-transform duration-(--duration-state) ease-(--ease-morph) group-data-expanded/more:rotate-180"
        />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div class="border-border/50 mx-3 flex flex-col gap-6 border-t pt-4 pb-4">
          <For each={props.fields}>{(entry) => props.children(entry)}</For>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
