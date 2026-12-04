export const AMBIENT_SCENE_IDS = ["snow"] as const;

export type AmbientSceneId = (typeof AMBIENT_SCENE_IDS)[number];
