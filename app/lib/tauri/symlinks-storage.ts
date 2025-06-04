import { load } from "@tauri-apps/plugin-store";

export async function getSymlink(key: string): Promise<any> {
  const store = await load("symlinks.json", { autoSave: true });
  const val = await store.get<{ value: string }>(key);
  return val?.value;
}

export async function setSymlink(key: string, value: string): Promise<void> {
  const store = await load("symlinks.json", { autoSave: true });
  await store.set(key, { value: value });
  await store.save();
}
