export type InteractionSettings = {
  clickSoundEnabled: boolean;
  hapticsEnabled: boolean;
};

export const DEFAULT_INTERACTION_SETTINGS: InteractionSettings = {
  clickSoundEnabled: true,
  hapticsEnabled: true,
};

export function normalizeInteractionSettings(value: unknown): InteractionSettings {
  if (!value || typeof value !== "object") return DEFAULT_INTERACTION_SETTINGS;
  const candidate = value as Partial<InteractionSettings>;
  return {
    clickSoundEnabled: typeof candidate.clickSoundEnabled === "boolean" ? candidate.clickSoundEnabled : DEFAULT_INTERACTION_SETTINGS.clickSoundEnabled,
    hapticsEnabled: typeof candidate.hapticsEnabled === "boolean" ? candidate.hapticsEnabled : DEFAULT_INTERACTION_SETTINGS.hapticsEnabled,
  };
}
