import { expect, it } from "vitest";
import { cdp, commands } from "vitest/browser";
import { publishScrollbarGutter } from "../../src/index";
import { settle } from "../harness/mount";

const root = document.documentElement;
const gutter = () => root.style.getPropertyValue("--scrollbar-gutter");

const overlayScrollbars = () =>
  cdp().send("Emulation.setDeviceMetricsOverride", {
    width: innerWidth,
    height: innerHeight,
    deviceScaleFactor: 0,
    mobile: true,
  });
const classicScrollbars = () =>
  cdp()
    .send("Emulation.clearDeviceMetricsOverride")
    .then(() => commands.fitWindow());

it.each([
  ["an overlay scrollbar", overlayScrollbars, "0px"],
  ["a classic scrollbar", classicScrollbars, "10px"],
])("publishScrollbarGutter gives the page what %s reserves", async (_, platform, expected) => {
  await platform();
  await settle();
  try {
    publishScrollbarGutter();
    await settle();
    expect(gutter()).toBe(expected);
  } finally {
    // The probe measures once more as it leaves the page.
    document.querySelector("body > .gh-scroll")?.remove();
    await classicScrollbars();
    await settle();
    // Chromium leaves an empty attribute when it removes one it has not written out yet.
    root.setAttribute("style", "");
    root.removeAttribute("style");
  }
});
