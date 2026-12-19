import { cleanup, render } from "@solidjs/testing-library";
import { untrack } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import frCatalog from "../../src/locales/compiled/fr.js";
import fr from "../../src/locales/fr.json";
import { LocaleProvider, type UiCatalogLoader, useUiText } from "../../src/solid/locale.js";
import { NumberField } from "../../src/solid/number-field.js";
import { Spinner } from "../../src/solid/spinner.js";

afterEach(cleanup);

const spinnerLabel = (container: HTMLElement) =>
  container.querySelector('[role="status"]')?.getAttribute("aria-label");

const settle = async () => {
  for (let i = 0; i < 4; i++) await Promise.resolve();
};

function frenchSpinner(catalog: UiCatalogLoader): HTMLElement {
  return render(() => (
    <LocaleProvider language="fr" formatting="fr-FR" catalog={catalog}>
      <Spinner />
    </LocaleProvider>
  )).container;
}

describe("LocaleProvider", () => {
  it("speaks English with no provider", () => {
    const { container } = render(() => <Spinner />);
    expect(spinnerLabel(container)).toBe("Loading");
  });

  it("speaks the member's language once its catalog lands", async () => {
    expect(fr["ui.spinner.label"]).not.toBe("Loading");
    const { container } = render(() => (
      <LocaleProvider language="fr" formatting="fr-FR">
        <Spinner />
      </LocaleProvider>
    ));
    await expect.poll(() => spinnerLabel(container)).toBe(fr["ui.spinner.label"]);
  });

  it("shows the loaded catalog after one settle", async () => {
    const container = frenchSpinner(() => Promise.resolve(frCatalog));
    await settle();
    expect(spinnerLabel(container)).toBe(fr["ui.spinner.label"]);
  });

  it("speaks a catalog already in hand on the first frame, with no load", () => {
    const loads: string[] = [];
    const { container } = render(() => (
      <LocaleProvider
        language="fr"
        formatting="fr-FR"
        messages={frCatalog}
        catalog={(language) => {
          loads.push(language);
          return Promise.resolve(undefined);
        }}
      >
        <Spinner />
      </LocaleProvider>
    ));
    expect(spinnerLabel(container)).toBe(fr["ui.spinner.label"]);
    expect(loads).toEqual([]);
  });

  it("locale messages paint synchronously", () => {
    const pending: string[] = [];
    let firstRead: string | undefined;
    const FirstRead = () => {
      const text = useUiText();
      firstRead = untrack(() => text("ui.spinner.label"));
      return null;
    };
    render(() => (
      <LocaleProvider
        language="fr"
        formatting="fr-FR"
        messages={frCatalog}
        catalog={(language) => {
          pending.push(language);
          return new Promise(() => {});
        }}
      >
        <FirstRead />
      </LocaleProvider>
    ));
    expect(firstRead).toBe(fr["ui.spinner.label"]);
    expect(pending).toEqual([]);
  });

  it("stays English when the catalog fails to load", async () => {
    const container = frenchSpinner(() => Promise.reject(new Error("chunk failed")));
    await settle();
    expect(spinnerLabel(container)).toBe("Loading");
  });

  it("formats a number field's spoken value in the formatting locale", () => {
    const { container } = render(() => (
      <LocaleProvider language="en" formatting="de-DE">
        <NumberField value={21.5} step={0.5} />
      </LocaleProvider>
    ));
    const field = container.querySelector('[data-slot="number-field"]');
    expect(field?.getAttribute("aria-valuetext")).toBe("21,5");
  });
});
