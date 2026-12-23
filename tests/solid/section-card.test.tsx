import { cleanup, render } from "@solidjs/testing-library";
import { Show } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";

import {
  CARD_BLUR,
  CARD_INTERACTIVE,
  CARD_SURFACE_BASE,
  SECTION_ROW_SURFACE,
  SECTION_SURFACE,
} from "../../src/lib/card-classes.js";
import { SECTION_INNER_RADIUS, SECTION_OUTER_RADIUS } from "../../src/lib/section-tokens.js";
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle } from "../../src/solid/empty.js";
import { PageHeader } from "../../src/solid/page-header.js";
import {
  FactRow,
  ListRow,
  SectionCard,
  SectionGroup,
  SectionIcon,
  SectionRow,
  SectionRowSkeletons,
  SectionTitle,
} from "../../src/solid/section-card.js";

afterEach(cleanup);

describe("SectionCard surface", () => {
  it("a section card wears the card surface with no injection", () => {
    const view = render(() => <SectionCard title="Rooms">x</SectionCard>);
    expect(view.getByText("Rooms").closest('[data-slot="section-card"]')?.className).toContain(
      CARD_BLUR,
    );
  });

  it("a page header wears the card surface with no injection", () => {
    const { container } = render(() => <PageHeader title="Home" />);
    expect(slot(container, "page-header").className).toContain(CARD_BLUR);
  });
});

describe("SectionCard steady", () => {
  it("a steady card and a row that stands alone wear one surface", () => {
    const { container } = render(() => (
      <>
        <SectionCard steady title="Rooms">
          x
        </SectionCard>
        <ListRow alone title="Language" />
      </>
    ));
    for (const name of ["section-card", "section-row"])
      for (const part of `${SECTION_SURFACE} ${SECTION_OUTER_RADIUS}`.split(" "))
        expect(slot(container, name).classList.contains(part), `${name} ${part}`).toBe(true);
  });
});

describe("one surface per row", () => {
  it("a row that stands alone carries the section recipe and none of the item's", () => {
    const { container } = render(() => <ListRow alone title="Language" />);
    const row = slot(container, "section-row");
    const own = new Set(`${SECTION_SURFACE} ${SECTION_OUTER_RADIUS}`.split(" "));
    const item = `${SECTION_ROW_SURFACE} ${SECTION_INNER_RADIUS}`.split(" ");
    expect(item.filter((part) => !own.has(part) && row.classList.contains(part))).toEqual([]);
    expect(row.classList.contains("glass-item")).toBe(false);
  });

  it("a row inside a section is an item", () => {
    const { container } = render(() => <ListRow title="Language" />);
    const row = slot(container, "section-row");
    for (const part of `${SECTION_ROW_SURFACE} ${SECTION_INNER_RADIUS}`.split(" "))
      expect(row.classList.contains(part), part).toBe(true);
  });
});

const full = () =>
  render(() => (
    <SectionCard
      icon="lucide:layout-grid"
      title="Section title"
      subtitle="Muted meta line"
      count={3}
      action={<span data-testid="action-child">act</span>}
      toolbar={<span data-testid="toolbar-child">bar</span>}
    >
      <span data-testid="body-child">rows</span>
    </SectionCard>
  ));

const slot = (root: HTMLElement, name: string) => {
  const el = root.querySelector<HTMLElement>(`[data-slot="${name}"]`);
  if (!el) throw new Error(`no [data-slot="${name}"]`);
  return el;
};

describe("SectionCard spacing owner", () => {
  it("stacks its parts with a gap on the section itself", () => {
    const { container } = full();
    const section = slot(container, "section-card");
    expect(section.className).toContain("flex-col");
    expect(section.className).toMatch(/\bgap-3\b/);
    expect(section.className).toMatch(/\bp-3\b/);
  });

  it("gives no part a margin or a padding aimed at its sibling", () => {
    const { container } = full();
    for (const name of ["section-card-header", "section-card-toolbar", "section-card-body"]) {
      const cls = slot(container, name).className;
      expect(cls, name).not.toMatch(/(^|\s)-?m[trblxy]?-/);
      expect(cls, name).not.toMatch(/(^|\s)pb-/);
      expect(cls, name).not.toContain("pt-0");
      expect(cls, name).not.toMatch(/(^|\s)space-y-/);
    }
  });

  it("renders no body slot when the card has only a header", () => {
    const withBody = render(() => <SectionCard title="t">rows</SectionCard>);
    expect(slot(withBody.container, "section-card-body").textContent).toBe("rows");
    cleanup();

    const headerOnly = render(() => <SectionCard title="t" />);
    expect(headerOnly.container.querySelector('[data-slot="section-card-body"]')).toBeNull();
  });

  it("renders no header when its title and action slots render nothing", () => {
    const { container } = render(() => (
      <SectionCard title={<Show when={false}>t</Show>} action={<Show when={false}>a</Show>}>
        rows
      </SectionCard>
    ));
    expect(container.querySelector('[data-slot="section-card-header"]')).toBeNull();
  });

  it("keeps the toolbar rule only when a header sits above it", () => {
    const withHeader = render(() => (
      <SectionCard title="t" toolbar={<span>bar</span>}>
        body
      </SectionCard>
    ));
    expect(slot(withHeader.container, "section-card-toolbar").className).toContain("border-t");

    const bare = render(() => <SectionCard toolbar={<span>bar</span>}>body</SectionCard>);
    expect(slot(bare.container, "section-card-toolbar").className).not.toContain("border-t");
  });

  it("names every part it renders with a data-slot", () => {
    const { container } = full();
    const section = slot(container, "section-card");
    const caller = Array.from(section.querySelectorAll("[data-testid], svg[data-slot=icon]"));
    const own = Array.from(section.querySelectorAll<HTMLElement>("*")).filter(
      (el) => !caller.some((c) => c === el || c.contains(el)),
    );
    expect(own.length).toBeGreaterThan(5);
    for (const el of own) {
      expect(el.getAttribute("data-slot"), el.outerHTML.slice(0, 80)).toBeTruthy();
    }
  });

  it("leaves the hover sheen to the interactive card recipe", () => {
    expect(CARD_INTERACTIVE).toContain("hover:[--glass-light:");
    const { container } = full();
    expect(slot(container, "section-card").className).not.toContain("hover:");
  });

  it("steps the title at exactly one breakpoint", () => {
    const { container } = render(() => <SectionTitle>t</SectionTitle>);
    const title = slot(container, "section-title");
    const steps = title.className.split(/\s+/).filter((t) => /^(sm|md|lg|xl):/.test(t));
    expect(steps).toEqual(["sm:text-xl"]);
  });
});

describe("section kit material", () => {
  it("SectionRow is glass, not a flat card fill", () => {
    const { container } = render(() => <SectionRow>row</SectionRow>);
    const row = slot(container, "section-row");
    expect(row.className).toContain("glass");
    expect(row.className).not.toMatch(/(^|\s)bg-/);
    expect(row.className).not.toMatch(/(^|\s)border(\s|$)/);
  });

  it("skeleton rows compose the row surface and stack with a gap", () => {
    const { container } = render(() => <SectionRowSkeletons count={2} />);
    const list = slot(container, "section-row-skeletons");
    expect(list.className).not.toMatch(/(^|\s)space-y-/);
    expect(list.className).toMatch(/\bgap-2\b/);
    const rows = container.querySelectorAll('[data-slot="section-row-skeleton"]');
    expect(rows.length).toBe(2);
    expect(rows[0]?.className).toContain("glass");
  });

  it("heights draw one skeleton per height, and win over count", () => {
    const { container } = render(() => <SectionRowSkeletons count={5} heights={[56, 72, 40]} />);
    const rows = [...container.querySelectorAll<HTMLElement>('[data-slot="section-row-skeleton"]')];
    expect(rows.map((row) => row.style.height)).toEqual(["56px", "72px", "40px"]);
  });

  it("a zero height draws no skeleton, so it leaves no sliver or gap", () => {
    const { container } = render(() => <SectionRowSkeletons heights={[0, 56, 0, 40]} />);
    const rows = [...container.querySelectorAll<HTMLElement>('[data-slot="section-row-skeleton"]')];
    expect(rows.map((row) => row.style.height)).toEqual(["56px", "40px"]);
  });

  it("without heights the skeletons keep the default row height", () => {
    const { container } = render(() => <SectionRowSkeletons count={2} />);
    const rows = [...container.querySelectorAll<HTMLElement>('[data-slot="section-row-skeleton"]')];
    expect(rows.map((row) => row.getAttribute("style"))).toEqual([null, null]);
    expect(rows[0]?.className).toMatch(/\bh-14 animate-pulse \[--glass-rim:0\.15\]/);
  });

  it("SectionIcon defaults to the neutral glass well", () => {
    const { container } = render(() => <SectionIcon icon="lucide:cloud" />);
    const icon = slot(container, "section-icon");
    expect(icon.className).not.toContain("glass-tint");
    expect(icon.getAttribute("style") ?? "").not.toContain("--glass-tone");
  });

  it("SectionCard and SectionGroup headers tint their icon in the theme colour", () => {
    const card = render(() => <SectionCard icon="lucide:users" title="People" />);
    expect(slot(card.container, "section-icon").getAttribute("style")).toContain("var(--primary)");
    const group = render(() => (
      <SectionGroup icon="lucide:users" label="People">
        {null}
      </SectionGroup>
    ));
    expect(slot(group.container, "section-icon").getAttribute("style")).toContain("var(--primary)");
  });

  it("SectionIcon takes a CSS color tone", () => {
    const css = render(() => <SectionIcon icon="a" tone="var(--warning)" />);
    expect(slot(css.container, "section-icon").getAttribute("style")).toContain("var(--warning)");
    expect(slot(css.container, "section-icon").className).toContain("glass-tint");
  });
});

describe("Empty", () => {
  it("draws no frame of its own, so the surface under it owns the chrome", () => {
    const { container } = render(() => (
      <Empty>
        <EmptyHeader>
          <EmptyMedia media="icon">
            <span />
          </EmptyMedia>
          <EmptyTitle>No devices yet</EmptyTitle>
        </EmptyHeader>
      </Empty>
    ));
    const root = slot(container, "empty");
    expect(root.className).not.toMatch(/(^|\s)border(\s|$)/);
    expect(root.className).not.toContain("border-dashed");
  });

  it("lets the header own the gap under the media pill", () => {
    const { container } = render(() => (
      <EmptyMedia media="icon">
        <span />
      </EmptyMedia>
    ));
    const media = slot(container, "empty-media");
    expect(media.className).not.toMatch(/(^|\s)mb-/);
    expect(media.className).toContain("glass");
  });

  it("names the media kind on both attributes, like ItemMedia", () => {
    const iconed = render(() => <EmptyMedia media="icon" />);
    const media = slot(iconed.container, "empty-media");
    expect(media.dataset.media).toBe("icon");
    expect(media.dataset.variant).toBe("icon");
    cleanup();

    const plain = render(() => <EmptyMedia />);
    expect(slot(plain.container, "empty-media").dataset.variant).toBe("default");
  });
});

describe("PageHeader stops carrying app chrome", () => {
  it("PageHeader wears the card surface and leaves its outer spacing to the caller", () => {
    const { container } = render(() => <PageHeader title="Widgets" count={12} />);
    const root = slot(container, "page-header");
    expect(root.className).toContain(CARD_SURFACE_BASE);
    expect(root.className).not.toMatch(/(^|\s)-?m[trblxy]?-/);
    expect(root.className).not.toContain("white");
  });
});

describe("FactRow", () => {
  it("puts the label and the value in one row, value to the right", () => {
    const { container } = render(() => <FactRow label="Owner">Maya Chen</FactRow>);
    const row = container.querySelector("[data-slot='fact-row']");
    expect(row?.textContent).toBe("OwnerMaya Chen");
    expect(row?.lastElementChild?.className).toContain("text-right");
  });
});
