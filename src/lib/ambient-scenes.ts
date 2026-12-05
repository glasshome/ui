export const AMBIENT_SCENE_IDS = ["snow"] as const;

export type AmbientSceneId = (typeof AMBIENT_SCENE_IDS)[number];

/** Back draws behind the widgets; front passes in front of them while it falls, then fades; pane is what the scene leaves on each glass pane. */
export type AmbientPlane = "back" | "front" | "pane";
