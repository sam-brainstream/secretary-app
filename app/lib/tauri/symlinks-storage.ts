import { load } from "@tauri-apps/plugin-store";

const store = await load("symlinks.json", { autoSave: false });

export async function addSymlink(key: string, value: string): Promise<void> {
  await store.set(key, { value: value });
  await store.save();
}

export async function getSymlink(key: string): Promise<any> {
  const val = await store.get<{ value: string }>(key);
  return val?.value;
}

export async function setSymlink(key: string, value: string): Promise<void> {
  await store.set(key, { value: value });
  await store.save();
}
