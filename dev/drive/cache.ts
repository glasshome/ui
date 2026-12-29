// What the driver keeps under ~/.cache, one folder per checkout, and when it goes.
import { existsSync, readdirSync, rmSync, statSync, utimesSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const DAY_MS = 24 * 60 * 60 * 1000;
export const KEEP_RUNS_MS = DAY_MS;
export const KEEP_BUILDS_MS = 7 * DAY_MS;

const cache = (name: string) => join(homedir(), ".cache", name);
export const RUNS = cache("glasshome-ui-drive");
export const PREVIEWS = cache("glasshome-ui-preview");
export const BUILDS = cache("glasshome-gallery-builds");

const entries = (dir: string) =>
  existsSync(dir) ? readdirSync(dir).map((name) => join(dir, name)) : [];

function sweep(paths: string[], keepMs: number, now: number): void {
  for (const path of paths) {
    // A parallel run may have swept it already.
    const at = statSync(path, { throwIfNoEntry: false })?.mtimeMs;
    if (at !== undefined && now - at > keepMs) rmSync(path, { recursive: true, force: true });
  }
}

/** Every checkout's runs, since a dropped worktree never runs the driver again. */
export function sweepRuns(root: string, now = Date.now()): void {
  for (const checkout of entries(root)) sweep(entries(checkout), KEEP_RUNS_MS, now);
}

export function sweepBuilds(root = BUILDS, now = Date.now()): void {
  sweep(entries(root), KEEP_BUILDS_MS, now);
}

/** Marks a build as in use, so no sweep takes it from under a run. */
export function touch(dir: string, now = Date.now()): void {
  const at = new Date(now);
  utimesSync(dir, at, at);
}
