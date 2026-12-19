import { cleanup, render } from "@solidjs/testing-library";
import type { JSX } from "@solidjs/web";
import { afterEach, describe, expect, it } from "vitest";
import { CARD_SURFACE } from "../../src/lib/card-classes.js";
import { Alert, AlertTitle } from "../../src/solid/alert.js";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetPortal,
  BottomSheetTitle,
} from "../../src/solid/bottom-sheet/index.js";
import { Button } from "../../src/solid/button.js";
import { Card } from "../../src/solid/card.js";
import { Dialog, DialogContent, DialogHead } from "../../src/solid/dialog.js";
import { Tabs, TabsList, TabsTrigger } from "../../src/solid/tabs.js";
import { Toggle } from "../../src/solid/toggle.js";
import { ToggleGroup, ToggleGroupItem } from "../../src/solid/toggle-group.js";

afterEach(() => {
  cleanup();
  document.documentElement.classList.remove("dark", "reduce-blur");
});

const controls = (): JSX.Element => (
  <>
    <Button>Press</Button>
    <Toggle aria-label="Bold">B</Toggle>
    <Tabs value="a">
      <TabsList>
        <TabsTrigger value="a">A</TabsTrigger>
        <TabsTrigger value="b">B</TabsTrigger>
      </TabsList>
    </Tabs>
    <ToggleGroup value="left">
      <ToggleGroupItem value="left">Left</ToggleGroupItem>
      <ToggleGroupItem value="right">Right</ToggleGroupItem>
    </ToggleGroup>
    <Alert tone="info">
      <AlertTitle>Heads up</AlertTitle>
    </Alert>
  </>
);

const CONTROL_SLOTS = ["button", "toggle", "tabs-list", "toggle-group", "alert"];

const one = (root: ParentNode, selector: string): HTMLElement => {
  const el = root.querySelector<HTMLElement>(selector);
  if (!el) throw new Error(`nothing matches ${selector}`);
  return el;
};

const blurOf = (el: Element) => getComputedStyle(el).backdropFilter;

const slotsIn = (root: ParentNode) =>
  Object.fromEntries(CONTROL_SLOTS.map((s) => [s, blurOf(one(root, `[data-slot="${s}"]`))]));

const noneFor = () => Object.fromEntries(CONTROL_SLOTS.map((s) => [s, "none"]));

function cardValue(): { color: string; background: string } {
  const probe = document.createElement("div");
  probe.style.setProperty("--probe", "var(--card)");
  probe.style.backgroundColor = "var(--card)";
  document.body.append(probe);
  const read = {
    color: getComputedStyle(probe).getPropertyValue("--probe").trim(),
    background: getComputedStyle(probe).backgroundColor,
  };
  probe.remove();
  return read;
}

const glassBase = (el: Element) => getComputedStyle(el).getPropertyValue("--glass-base").trim();

describe.each(["light", "dark"])("the blur rules in %s", (mode) => {
  const themed = () => {
    if (mode === "dark") document.documentElement.classList.add("dark");
  };

  it("never blur a control, bare or inside a card", () => {
    themed();
    const { container } = render(() => (
      <>
        <div data-testid="bare">{controls()}</div>
        <Card data-testid="card">{controls()}</Card>
      </>
    ));
    expect(slotsIn(one(container, '[data-testid="bare"]'))).toEqual(noneFor());
    expect(slotsIn(one(container, '[data-slot="card"]'))).toEqual(noneFor());
  });

  it("blur a bare card and a dialog panel, and nothing inside them", () => {
    themed();
    const { container } = render(() => (
      <>
        <Card data-testid="bare-card">Bare</Card>
        <Dialog open>
          <DialogContent>
            <DialogHead icon="mdi:cog" title="Title" />
            <Card data-testid="inner-card">Inner</Card>
            <Button>Inner press</Button>
          </DialogContent>
        </Dialog>
      </>
    ));
    const panel = one(document, '[data-slot="dialog-content"]');
    expect(blurOf(one(container, '[data-testid="bare-card"]'))).toContain("blur(");
    expect(blurOf(panel)).toContain("blur(");
    expect(blurOf(one(panel, '[data-testid="inner-card"]'))).toBe("none");
    expect(blurOf(one(panel, '[data-slot="button"]'))).toBe("none");
  });

  it("keep a material preview's blur inside a dialog", () => {
    themed();
    render(() => (
      <Dialog open>
        <DialogContent>
          <DialogHead icon="mdi:cog" title="Title" />
          <div data-testid="preview" data-material-preview class={CARD_SURFACE} />
        </DialogContent>
      </Dialog>
    ));
    expect(blurOf(one(document, '[data-testid="preview"]'))).toContain("blur(");
  });

  it("never blur a button inside a bottom sheet or an old widget shell", () => {
    themed();
    const { container } = render(() => (
      <>
        <div class="glasshome-widget" data-testid="old-shell">
          <Button>In widget</Button>
        </div>
        <BottomSheet open>
          <BottomSheetPortal>
            <BottomSheetContent>
              <BottomSheetTitle>Sheet</BottomSheetTitle>
              <Button>In sheet</Button>
            </BottomSheetContent>
          </BottomSheetPortal>
        </BottomSheet>
      </>
    ));
    expect(blurOf(one(container, '[data-testid="old-shell"] [data-slot="button"]'))).toBe("none");
    const sheet = one(document, '[data-slot="bottom-sheet-content"]');
    expect(blurOf(one(sheet, '[data-slot="button"]'))).toBe("none");
  });

  it("give a bare control the card floor and keep a control's see-through fill inside a card", () => {
    themed();
    const { container } = render(() => (
      <>
        <div data-testid="bare">{controls()}</div>
        <Card>{controls()}</Card>
      </>
    ));
    const card = cardValue();
    const bare = one(container, '[data-testid="bare"]');
    const inCard = one(container, '[data-slot="card"]');
    expect(glassBase(one(bare, '[data-slot="button"]'))).toBe(card.color);
    expect(getComputedStyle(one(bare, '[data-slot="tabs-list"]')).backgroundColor).toBe(
      card.background,
    );
    expect(glassBase(one(inCard, '[data-slot="button"]'))).not.toBe(card.color);
    expect(getComputedStyle(one(inCard, '[data-slot="tabs-list"]')).backgroundColor).not.toBe(
      card.background,
    );
  });

  it("blur nothing under reduce-blur", () => {
    themed();
    document.documentElement.classList.add("reduce-blur");
    const { container } = render(() => (
      <>
        <Card data-testid="bare-card">{controls()}</Card>
        <Dialog open>
          <DialogContent>
            <DialogHead icon="mdi:cog" title="Title" />
          </DialogContent>
        </Dialog>
      </>
    ));
    const card = one(container, '[data-testid="bare-card"]');
    expect(blurOf(card)).toBe("none");
    expect(blurOf(one(document, '[data-slot="dialog-content"]'))).toBe("none");
    expect(slotsIn(card)).toEqual(noneFor());
  });
});
