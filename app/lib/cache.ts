import { load, Store } from "@tauri-apps/plugin-store";

export async function getKey(key: string): Promise<object | string> {
  const store = await load("store.json", { autoSave: true });
  const val = await store.get<{ value: object | string }>(key);
  return val ?? {};
}

export async function setKey(key: string, value: object | string) {
  const store = await load("store.json", { autoSave: true });
  await store.set(key, value);
}

export async function clearCache() {
  const store = await load("store.json", { autoSave: true });
  await store.clear();
}

export async function clearKey(key: string) {
  const store = await load("store.json", { autoSave: true });
  await store.delete(key);
}

export async function cacheContains(key: string): Promise<boolean> {
  const store = await load("store.json", { autoSave: true });
  return store.has(key);
}

export async function getCacheStore(): Promise<Store> {
  const store = await load("store.json", { autoSave: true });
  return store;
}
