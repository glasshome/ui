import { cleanup, render, screen } from "@solidjs/testing-library";
import { userEvent } from "vitest/browser";
import type { ComponentProps } from "@solidjs/web";
import { afterEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import french from "../../src/locales/compiled/fr.js";
import { LocaleProvider } from "../../src/solid/locale.js";
import { MOBILE_BREAKPOINT } from "../../src/lib/use-is-mobile.js";
import { Toaster, toast, type ToasterProps, type ToastOptions } from "../../src/solid/sonner.js";
import { useFakeTime } from "../../src/testing/index.js";
import { setViewportWidth } from "../viewport.js";

afterEach(() => {
  toast.dismiss();
  cleanup();
});

async function outletAt(width: number) {
  await setViewportWidth(width);
  render(() => <Toaster />);
  toast("Hello");
  await expect.poll(() => screen.queryByText("Hello")).not.toBeNull();
  const outlet = document.querySelector<HTMLElement>("[data-sonner-toaster]");
  if (!outlet) throw new Error("toast outlet did not render");
  return `${outlet.dataset.yPosition}-${outlet.dataset.xPosition}`;
}

describe("Toaster position", () => {
  it("flips to the top on the one shared mobile breakpoint, not a second one", async () => {
    expect(await outletAt(MOBILE_BREAKPOINT + 60)).toBe("bottom-right");
    toast.dismiss();
    cleanup();
    expect(await outletAt(MOBILE_BREAKPOINT - 1)).toBe("top-center");
  });
});

describe("toast surface", () => {
  it("writes in the page's own font", async () => {
    render(() => <Toaster />);
    toast("Saved");
    await expect.poll(() => screen.queryByText("Saved")).not.toBeNull();
    const font = (el: Element) => getComputedStyle(el).fontFamily;
    expect(font(screen.getByText("Saved"))).toBe(font(document.body));
  });

  it("names its own types", () => {
    expectTypeOf<Parameters<typeof toast.success>[1]>().toEqualTypeOf<ToastOptions | undefined>();
    expectTypeOf<ComponentProps<typeof Toaster>>().toEqualTypeOf<ToasterProps>();
  });

  it("shows an error description once, in an alert", async () => {
    render(() => <Toaster />);
    toast.error("Saved nothing", { description: "Offline" });
    await expect.poll(() => screen.queryAllByText("Offline")).toHaveLength(1);
    expect(screen.getByRole("alert")).toBeTruthy();
  });

  it("runs the action and dismisses the toast", async () => {
    render(() => <Toaster />);
    let ran = 0;
    toast.info("Moved", { action: { label: "Undo", onClick: () => ran++ } });
    await expect.poll(() => screen.queryByRole("button", { name: "Undo" })).not.toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(ran).toBe(1);
    await expect.poll(() => screen.queryByText("Moved")).toBeNull();
  });

  it("offers a labelled close button when the outlet asks for one", async () => {
    render(() => <Toaster closeButton />);
    toast.success("Saved");
    await expect
      .poll(() => screen.queryByRole("button", { name: "Close notification" }))
      .not.toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Close notification" }));
    await expect.poll(() => screen.queryByText("Saved")).toBeNull();
  });

  it("words the close button in the outlet's language", async () => {
    render(() => (
      <LocaleProvider language="fr" formatting="fr" messages={french}>
        <Toaster closeButton />
      </LocaleProvider>
    ));
    toast("Bonjour");
    await expect
      .poll(() => screen.queryByRole("button", { name: "Fermer la notification" }))
      .not.toBeNull();
  });

  describe("how long a toast stays", () => {
    const leaving = () =>
      document.querySelector("[data-sonner-toast]")?.getAttribute("data-removed") === "true";

    it.each([
      ["a plain toast", () => toast("Plain"), 5000],
      ["an error", () => toast.error("Failed"), 9000],
      [
        "a toast with an action",
        () => toast.info("Moved", { action: { label: "Undo", onClick: () => {} } }),
        9000,
      ],
      ["a toast with its own duration", () => toast.error("Quick", { duration: 1500 }), 1500],
    ])("%s leaves on its duration", async (_name, fire, ms) => {
      useFakeTime({ toFake: ["setTimeout", "clearTimeout", "Date"] });
      render(() => <Toaster />);
      fire();
      await vi.advanceTimersByTimeAsync(ms - 1);
      expect(document.querySelector("[data-sonner-toast]")).not.toBeNull();
      expect(leaving()).toBe(false);
      await vi.advanceTimersByTimeAsync(1);
      expect(leaving()).toBe(true);
    });
  });

  it("dismisses by id", async () => {
    render(() => <Toaster />);
    const id = toast("Gone soon");
    await expect.poll(() => screen.queryByText("Gone soon")).not.toBeNull();
    toast.dismiss(id);
    await expect.poll(() => screen.queryByText("Gone soon")).toBeNull();
  });
});
