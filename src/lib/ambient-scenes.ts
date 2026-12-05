export const AMBIENT_SCENE_IDS = ["snow"] as const;

export type AmbientSceneId = (typeof AMBIENT_SCENE_IDS)[number];

/** Back draws behind the widgets; front passes in front of them while the snow falls, then fades. */
export type AmbientPlane = "back" | "front";
