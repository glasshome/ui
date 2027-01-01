import type { ComponentProps } from "solid-js";
import { expectTypeOf, it } from "vitest";
import { Alert } from "../../src/solid/alert.js";
import { AlertDialogAction } from "../../src/solid/alert-dialog.js";
import { Checkbox } from "../../src/solid/checkbox.js";
import { Button } from "../../src/solid/button.js";
import { ButtonGroup } from "../../src/solid/button-group.js";
import { DialogClose } from "../../src/solid/dialog.js";
import { Field } from "../../src/solid/field.js";
import { InputGroupAddon, InputGroupButton } from "../../src/solid/input-group.js";
import { Item } from "../../src/solid/item.js";
import { PickerSearch } from "../../src/solid/picker-search.js";
import { SelectTrigger } from "../../src/solid/select.js";
import { Toggle } from "../../src/solid/toggle.js";
import { ToggleGroup, ToggleGroupItem } from "../../src/solid/toggle-group.js";

// test-change-ok Button gains the selected variant
type Variant =
  | "default"
  | "destructive"
  | "secondary"
  | "outline"
  | "outline-destructive"
  | "ghost"
  | "selected"
  | "link"
  | undefined;
// test-change-ok Button gains the touch size
type Size = "sm" | "md" | "lg" | "touch" | "icon" | "icon-lg" | "xl" | "none" | undefined;

it("Button states its axes without null", () => {
  expectTypeOf<ComponentProps<typeof Button>["variant"]>().toEqualTypeOf<Variant>();
  expectTypeOf<ComponentProps<typeof Button>["size"]>().toEqualTypeOf<Size>();
});

it("dialog buttons state their axes without null", () => {
  expectTypeOf<ComponentProps<typeof DialogClose>["variant"]>().toEqualTypeOf<Variant>();
  expectTypeOf<ComponentProps<typeof DialogClose>["size"]>().toEqualTypeOf<Size>();
  expectTypeOf<ComponentProps<typeof AlertDialogAction>["variant"]>().toEqualTypeOf<Variant>();
  expectTypeOf<ComponentProps<typeof AlertDialogAction>["size"]>().toEqualTypeOf<Size>();
});

it("Toggle and ToggleGroup state their axes without null", () => {
  for (const C of [Toggle, ToggleGroup, ToggleGroupItem] as const) {
    expectTypeOf<ComponentProps<typeof C>["variant"]>().toEqualTypeOf<
      "default" | "outline" | undefined
    >();
    expectTypeOf<ComponentProps<typeof C>["size"]>().toEqualTypeOf<
      "sm" | "md" | "lg" | undefined
    >();
  }
});

it("Item, Field, ButtonGroup and InputGroup state their axes without null", () => {
  expectTypeOf<ComponentProps<typeof Item>["variant"]>().toEqualTypeOf<
    "default" | "outline" | "muted" | undefined
  >();
  expectTypeOf<ComponentProps<typeof Item>["size"]>().toEqualTypeOf<"md" | "sm" | undefined>();
  expectTypeOf<ComponentProps<typeof Field>["orientation"]>().toEqualTypeOf<
    "vertical" | "horizontal" | "responsive" | undefined
  >();
  expectTypeOf<ComponentProps<typeof ButtonGroup>["orientation"]>().toEqualTypeOf<
    "horizontal" | "vertical" | undefined
  >();
  expectTypeOf<ComponentProps<typeof InputGroupAddon>["align"]>().toEqualTypeOf<
    "inline-start" | "inline-end" | "block-start" | "block-end" | undefined
  >();
  expectTypeOf<ComponentProps<typeof InputGroupButton>["size"]>().toEqualTypeOf<
    "sm" | "md" | "icon-sm" | "icon" | undefined
  >();
});

it("Alert size is sm or md", () => {
  expectTypeOf<ComponentProps<typeof Alert>["size"]>().toEqualTypeOf<"md" | "sm" | undefined>();
});

it("Select, Checkbox and PickerSearch put md in the middle", () => {
  expectTypeOf<ComponentProps<typeof SelectTrigger>["size"]>().toEqualTypeOf<
    "sm" | "md" | undefined
  >();
  expectTypeOf<ComponentProps<typeof Checkbox>["size"]>().toEqualTypeOf<"sm" | "md" | undefined>();
  expectTypeOf<ComponentProps<typeof PickerSearch>["size"]>().toEqualTypeOf<
    "md" | "touch" | undefined
  >();
});
