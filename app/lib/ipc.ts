import { invoke } from "@tauri-apps/api/core";
import { Command } from "@tauri-apps/plugin-shell";
import { getBackendURL } from "./dev";
import type { RecordingUrlsType } from "~/types/ipc-types";
// todo
export async function convertWavToOgg(wav_path: string, dest_path: string) {
  let result = await Command.sidecar("bin/ffmpeg", []).execute();
  console.log(result);
}

export function addPid(pid: string | number) {
  invoke("add_pid", { pid: String(pid) });
}

export function removePid(pid: string | number) {
  invoke("remove_pid", { pid: String(pid) });
}

export function tapAll() {
  invoke("tap_all");
}

export function unTapAll() {
  invoke("untap_all");
}

async function invokeCommand(command: string): Promise<string> {
  try {
    const result = await invoke(command);
    return result as string;
  } catch (error) {
    console.error(`Error invoking ${command}:`, error);
    return "";
  }
}

export async function getCombinedURL(): Promise<string> {
  const url = await invokeCommand("get_combined_url");
  return url;
}

export async function getRecordingUrls(): Promise<RecordingUrlsType> {
  try {
    const url = await invokeCommand("get_recording_urls");
    if (!url) {
      console.warn("No recording URLs received.");
      return { systemUrl: "", micUrl: "" };
    }
    return JSON.parse(url) as RecordingUrlsType;
  } catch (error) {
    console.error("Failed to parse recording URLs:", error);
    return { systemUrl: "", micUrl: "" };
  }
}

export async function getSystemRecordingUrl(): Promise<string> {
  const url = invokeCommand("get_system_recording_url");
  return url;
}

export async function getRecordingDir(): Promise<string> {
  return invokeCommand("get_recording_dir");
}

export async function startRecording() {
  invoke("start_recording");
}

export async function stopRecording() {
  invoke("stop_recording");
}

export async function mute() {
  invoke("mute");
}

export async function unmute() {
  invoke("unmute");
}

export async function startLiveTranscription({url, accessToken}: {url: string, accessToken: string | undefined}) {
  await invoke("start_transcription_stream", { url, accessToken });
}

export async function stopLiveTranscription() {
  await invoke("stop_transcription_stream")
}

/**
 * Uploads an audio file to the server.
 *
 * @param {string} filePath - The path to the audio file to be uploaded. The path should be prefixed with "file://".
 * @param {string} [noteId] - The optional identifier for the note associated with the audio file.
 * @param {string} userId - The identifier for the user uploading the audio file.
 * @returns {Promise<void>} A promise that resolves when the audio file has been successfully uploaded.
 */
export async function uploadAudio(
  filePath: string,
  userId: string | undefined,
  token: string | undefined,
  noteId: string | undefined
): Promise<string> {
  // const cleanPath = decodeURIComponent(filePath.split("file://")[1]);
  const uploadRoute = `${getBackendURL()}/audio/upload`;
  // const cleanPath =
  //   "/var/folders/85/gs2w20s957jblldlyrk_1nph0000gn/T/Rec-2025-04-25_18-59-18_0000-Stream_1.wav";
  console.log(`uploadAudio parameters:
  - File Path: ${filePath}
  - User ID: ${userId}
  - Token: ${token}
  - Note ID: ${noteId}
  - URL: ${uploadRoute}`);
  return invoke("upload_audio", {
    filePath: filePath,
    noteId: noteId || "",
    userId: userId || "",
    token: token || "",
    url: uploadRoute,
  });
}

// export function getSystemPIDs(): { name: string; pid: number }[] {
//   console.log("getSystemPIDs function called");
//   let result: { name: string; pid: number }[] = [];
//   console.log("Initial result array:", result);

//   invoke("get_system_pids")
//     .then((res) => {
//       console.log("Response from invoke:", res);
//       result = res as { name: string; pid: number }[];
//       console.log("Updated result array after invoke:", result);
//     })
//     .catch((error) => {
//       console.error("Error invoking get_system_pids:", error);
//     });

//   console.log("Returning result array:", result);
//   return result;
// }
