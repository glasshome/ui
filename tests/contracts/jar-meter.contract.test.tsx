import "../real-time-animations";
import { cleanup, render } from "@solidjs/testing-library";
import { afterEach, describe, expect, it } from "vitest";
import { commands, userEvent } from "vitest/browser";
import { contrastRatio } from "../../src/tokens";
import { findTarget } from "../../dev/harness/steps";
import { input } from "../harness/input";
import { JarMeter } from "../../src/solid";
import { mountScenario, settle } from "../harness/mount";

afterEach(async () => {
  cleanup();
  document.documentElement.classList.remove("dark");
  await commands.emulateMedia({ reducedMotion: "no-preference" });
});

async function mount(id: string) {
  const { scope } = await mountScenario("JarMeter", id);
  const line = () => {
    const found = findTarget(scope(), { role: "slider", name: "Files" });
    if (!(found instanceof HTMLElement)) throw new Error("the limit line is not an HTMLElement");
    return found;
  };
  const part = (slot: string) => {
    const found = scope()
      .map((s) => s.querySelector(`[data-slot="${slot}"]`))
      .find(Boolean);
    if (!found) throw new Error(`no ${slot}`);
    return found as HTMLElement;
  };
  const readout = (name: "limit" | "commits") =>
    Number(part("jar-meter").parentElement?.getAttribute(`data-${name}`));
  return { line, part, readout };
}

const focusLine = async (line: () => HTMLElement) => {
  await userEvent.keyboard("{Tab}");
  await settle();
  expect(document.activeElement).toBe(line());
};

describe("JarMeter contract", () => {
  it("JM1 the fill is used over max of the jar", async () => {
    const { part } = await mount("under-limit");
    const jar = part("jar-meter-jar").getBoundingClientRect().height - 8;
    const liquid = part("jar-meter-liquid").getBoundingClientRect().height;
    expect(liquid).toBeCloseTo(jar * 0.35, 0);
    cleanup();
    const over = await mount("over-limit");
    const full = over.part("jar-meter-jar").getBoundingClientRect().height - 8;
    expect(over.part("jar-meter-liquid").getBoundingClientRect().height).toBeCloseTo(full * 0.8, 0);
  });

  it("JM2 the limit line is a slider named by label, ranged step to max, worded by format", async () => {
    const { line } = await mount("under-limit");
    expect(line().getAttribute("aria-orientation")).toBe("vertical");
    expect(line().getAttribute("aria-valuemin")).toBe("5");
    expect(line().getAttribute("aria-valuemax")).toBe("100");
    expect(line().getAttribute("aria-valuenow")).toBe("60");
    expect(line().getAttribute("aria-valuetext")).toBe("60 GB");
  });

  it("JM3 arrow keys move the limit by step and commit on release", async () => {
    const { line, readout } = await mount("keyboard-step");
    await focusLine(line);
    await userEvent.keyboard("{ArrowUp>}");
    await settle();
    expect(line().getAttribute("aria-valuenow")).toBe("65");
    expect(readout("commits")).toBe(0);
    await userEvent.keyboard("{/ArrowUp}");
    await settle();
    expect([readout("limit"), readout("commits")]).toEqual([65, 1]);
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    await settle();
    expect([readout("limit"), readout("commits")]).toEqual([55, 3]);
  });

  it("JM4 Escape during a key edit restores the limit and commits nothing", async () => {
    const { line, readout } = await mount("escape-revert");
    await focusLine(line);
    await userEvent.keyboard("{ArrowUp>}");
    await settle();
    expect(line().getAttribute("aria-valuenow")).toBe("65");
    await userEvent.keyboard("{Escape}");
    await userEvent.keyboard("{/ArrowUp}");
    await settle();
    expect(line().getAttribute("aria-valuenow")).toBe("60");
    expect([readout("limit"), readout("commits")]).toEqual([60, 0]);
  });

  it("JM5 a drag moves the line with the pointer and commits once at release", async () => {
    const { line, part, readout } = await mount("under-limit");
    const jar = part("jar-meter-jar").getBoundingClientRect();
    await input.drag(line(), { x: 0, y: -(jar.height - 8) * 0.2 }, 16);
    await settle();
    expect(readout("commits")).toBe(1);
    expect(readout("limit")).toBe(80);
    expect(line().getAttribute("aria-valuenow")).toBe("80");
  });

  it("JM6 Escape during a drag reverts and the release commits nothing", async () => {
    const { line, readout } = await mount("under-limit");
    const box = line().getBoundingClientRect();
    const x = box.x + box.width / 2;
    const y = box.y;
    await commands.mouse("move", x, y);
    await commands.mouse("down", x, y);
    await commands.mouse("move", x, y - 40);
    await settle();
    expect(Number(line().getAttribute("aria-valuenow"))).toBeGreaterThan(60);
    await userEvent.keyboard("{Escape}");
    await commands.mouse("move", x, y - 60);
    await commands.mouse("up", x, y - 60);
    await settle();
    expect(line().getAttribute("aria-valuenow")).toBe("60");
    expect([readout("limit"), readout("commits")]).toEqual([60, 0]);
  });

  it("JM7 the jar is over exactly when used passes the limit", async () => {
    const under = await mount("under-limit");
    expect(under.part("jar-meter").getAttribute("data-state")).toBe("under");
    cleanup();
    const over = await mount("over-limit");
    expect(over.part("jar-meter").getAttribute("data-state")).toBe("over");
    await focusLine(over.line);
    await userEvent.keyboard("{End}");
    await settle();
    expect(over.part("jar-meter").getAttribute("data-state")).toBe("under");
  });

  it("JM8 the limit stays within step and max", async () => {
    const { line } = await mount("keyboard-step");
    await focusLine(line);
    await userEvent.keyboard("{End}{ArrowUp}");
    await settle();
    expect(line().getAttribute("aria-valuenow")).toBe("100");
    await userEvent.keyboard("{Home}{ArrowDown}");
    await settle();
    expect(line().getAttribute("aria-valuenow")).toBe("5");
  });

  it("JM9 fill and line glide on the morph token, and stand still under reduced motion", async () => {
    const { part } = await mount("under-limit");
    const glide = () =>
      ["jar-meter-liquid", "jar-meter-limit"].map(
        (slot) => getComputedStyle(part(slot)).transitionDuration,
      );
    expect(glide().every((d) => d !== "0s")).toBe(true);
    await commands.emulateMedia({ reducedMotion: "reduce" });
    await settle();
    expect(glide()).toEqual(["0s", "0s"]);
  });

  it.each([
    ["under-limit", "--material-accent"],
    ["over-limit", "--destructive"],
  ])("JM10 the used value reads at 4.5:1 on the %s fill in both themes", async (id, fill) => {
    const { part } = await mount(id);
    for (const theme of ["light", "dark"]) {
      document.documentElement.classList.toggle("dark", theme === "dark");
      const probe = part("jar-meter-liquid").appendChild(document.createElement("i"));
      probe.style.background = `var(${fill})`;
      const ink = getComputedStyle(part("jar-meter-used")).color;
      const ground = getComputedStyle(probe).backgroundColor;
      probe.remove();
      expect(contrastRatio(ink, ground), `${theme}: ${ink} on ${ground}`).toBeGreaterThanOrEqual(
        4.5,
      );
    }
  });

  it("JM11 tabbing onto the limit shows the focus ring, a pointer press does not", async () => {
    const { line, part } = await mount("keyboard-step");
    const ringed = () => part("jar-meter-grip").hasAttribute("data-ring");
    expect(ringed()).toBe(false);
    await focusLine(line);
    expect(ringed()).toBe(true);
    await userEvent.keyboard("{Tab}");
    await settle();
    expect(ringed()).toBe(false);
    cleanup();
    const pointer = await mount("keyboard-step");
    await input.press(pointer.line());
    await settle();
    expect(document.activeElement).toBe(pointer.line());
    expect(pointer.part("jar-meter-grip").hasAttribute("data-ring")).toBe(false);
  });

  it("JM12 a shallow fill leaves the used value on the empty glass, legible in both themes", async () => {
    render(() => (
      <div class="p-6">
        <JarMeter
          label="Files"
          used={2}
          limit={60}
          max={100}
          step={5}
          format={(n) => `${n} GB`}
          onLimit={() => {}}
        />
      </div>
    ));
    await settle();
    const used = document.querySelector('[data-slot="jar-meter-used"]') as HTMLElement;
    const liquid = document.querySelector('[data-slot="jar-meter-liquid"]') as HTMLElement;
    expect(used.getBoundingClientRect().bottom).toBeLessThanOrEqual(
      liquid.getBoundingClientRect().top,
    );
    for (const theme of ["light", "dark"]) {
      document.documentElement.classList.toggle("dark", theme === "dark");
      const probe = used.parentElement?.appendChild(document.createElement("i")) as HTMLElement;
      const ink = getComputedStyle(used).color;
      for (const base of ["--background", "--card"]) {
        probe.style.background = `color-mix(in oklch, var(--foreground) 6%, var(${base}))`;
        const ground = getComputedStyle(probe).backgroundColor;
        expect(contrastRatio(ink, ground), `${theme}: ${ink} on ${ground}`).toBeGreaterThanOrEqual(
          4.5,
        );
      }
      probe.remove();
    }
  });

  it("JM13 a busy jar shows it and takes no edit", async () => {
    const { line, part, readout } = await mount("busy");
    expect(line().getAttribute("aria-busy")).toBe("true");
    expect(part("jar-meter-grip").querySelector('[role="status"]')).not.toBeNull();
    await focusLine(line);
    await userEvent.keyboard("{ArrowUp>}");
    await settle();
    expect(line().getAttribute("aria-valuenow")).toBe("60");
    await userEvent.keyboard("{/ArrowUp}");
    await settle();
    expect([readout("limit"), readout("commits")]).toEqual([60, 0]);
  });
});
