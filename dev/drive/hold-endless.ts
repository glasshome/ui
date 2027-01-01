/**
 * Pauses every running endless animation once it has started, and returns them. An endless animation has no end to await,
 * so the drive holds it at its frame: `ready` ends its start and then its pause, whatever frames the host draws between.
 */
export async function holdEndless(animations: Animation[]): Promise<Animation[]> {
  // The drive passes this into the page as source, so it reads nothing outside itself.
  const endless = animations.filter(
    (a) =>
      a.playState === "running" &&
      a.effect?.getComputedTiming().iterations === Infinity &&
      // A dormant layer's motion never ticks, and Chromium never settles its promises.
      !(a.effect instanceof KeyframeEffect && a.effect.target?.closest("[data-dormant]")),
  );
  if (endless.length === 0) return endless;
  await Promise.all(endless.map((a) => a.ready));
  for (const a of endless) a.pause();
  await Promise.all(endless.map((a) => a.ready));
  return endless;
}

/** What the drive passes into the page. */
export const HOLD_ENDLESS = holdEndless.toString();
