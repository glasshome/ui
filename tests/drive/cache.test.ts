import { existsSync, mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { KEEP_BUILDS_MS, KEEP_RUNS_MS, sweepBuilds, sweepRuns, touch } from "../../dev/drive/cache";

const NOW = Date.UTC(2026, 11, 23, 12);
let root = "";

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "drive-cache-"));
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

function entry(path: string, ageMs: number): string {
  const dir = join(root, path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "report.json"), "{}");
  const at = new Date(NOW - ageMs);
  utimesSync(dir, at, at);
  return dir;
}

describe("sweepRuns", () => {
  it("deletes runs past their age in every checkout's folder and keeps the newer ones", () => {
    const old = entry("this-checkout/tabs-keyboard-aaaaaa", KEEP_RUNS_MS + 1);
    const dropped = entry("dropped-worktree/tabs-keyboard-bbbbbb", KEEP_RUNS_MS + 1);
    const recent = entry("this-checkout/tabs-keyboard-cccccc", KEEP_RUNS_MS - 1);
    sweepRuns(root, NOW);
    expect(existsSync(old)).toBe(false);
    expect(existsSync(dropped)).toBe(false);
    expect(existsSync(recent)).toBe(true);
  });

  it("does nothing before the first run made the folder", () => {
    expect(() => sweepRuns(join(root, "absent"), NOW)).not.toThrow();
  });
});

describe("sweepBuilds", () => {
  it("deletes a build nobody used for its age and keeps one used since", () => {
    const unused = entry("ref-one", KEEP_BUILDS_MS + 1);
    const used = entry("ref-two", KEEP_BUILDS_MS + 1);
    touch(used, NOW);
    sweepBuilds(root, NOW);
    expect(existsSync(unused)).toBe(false);
    expect(existsSync(used)).toBe(true);
  });
});
