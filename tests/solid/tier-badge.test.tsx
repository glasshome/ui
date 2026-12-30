import { cleanup, render, screen } from "@solidjs/testing-library";
import { afterEach, expect, it } from "vitest";

import { TIER_PRESETS } from "../../src/lib/tier-badge.js";
import { TierBadge } from "../../src/solid/badge.js";

afterEach(cleanup);

const chip = (label: string) => screen.getByText(label);

it("tier=pro renders the pro tones", () => {
  render(() => <TierBadge tier="pro">Pro</TierBadge>);
  const { hi, lo, text } = TIER_PRESETS.pro;
  const style = chip("Pro").getAttribute("style") ?? "";
  expect(style).toContain(`linear-gradient(135deg, ${hi}, ${lo} 50%, ${hi})`);
  expect(style).toContain(`color: ${text}`);
});

it("tier=early-bird renders the early-bird tones", () => {
  render(() => <TierBadge tier="early-bird">Early</TierBadge>);
  const { hi, lo, text } = TIER_PRESETS["early-bird"];
  const style = chip("Early").getAttribute("style") ?? "";
  expect(style).toContain(`linear-gradient(135deg, ${hi}, ${lo} 50%, ${hi})`);
  expect(style).toContain(`color: ${text}`);
});

it("explicit hi overrides the preset for that channel alone", () => {
  render(() => (
    <TierBadge tier="pro" hi="rgb(255, 255, 255)">
      Pro
    </TierBadge>
  ));
  const style = chip("Pro").getAttribute("style") ?? "";
  expect(style).toContain(
    `linear-gradient(135deg, rgb(255, 255, 255), ${TIER_PRESETS.pro.lo} 50%, rgb(255, 255, 255))`,
  );
  expect(style).toContain(`color: ${TIER_PRESETS.pro.text}`);
});

it("explicit lo and text override the preset", () => {
  render(() => (
    <TierBadge tier="early-bird" lo="rgb(17, 17, 17)" text="rgb(34, 34, 34)">
      Early
    </TierBadge>
  ));
  const style = chip("Early").getAttribute("style") ?? "";
  expect(style).toContain(`${TIER_PRESETS["early-bird"].hi}, rgb(17, 17, 17) 50%`);
  expect(style).toContain("color: rgb(34, 34, 34)");
});

it("hi, lo and text alone still render without a tier", () => {
  render(() => (
    <TierBadge hi="rgb(170, 170, 170)" lo="rgb(187, 187, 187)" text="rgb(204, 204, 204)">
      Custom
    </TierBadge>
  ));
  expect(chip("Custom").getAttribute("style")).toContain(
    "rgb(170, 170, 170), rgb(187, 187, 187) 50%, rgb(170, 170, 170)",
  );
});
