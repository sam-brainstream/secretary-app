import { invoke } from "@tauri-apps/api/core";
import { BaseDirectory, exists, mkdir } from "@tauri-apps/plugin-fs";
import { resolve } from '@tauri-apps/api/path';


export async function createDirectory(dirPath: string, baseDir?: BaseDirectory): Promise<boolean> {
  const directoryExists = await exists(dirPath, { baseDir });

  if (!directoryExists) {
    await mkdir(dirPath, { baseDir });
    return true; // Directory was created
  }

  return false; // Directory already existed

}

export async function getDirectoryPath(baseDir: BaseDirectory): Promise<string> {
  let dirPath: string = await invoke("plugin:path|resolve_directory", {
    directory: baseDir,
  });
  return dirPath;
}

export async function getFilePath(baseDir: BaseDirectory, path: string): Promise<string> {
  let baseDirPath = await getDirectoryPath(baseDir);
  let filePath: string = await resolve(baseDirPath, path);
  return filePath;
}

async function getDirectoryExists(baseDir: BaseDirectory, dirName: string): Promise<boolean> {
  return exists(dirName, {
    baseDir,
  });
}

async function getFileExists(baseDir: BaseDirectory, path: string): Promise<boolean> {
  return exists(path, {
    baseDir,
  });
}