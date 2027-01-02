import { children, createContext, createSignal, onSettled, Show } from "solid-js";
import { useRequired } from "../lib/context.js";
import { type JSX } from "@solidjs/web";
import { CARD_SURFACE } from "../lib/card-classes.js";
import { cn } from "../lib/utils.js";
import { Icon } from "./icon.js";
import { useUiText } from "./locale.js";
import { Ornament } from "./ornament.js";
import { PickerRow } from "./picker-row.js";
import { isItemActivation, RadioGroup, RadioGroupItem, useRadioGroup } from "./radio-group.js";

/* Tone without .glass-tint: the card holds body copy, which must stay foreground-coloured. */
const OPTION_CARD_CHROME = `${CARD_SURFACE} group/option-card relative cursor-pointer overflow-hidden rounded-xl transition-glass duration-(--duration-expand) [&:not([style*=--glass-tone])]:[--glass-tone:var(--primary)] [--glass-wash:9%] hover:[--glass-wash:16%] has-[:focus-visible]:[--glass-edge:var(--ring)] has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring data-[checked]:[--glass-wash:30%] data-[checked]:[--glass-edge:oklch(from_var(--glass-tone)_l_c_h/0.75)] data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50`;

/* Many options a picture tells apart: small cells in the text colour, the chosen one in a ring of it. */
const OPTION_CELL_CHROME =
  "data-[checked]:outline-2 data-[checked]:-outline-offset-1 data-[checked]:outline-foreground";

/* Sub-options live inside the card: the card grows (a grid row morphing
 * 0fr -> 1fr on the morph token) while it is picked, and the content settles
 * in behind the growing edge. Nothing appears below the card. */
const OPTION_CARD_DRAWER =
  "grid grid-rows-[0fr] transition-[grid-template-rows] duration-(--duration-morph) ease-(--ease-morph) group-data-[checked]/option-card:grid-rows-[1fr]";
/* Flat: hover is a tint, the current row is the check plus full text colour.
 * The rows start under the title text (card pad + icon + gap, less the row's own pad). */
const OPTION_CHOICE_ROW =
  "rounded-sm text-foreground/75 transition-colors duration-(--duration-state) hover:bg-foreground/5 aria-checked:text-foreground";

const OPTION_CARD_DRAWER_CONTENT =
  "-translate-y-2 flex flex-col gap-0.5 pr-1 pb-2 pl-[calc(var(--spacing)*3.5+54px)] opacity-0 transition-[opacity,translate] duration-(--duration-expand) ease-(--ease-morph) group-data-[checked]/option-card:translate-y-0 group-data-[checked]/option-card:opacity-100";

/* Sub-options are rows of the card, chosen in place: the same row a picker
 * list shows, flat on the card (a glass pill on a glass card is a layer too
 * many), the check and text weight marking the current one. The card owns the
 * value (`subValue` / `onSubChange`); a choice registers so the card knows
 * it has rows to name as a radiogroup. */
type ChoiceContext = {
  subValue: () => string | undefined;
  pick: (value: string) => void;
  register: (value: string) => () => void;
};
const OptionChoiceContext = createContext<ChoiceContext>();

export function OptionChoice(props: {
  value: string;
  label: string;
  hint?: string;
  icon?: string;
  disabled?: boolean;
}) {
  const card = useRequired(OptionChoiceContext, "OptionChoice", "OptionCard");
  onSettled(() => {
    return card.register(props.value);
  });
  const selected = () => card.subValue() === props.value;
  return (
    <PickerRow
      as="button"
      type="button"
      role="radio"
      aria-checked={selected() ? "true" : "false"}
      data-slot="option-choice"
      class={OPTION_CHOICE_ROW}
      disabled={props.disabled}
      icon={props.icon}
      title={props.label}
      subtitle={props.hint}
      selected={selected()}
      multi={false}
      onClick={() => !props.disabled && card.pick(props.value)}
    />
  );
}

export function OptionCardGroup(props: {
  value: string | null;
  onChange: (value: string) => void;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  class?: string;
  children: JSX.Element;
}) {
  return (
    <RadioGroup
      class={cn("gap-2", props.class)}
      value={props.value ?? ""}
      onChange={props.onChange}
      aria-label={props["aria-label"]}
      aria-labelledby={props["aria-labelledby"]}
    >
      {props.children}
    </RadioGroup>
  );
}

export function OptionCard(props: {
  value: string;
  title: string;
  description?: string;
  icon?: string;
  iconImage?: string;
  /** Per-option tone (setup's brand colours); the theme primary when absent. */
  accentVar?: string;
  /** `cell` stacks a bare icon over a small title, for a grid of many. */
  layout?: "row" | "cell";
  /** Drop the check when picking the card is itself the next step. */
  ornament?: "check" | "none";
  /** Fires on every click, including a re-pick of the already-checked card,
   *  which the group's `onChange` alone never reports. */
  onPick?: () => void;
  disabled?: boolean;
  /** Picks do nothing while the pick's work runs; unlike `disabled` it keeps focus. */
  busy?: boolean;
  class?: string;
  /** The current sub-option (an OptionChoice value). */
  subValue?: string;
  onSubChange?: (value: string) => void;
  /** Sub-options (OptionChoice rows) or a custom body. The card grows to
   *  reveal them while it is picked. */
  children?: JSX.Element;
}) {
  const group = useRadioGroup();
  const text = useUiText();
  const cell = () => props.layout === "cell";
  const tone = () => props.accentVar ?? (cell() ? "var(--foreground)" : undefined);
  const checked = () => group.isSelectedValue(props.value);
  const [choices, setChoices] = createSignal<string[]>([]);
  const choice: ChoiceContext = {
    subValue: () => props.subValue,
    pick: (value) => props.onSubChange?.(value),
    register: (value) => {
      setChoices((list) => [...list, value]);
      return () => setChoices((list) => list.filter((v) => v !== value));
    },
  };
  const kids = children(() => (
    <OptionChoiceContext value={choice}>{props.children}</OptionChoiceContext>
  ));
  return (
    <div
      data-slot="option-card"
      data-checked={checked() ? "" : undefined}
      data-disabled={props.disabled ? "" : undefined}
      class={cn(OPTION_CARD_CHROME, cell() && OPTION_CELL_CHROME, props.class)}
      style={tone() ? ({ "--glass-tone": tone() } as JSX.CSSProperties) : undefined}
    >
      <RadioGroupItem
        value={props.value}
        disabled={props.disabled}
        busy={props.busy}
        showControl={false}
        onClick={(event: MouseEvent) =>
          !props.disabled && !props.busy && isItemActivation(event) && props.onPick?.()
        }
        class="relative w-full cursor-pointer overflow-hidden rounded-[inherit] text-left"
      >
        {/* On the header row, not the card: a grown card keeps its rows clear. */}
        <Ornament kind={props.ornament ?? (cell() ? "none" : "check")} />
        <div
          data-slot="option-card-row"
          class={cn(
            "flex w-full items-center",
            cell() ? "min-h-18 flex-col gap-1.5 px-1 pt-3 pb-2 text-center" : "gap-3.5 p-3.5",
          )}
        >
          <Show
            when={cell() && props.icon}
            fallback={<OptionIconWell icon={props.icon} image={props.iconImage} />}
          >
            {(icon) => <Icon icon={icon()} width={24} height={24} aria-hidden="true" />}
          </Show>
          <div class={cn("flex min-w-0 flex-col gap-0.5", cell() ? "w-full" : "flex-1")}>
            <span
              data-slot="option-card-title"
              class={cn(
                "wrap-break-word",
                cell()
                  ? "text-xs leading-tight font-medium hyphens-auto"
                  : "text-base leading-snug font-semibold",
              )}
            >
              {props.title}
            </span>
            <Show when={props.description}>
              {(description) => (
                <span
                  data-slot="option-card-description"
                  class="text-muted-foreground text-sm leading-normal wrap-break-word"
                >
                  {description()}
                </span>
              )}
            </Show>
          </div>
        </div>
      </RadioGroupItem>
      <Show when={kids.toArray().length > 0}>
        <div data-slot="option-card-drawer" class={OPTION_CARD_DRAWER}>
          <div class="min-h-0 overflow-hidden">
            {/* biome-ignore lint/a11y/useAriaPropsSupportedByRole: the role is always radiogroup or group, both take aria-label */}
            <div
              role={choices().length > 0 ? "radiogroup" : "group"}
              aria-label={text("ui.option-card.options", { title: props.title })}
              class={OPTION_CARD_DRAWER_CONTENT}
            >
              {kids()}
            </div>
          </div>
        </div>
      </Show>
    </div>
  );
}

function OptionIconWell(props: { icon?: string; image?: string }) {
  return (
    <Show when={props.icon || props.image}>
      <span
        data-slot="option-card-icon"
        aria-hidden="true"
        class="color-calc:[color:oklch(from_var(--surface-tone)_calc((0.75_-_l)*100)_0_0)] text-primary-foreground grid size-10 shrink-0 place-items-center rounded-[14px] bg-[color-mix(in_oklab,var(--surface-tone)_80%,black)]"
      >
        <Show
          when={props.image}
          fallback={
            <Show when={props.icon}>{(icon) => <Icon icon={icon()} width={20} height={20} />}</Show>
          }
        >
          {(src) => <img src={src()} alt="" class="size-5 object-contain" />}
        </Show>
      </span>
    </Show>
  );
}
