import { execFileSync } from "node:child_process";
import tailwindcss from "@tailwindcss/vite";
import { playwright } from "@vitest/browser-playwright";
import solid from "@solidjs/vite-plugin";
import { searchForWorkspaceRoot } from "vite";
import { defineConfig } from "vitest/config";
import {
  animationRate,
  frameAxTree,
  compose,
  drag,
  emulateMedia,
  fitWindow,
  mouse,
  pen,
  reduceTransparency,
  touch,
  wheel,
} from "./tests/commands";

// Forked workers inherit it, so a direct run matches the gate; bun test is UTC already.
process.env.TZ = "UTC";

const READS_FILES_NO_DOM = [
  "tests/tokens/**",
  "tests/styles/**",
  "tests/gallery-coverage.test.ts",
  "tests/root-entry.test.ts",
  "tests/harness/contracts-covered.test.ts",
  "tests/behavior/server-import.test.ts",
  "tests/drive/{trace,budget,cache}.test.ts",
  "tests/lib/{material,glass-tone,stage-scale,utils,anchor-placement,color,snow-drift}.test.ts",
  "tests/bottom-sheet/{state-machine,velocity}.test.ts",
  "tests/solid/{dock-paging,spotlight-geometry}.test.ts",
  "tests/locales/**",
];
// The shim dash, hub, widget-sdk, widget-realm and governor still install runs where they run it.
const HAPPY_DOM_SHIM = ["tests/happy-dom-fidelity.test.ts"];
// Baselines hold only in the Playwright image's fonts and rasteriser: `bun run test:visual:image`.
const VISUAL = "tests/visual/**/*.test.tsx";
const DRIVE = "tests/drive/*.e2e.test.ts";
const GERMAN_BROWSER = "tests/solid/locale-browser-de.test.tsx";
// Pages with a touch screen from birth; a page that gains one later never gets its mouse back.
const FINGER = "tests/**/*-finger.*test.{ts,tsx}";
const VISUAL_FINGER = "tests/visual/**/*-finger.visual.test.tsx";

const PICK =
  "const s=require('net').createServer().listen(0,'localhost',()=>{console.log(s.address().port);s.close()})";

// Vitest's default counts up from 63315 in every process, so two suites would probe the same ports.
function ownPort(name: string): number {
  process.env[name] ??= execFileSync(process.execPath, ["-e", PICK]).toString().trim();
  return Number(process.env[name]);
}

// A gate run names a results directory; the runner keeps junit and failure shots there.
const resultsDir = process.env.GATE_RESULTS_DIR;
// Solid's development build reports owned-scope and context errors the production build hides.
const devMode = process.env.UI_SOLID_DEV !== "0";
const shuffleSeed = process.env.GATE_SHUFFLE_SEED;

// Vitest names each instance after its project, so a project that replaces the provider brings its own.
const BROWSER = {
  enabled: true,
  headless: true,
  screenshotFailures: Boolean(resultsDir),
  viewport: { width: 1024, height: 768 },
  provider: playwright({
    contextOptions: { permissions: ["clipboard-read", "clipboard-write"] },
  }),
  instances: [{ browser: "chromium" as const }],
  commands: {
    animationRate,
    axTree: frameAxTree,
    compose,
    drag,
    emulateMedia,
    fitWindow,
    mouse,
    pen,
    reduceTransparency,
    touch,
    wheel,
  },
};

// Engines that differ on one CSS behaviour; Chromium runs these files too.
const WEBKIT_FILES = [
  "tests/contracts/scroll-contain.contract.test.tsx",
  "tests/contracts/anchored.contract.test.tsx",
  "tests/contracts/modal-root-dormant.contract.test.tsx",
  "tests/contracts/sheet-body-drag.contract.test.tsx",
];

export default defineConfig({
  // A failure screenshot is written through the dev server, which serves only allowed roots.
  server: {
    fs: { allow: [searchForWorkspaceRoot(process.cwd()), ...(resultsDir ? [resultsDir] : [])] },
  },
  plugins: [solid({ dev: devMode, refresh: false }), tailwindcss()],
  resolve: {
    conditions: devMode ? ["browser", "development"] : ["browser"],
    dedupe: [
      "solid-js",
      "solid-js/web",
      "solid-js/store",
      "@solidjs/web",
      "@solidjs/router",
      "@solidjs/signals",
      "@solidjs/meta",
    ],
  },
  optimizeDeps: {
    // A dependency found mid-run re-optimizes and reloads the page, failing the in-flight test import.
    noDiscovery: true,
    include: [
      "solid-js",
      "@solidjs/web",
      "@solidjs/testing-library",
      "clsx",
      "cva",
      "tailwind-merge",
      "@iconify/utils",
      "axe-core",
      "@guidepup/virtual-screen-reader",
      "dom-accessibility-api",
    ],
  },
  test: {
    sequence: shuffleSeed ? { shuffle: true, seed: Number(shuffleSeed) } : undefined,
    // Whole values in test.each titles keep two cases from sharing one results-ledger id.
    taskTitleValueFormatTruncate: 0,
    // Vitest's shared default directory is wiped by any suite whose lockfile differs, and its key misses workspace exports edits.
    fsModuleCache: false,
    attachmentsDir: resultsDir ? `${resultsDir}/attachments` : undefined,
    reporters: resultsDir
      ? ["default", ["junit", { outputFile: `${resultsDir}/vitest.xml` }]]
      : ["default"],
    // test-change-ok hang guard for expect.poll and expect.element, below the 5 s testTimeout; provisional until the nightly stress ledger measures it
    expect: { poll: { timeout: 4_000 } },
    // Unset, the Solid plugin asks for jsdom, which a clean install does not have.
    environment: "node",
    maxWorkers: 4,
    projects: [
      {
        test: { name: "node", environment: "node", include: READS_FILES_NO_DOM },
      },
      {
        test: { name: "happy-dom", environment: "happy-dom", include: HAPPY_DOM_SHIM },
      },
      {
        test: {
          name: "drive",
          environment: "node",
          include: [DRIVE],
          // test-change-ok each case spawns the driver, which launches Chromium
          testTimeout: 60_000,
          // test-change-ok the hook builds the gallery
          hookTimeout: 240_000,
        },
      },
      {
        test: {
          name: "chromium",
          setupFiles: ["./tests/setup.ts"],
          include: ["tests/**/*.test.{ts,tsx}"],
          exclude: [
            ...READS_FILES_NO_DOM,
            ...HAPPY_DOM_SHIM,
            VISUAL,
            DRIVE,
            FINGER,
            GERMAN_BROWSER,
          ],
          api: { port: ownPort("UI_CHROMIUM_BROWSER_PORT"), strictPort: true },
          browser: BROWSER,
        },
      },
      {
        test: {
          name: "german-browser",
          setupFiles: ["./tests/setup.ts"],
          include: [GERMAN_BROWSER],
          api: { port: ownPort("UI_GERMAN_BROWSER_PORT"), strictPort: true },
          browser: {
            ...BROWSER,
            instances: [{ browser: "chromium" as const, name: "german-browser (chromium)" }],
            provider: playwright({
              contextOptions: { locale: "de-DE" },
            }),
          },
        },
      },
      {
        test: {
          name: "chromium-finger",
          setupFiles: ["./tests/setup.ts"],
          include: [FINGER],
          exclude: [VISUAL],
          api: { port: ownPort("UI_FINGER_BROWSER_PORT"), strictPort: true },
          browser: {
            ...BROWSER,
            instances: [{ browser: "chromium" as const }],
            provider: playwright({
              contextOptions: {
                hasTouch: true,
                permissions: ["clipboard-read", "clipboard-write"],
              },
            }),
          },
        },
      },
      {
        test: {
          name: "webkit",
          setupFiles: ["./tests/setup.ts"],
          include: WEBKIT_FILES,
          api: { port: ownPort("UI_WEBKIT_BROWSER_PORT"), strictPort: true },
          browser: {
            ...BROWSER,
            instances: [{ browser: "webkit" as const }],
            // WebKit has no clipboard permission to grant.
            provider: playwright(),
          },
        },
      },
      {
        test: {
          name: "visual",
          setupFiles: ["./tests/visual/setup.ts"],
          include: [VISUAL],
          exclude: [VISUAL_FINGER],
          api: { port: ownPort("UI_VISUAL_BROWSER_PORT"), strictPort: true },
          browser: {
            ...BROWSER,
            screenshotFailures: false,
            instances: [{ browser: "chromium" as const }],
            // A page smaller than the frame scales every shot down; this fits the widest one.
            provider: playwright({
              contextOptions: { viewport: { width: 1280, height: 900 } },
            }),
          },
        },
      },
      {
        test: {
          name: "visual-finger",
          setupFiles: ["./tests/visual/setup.ts"],
          include: [VISUAL_FINGER],
          api: { port: ownPort("UI_VISUAL_FINGER_BROWSER_PORT"), strictPort: true },
          browser: {
            ...BROWSER,
            screenshotFailures: false,
            instances: [{ browser: "chromium" as const }],
            provider: playwright({
              contextOptions: { hasTouch: true, viewport: { width: 1280, height: 900 } },
            }),
          },
        },
      },
    ],
  },
});
