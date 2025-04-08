import Storage from "~/lib/storage";

const MICROPHONE_PERMISSION_KEY = "microphone_enabled";

/**
 * Get status of microphone permission
 */
export const getMicrophonePermission = () => {
  return JSON.parse(
    Storage.get(MICROPHONE_PERMISSION_KEY) || "false"
  ) as boolean;
};

/**
 * Stores status of microphone permission
 * @param isEnabled
 */
export const storeMicrophonePermission = (isEnabled: boolean) => {
  Storage.set(MICROPHONE_PERMISSION_KEY, JSON.stringify(isEnabled));
};
