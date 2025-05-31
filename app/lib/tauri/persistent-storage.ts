import { load } from "@tauri-apps/plugin-store";

export enum PersistentKeys {
  UserEmail = "userEmail",
  SubscriptionPlan = "ESSENTIAL",
  SidecarsSpawned = "sidecarsSpawned",
}

export enum SettingsKeys {
  ThemePreference = "themePreference",
  SystemNotifications = "systemNotifications",
  EmailNotifications = "emailNotifications",
  ProductUpdates = "productUpdates",
  CollectUsageData = "collectUsageData",
  AutomaticMeetingRecording = "automaticMeetingRecording",
}

export async function getPersistentValue(
  key: PersistentKeys | SettingsKeys
): Promise<any> {
  const store = await load("settings.json", { autoSave: false });
  const val = await store.get<{ value: string }>(key);
  return val?.value;
}

export async function setPersistentValue(
  key: PersistentKeys | SettingsKeys,
  value: any
): Promise<void> {
  const store = await load("settings.json", { autoSave: false });
  await store.set(key, { value: value });
  await store.save();
}

/**
 * Initialize default settings for a new user or first-time run
 * This should be called during account sign-in or app initialization
 */
export async function initializeDefaultSettings(): Promise<void> {
  const store = await load("settings.json", { autoSave: false });
  
  // Default settings
  const defaultSettings = {
    [SettingsKeys.EmailNotifications]: true,
    [SettingsKeys.AutomaticMeetingRecording]: true,
    [SettingsKeys.SystemNotifications]: false,
    [SettingsKeys.ProductUpdates]: false,
    [SettingsKeys.CollectUsageData]: false,
  };
  
  // Only set values that don't already exist
  for (const [key, defaultValue] of Object.entries(defaultSettings)) {
    const existingValue = await store.get(key);
    if (existingValue === null || existingValue === undefined) {
      await store.set(key, { value: defaultValue });
    }
  }
  
  await store.save();
}
