import { createSignal, For, Show } from "solid-js";
import { Badge } from "./badge.js";
import { Icon } from "./icon.js";
import { Input } from "./input.js";
import { useUiText } from "./locale.js";
import { type ExtendedJSONSchema, itemsOf } from "./schema-form-schema.js";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group.js";

export function ChoicesControl(props: {
  prop: ExtendedJSONSchema;
  value: unknown;
  onChange: (value: unknown) => void;
  labelledBy?: string;
}) {
  const current = () => props.value ?? props.prop.default;
  const enumValues = () => (itemsOf(props.prop).enum ?? []).map(String);
  const labelFor = (v: string) => props.prop.labels?.[v] ?? v;

  return (
    <ToggleGroup
      multiple
      aria-labelledby={props.labelledBy}
      value={(current() as string[] | undefined) ?? []}
      onChange={(vals) => {
        const order = enumValues();
        props.onChange((vals ?? []).slice().sort((a, b) => order.indexOf(a) - order.indexOf(b)));
      }}
      class="flex flex-wrap gap-1"
    >
      <For each={enumValues()}>
        {(v) => <ToggleGroupItem value={v}>{labelFor(v)}</ToggleGroupItem>}
      </For>
    </ToggleGroup>
  );
}

export function StringListField(props: {
  value: string[];
  onChange: (value: string[]) => void;
  labelledBy?: string;
}) {
  const text = useUiText();
  const [input, setInput] = createSignal("");

  const addItem = (item: string) => {
    const trimmed = item.trim();
    if (!trimmed || props.value.includes(trimmed)) return;
    props.onChange([...props.value, trimmed]);
    setInput("");
  };

  return (
    <fieldset
      aria-labelledby={props.labelledBy}
      class="flex min-w-0 flex-col gap-2"
      data-slot="schema-form-string-list"
    >
      <Show when={props.value.length > 0}>
        <div class="flex flex-wrap gap-1.5">
          <For each={props.value}>
            {(item) => (
              <Badge>
                {item}
                <button
                  type="button"
                  aria-label={text("ui.schema-form.remove", { name: item })}
                  onClick={() => props.onChange(props.value.filter((v) => v !== item))}
                  class="hover:text-destructive cursor-pointer rounded-sm"
                >
                  <Icon icon="lucide:x" width={12} height={12} aria-hidden="true" />
                </button>
              </Badge>
            )}
          </For>
        </div>
      </Show>
      <Input
        type="text"
        placeholder={text("ui.schema-form.string-list-placeholder")}
        value={input()}
        onInput={(e) => setInput(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            addItem(input());
          }
        }}
      />
    </fieldset>
  );
}
