export const MOTION_WINDOW_MS = 30_000;

let sceneTimer: ReturnType<typeof setTimeout> | undefined;

function closeAmbientWindow(): void {
  clearTimeout(sceneTimer);
  sceneTimer = undefined;
  delete document.documentElement.dataset.ambient;
}

/** Opens the scene window, `html[data-ambient="live"]`, which an ambient scene (falling snow) moves in.
 *  It opens on load, on return to the tab and on this call, never on a touch: a scene costs frames a scroll needs. */
export function openAmbientWindow(windowMs = MOTION_WINDOW_MS): void {
  const root = document.documentElement;
  clearTimeout(sceneTimer);
  sceneTimer = setTimeout(closeAmbientWindow, windowMs);
  if (root.dataset.ambient !== "live") root.dataset.ambient = "live";
}

/** Ambient motion runs for a window after load or a touch, then freezes; `html[data-motion="live"]`
 *  is the one signal, which theme.css turns into `--motion-ambient` and the wallpapers gate on.
 *  Returns the stop function. */
export function startMotionWindow(windowMs = MOTION_WINDOW_MS): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const root = document.documentElement;

  const freeze = () => {
    clearTimeout(timer);
    timer = undefined;
    delete root.dataset.motion;
  };
  const wake = () => {
    clearTimeout(timer);
    timer = setTimeout(freeze, windowMs);
    if (root.dataset.motion !== "live") root.dataset.motion = "live";
  };
  const onVisibility = () => {
    if (document.visibilityState === "hidden") {
      freeze();
      closeAmbientWindow();
      return;
    }
    wake();
    openAmbientWindow(windowMs);
  };

  wake();
  openAmbientWindow(windowMs);
  document.addEventListener("pointerdown", wake, { passive: true, capture: true });
  document.addEventListener("visibilitychange", onVisibility);

  return () => {
    freeze();
    closeAmbientWindow();
    document.removeEventListener("pointerdown", wake, { capture: true });
    document.removeEventListener("visibilitychange", onVisibility);
  };
}
