import { load } from "@tauri-apps/plugin-store";

export enum PersistentKeys {
  UserEmail = "userEmail",
  SubscriptionPlan = "ESSENTIAL",
}

export enum SettingsKeys {
  ThemePreference = "themePreference",
}

export async function getPersistentValue(
  key: PersistentKeys | SettingsKeys
): Promise<any> {
  const store = await load("store.json", { autoSave: false });
  const val = await store.get<{ value: string }>(key);
  return val?.value;
}

export async function setPersistentValue(
  key: PersistentKeys | SettingsKeys,
  value: any
): Promise<void> {
  const store = await load("store.json", { autoSave: false });
  await store.set(key, { value: value });
  await store.save();
}
