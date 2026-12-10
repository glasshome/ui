import { cleanup, render } from "@solidjs/testing-library";
import { createEffect, createSignal } from "solid-js";
import { type JSX } from "@solidjs/web";
import { afterEach, describe, expect, it } from "vitest";
import { AlertDialog, AlertDialogContent, AlertDialogHead } from "../../src/solid/alert-dialog.js";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetPortal,
  BottomSheetTitle,
} from "../../src/solid/bottom-sheet/bottom-sheet.js";
import { Button } from "../../src/solid/button.js";
import { Dialog, DialogContent, DialogHead } from "../../src/solid/dialog.js";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../src/solid/dropdown-menu.js";
import { Popover, PopoverContent, PopoverTrigger } from "../../src/solid/popover.js";
import { PortalMountContext } from "../../src/solid/portal-mount.js";
import { SelectRoot, SelectContent, SelectItem, SelectTrigger } from "../../src/solid/select.js";
import { openClosedRoot, settle } from "../harness/mount";

afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
});

function closedRoot() {
  const root = openClosedRoot();
  const mount = document.createElement("div");
  root.appendChild(mount);
  return mount;
}

/** The focused element climbs through shadow hosts to the document. */
function focusChain(): Element[] {
  const chain: Element[] = [];
  let node: Node | null = document.activeElement;
  while (node) {
    if (node instanceof Element) chain.push(node);
    const root: Node = node.getRootNode();
    node = node.parentNode ?? (root instanceof ShadowRoot ? root.host : null);
  }
  return chain;
}

const describeEl = (el: Element) =>
  `${el.tagName.toLowerCase()}[${el.getAttribute("data-slot") ?? el.getAttribute("role") ?? el.className.toString().slice(0, 30)}]`;

const dump = () =>
  focusChain()
    .map(
      (el) =>
        `${describeEl(el)}${el.getAttribute("aria-hidden") ? " HIDDEN" : ""}${el.hasAttribute("data-top-layer") ? " TL" : ""}`,
    )
    .join(" < ");

const hiddenFocusChain = () =>
  focusChain().filter((el) => el.getAttribute("aria-hidden") === "true");

function watch() {
  const body: string[] = [];
  const onFocusPath: string[] = [];
  const observer = new MutationObserver((changes) => {
    for (const change of changes) {
      const el = change.target;
      if (!(el instanceof Element) || el.getAttribute("aria-hidden") !== "true") continue;
      if (el === document.body) body.push("body");
      if (focusChain().includes(el)) onFocusPath.push(el.tagName.toLowerCase());
    }
  });
  observer.observe(document, {
    attributes: true,
    attributeFilter: ["aria-hidden"],
    subtree: true,
  });
  const errors: string[] = [];
  const onError = (e: ErrorEvent) => errors.push(e.message);
  window.addEventListener("error", onError);
  return {
    body,
    onFocusPath,
    errors,
    stop() {
      observer.disconnect();
      window.removeEventListener("error", onError);
    },
  };
}

const fruit = ["Apple", "Banana"];

const alone: Record<string, () => JSX.Element> = {
  dialog: () => (
    <Dialog open>
      <DialogContent>
        <DialogHead icon="mdi:cog" title="Edit" />
        <Button>Save</Button>
      </DialogContent>
    </Dialog>
  ),
  alertDialog: () => (
    <AlertDialog open>
      <AlertDialogContent>
        <AlertDialogHead icon="mdi:cog" title="Sure?" line="This cannot be undone." />
        <Button>Yes</Button>
      </AlertDialogContent>
    </AlertDialog>
  ),
  popover: () => (
    <Popover open>
      <PopoverTrigger as={Button}>Open</PopoverTrigger>
      <PopoverContent>
        <Button>Inside</Button>
      </PopoverContent>
    </Popover>
  ),
  dropdownMenu: () => (
    <DropdownMenu open>
      <DropdownMenuTrigger as={Button}>Open</DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem>One</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  select: () => (
    <SelectRoot
      options={fruit}
      open
      itemComponent={(p) => <SelectItem item={p.item}>{String(p.item.rawValue)}</SelectItem>}
    >
      <SelectTrigger>Pick</SelectTrigger>
      <SelectContent />
    </SelectRoot>
  ),
};

const stacked: Record<string, (inner: () => boolean) => JSX.Element> = {
  "dialog over a select": (inner) => (
    <Dialog open>
      <DialogContent>
        <DialogHead icon="mdi:cog" title="Edit" />
        <SelectRoot
          options={fruit}
          open={inner()}
          itemComponent={(p) => <SelectItem item={p.item}>{String(p.item.rawValue)}</SelectItem>}
        >
          <SelectTrigger>Pick</SelectTrigger>
          <SelectContent />
        </SelectRoot>
      </DialogContent>
    </Dialog>
  ),
  "dialog over a popover": (inner) => (
    <Dialog open>
      <DialogContent>
        <DialogHead icon="mdi:cog" title="Edit" />
        <Popover open={inner()}>
          <PopoverTrigger as={Button}>Open</PopoverTrigger>
          <PopoverContent>
            <Button>Inside</Button>
          </PopoverContent>
        </Popover>
      </DialogContent>
    </Dialog>
  ),
  "dialog over a menu": (inner) => (
    <Dialog open>
      <DialogContent>
        <DialogHead icon="mdi:cog" title="Edit" />
        <DropdownMenu open={inner()}>
          <DropdownMenuTrigger as={Button}>Open</DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>One</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </DialogContent>
    </Dialog>
  ),
  "dialog handing off to a dialog": (inner) => {
    const [which, setWhich] = createSignal<"a" | "b" | null>("a");
    createEffect(inner, (value) => {
      if (value) setWhich("b");
    });
    return (
      <>
        <Dialog open={which() === "a"}>
          <DialogContent>
            <DialogHead icon="mdi:cog" title="A" />
            <Button>A button</Button>
          </DialogContent>
        </Dialog>
        <Dialog open={which() === "b"}>
          <DialogContent>
            <DialogHead icon="mdi:cog" title="B" />
            <Button>B button</Button>
          </DialogContent>
        </Dialog>
      </>
    );
  },
};

const seat = (ui: () => JSX.Element, shadow: boolean) => {
  const page = document.createElement("div");
  document.body.appendChild(page);
  const outside = document.createElement("button");
  outside.textContent = "page";
  page.appendChild(outside);
  if (!shadow) return render(ui, { container: page });
  const mount = closedRoot();
  return render(() => <PortalMountContext value={mount}>{ui()}</PortalMountContext>, {
    container: mount,
  });
};

for (const [where, shadow] of [
  ["in the page", false],
  ["in a closed shadow root", true],
] as const) {
  describe(`hiding the rest of the page ${where}`, () => {
    const scenes = [
      ...Object.entries(alone).map(([name, ui]) => [name, () => ui()] as const),
      ...Object.entries(stacked),
    ];
    for (const [name, ui] of scenes) {
      it(`${name} never hides the body or the focused path`, async () => {
        const seen = watch();
        const [inner, setInner] = createSignal(false);
        seat(() => ui(inner), shadow);
        await settle();
        setInner(true);
        await settle();
        expect(document.body.getAttribute("aria-hidden")).not.toBe("true");
        expect(hiddenFocusChain().map(describeEl), dump()).toEqual([]);
        cleanup();
        await settle();
        seen.stop();
        expect(seen.body).toEqual([]);
        expect(seen.onFocusPath).toEqual([]);
        expect(seen.errors).toEqual([]);
        expect(document.body.getAttribute("aria-hidden")).not.toBe("true");
      });
    }
  });
}

describe("a modal in the page while a seat holds focus in a closed shadow root", () => {
  it("leaves the seat's focus path visible", async () => {
    const mount = closedRoot();
    const seatButton = document.createElement("button");
    seatButton.textContent = "seat";
    mount.appendChild(seatButton);
    seatButton.focus();
    const seen = watch();
    const [open, setOpen] = createSignal(false);
    render(() => (
      <Dialog open={open()} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHead icon="mdi:cog" title="Edit" />
          <Button>Save</Button>
        </DialogContent>
      </Dialog>
    ));
    setOpen(true);
    await settle();
    setOpen(false);
    seatButton.focus();
    await settle();
    seen.stop();
    expect(document.body.getAttribute("aria-hidden")).not.toBe("true");
    expect(hiddenFocusChain().map((el) => el.tagName)).toEqual([]);
    expect(seen.body).toEqual([]);
  });
});

describe("opening a layer from a focused trigger", () => {
  const triggered: Record<string, (open: () => boolean) => JSX.Element> = {
    dialog: (open) => (
      <Dialog open={open()}>
        <DialogContent>
          <DialogHead icon="mdi:cog" title="Edit" />
          <Button>Save</Button>
        </DialogContent>
      </Dialog>
    ),
    popover: (open) => (
      <Popover open={open()}>
        <PopoverTrigger as={Button}>Open</PopoverTrigger>
        <PopoverContent>
          <Button>Inside</Button>
        </PopoverContent>
      </Popover>
    ),
    bottomSheet: (open) => (
      <BottomSheet open={open()}>
        <BottomSheetPortal>
          <BottomSheetContent>
            <BottomSheetTitle>Edit</BottomSheetTitle>
            <Button>Save</Button>
          </BottomSheetContent>
        </BottomSheetPortal>
      </BottomSheet>
    ),
  };
  for (const [name, ui] of Object.entries(triggered)) {
    it(`${name} hides the trigger's branch only after focus has left it`, async () => {
      const page = document.createElement("div");
      document.body.appendChild(page);
      const trigger = document.createElement("button");
      trigger.textContent = "trigger";
      page.appendChild(trigger);
      trigger.focus();
      const hiddenWhileFocused: string[] = [];
      const onFocusOut = () => {
        for (const el of focusChain()) {
          if (el.getAttribute("aria-hidden") === "true") hiddenWhileFocused.push(describeEl(el));
        }
      };
      document.addEventListener("focusout", onFocusOut, true);
      const [open, setOpen] = createSignal(false);
      render(() => ui(open), { container: page });
      setOpen(true);
      await settle();
      document.removeEventListener("focusout", onFocusOut, true);
      expect(hiddenWhileFocused).toEqual([]);
      expect(hiddenFocusChain().map(describeEl)).toEqual([]);
      expect(document.activeElement).not.toBe(trigger);
      expect(document.activeElement?.closest("[data-top-layer], [role=dialog]")).not.toBeNull();
      cleanup();
    });
  }
});

describe("opening a layer from a focused control inside another layer", () => {
  const nested: Record<string, (open: () => boolean) => JSX.Element> = {
    "dialog over a dialog": (open) => (
      <Dialog open={open()}>
        <DialogContent>
          <DialogHead icon="mdi:cog" title="Inner" />
          <Button>Inner button</Button>
        </DialogContent>
      </Dialog>
    ),
    "dialog over a bottom sheet": (open) => (
      <BottomSheet open={open()}>
        <BottomSheetPortal>
          <BottomSheetContent>
            <BottomSheetTitle>Inner</BottomSheetTitle>
            <Button>Inner button</Button>
          </BottomSheetContent>
        </BottomSheetPortal>
      </BottomSheet>
    ),
  };
  for (const [name, inner] of Object.entries(nested)) {
    it(`${name} hides the opener's branch only after focus has left it`, async () => {
      const [open, setOpen] = createSignal(false);
      let opener: HTMLButtonElement | undefined;
      render(() => (
        <Dialog open>
          <DialogContent>
            <DialogHead icon="mdi:cog" title="Outer" />
            <button
              type="button"
              ref={(el) => {
                opener = el;
              }}
            >
              Opener
            </button>
            {inner(open)}
          </DialogContent>
        </Dialog>
      ));
      await settle();
      opener?.focus();
      const hiddenWhileFocused: string[] = [];
      const onFocusOut = () => {
        for (const el of focusChain()) {
          if (el.getAttribute("aria-hidden") === "true") hiddenWhileFocused.push(describeEl(el));
        }
      };
      document.addEventListener("focusout", onFocusOut, true);
      setOpen(true);
      await settle();
      document.removeEventListener("focusout", onFocusOut, true);
      expect(hiddenWhileFocused).toEqual([]);
      expect(hiddenFocusChain().map(describeEl)).toEqual([]);
      expect(document.activeElement).not.toBe(opener);
    });
  }
});
