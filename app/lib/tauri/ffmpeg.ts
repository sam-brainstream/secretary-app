import { Command, type ChildProcess } from "@tauri-apps/plugin-shell";
import { remove, BaseDirectory, exists, mkdir } from "@tauri-apps/plugin-fs";
import type { RecordingUrlsType } from "~/types/ipc-types";
import { invoke } from "@tauri-apps/api/core";

// leave off 05-07-2025: uploadAudio is submitting an undefined url.

/**
 * Resamples an audio file from a source sample rate to a target sample rate.
 *
 * @param {string} sourceFilePath - The path to the source audio file.
 * @param {string} destinationFilePath - The path where the resampled audio file will be saved.
 * @param {number} targetSampleRate - The target sample rate for the resampled audio file.
 * @returns {Promise<ChildProcess<string>>} A promise that resolves to the child process output of the ffmpeg command.
 */
export async function resampleAudioFile(
  sourceFilePath: string,
  destinationFilePath: string,
  targetSampleRate: number
): Promise<ChildProcess<string>> {
  const aSetRate = `asetrate=${targetSampleRate},aresample=${targetSampleRate}`;

  const ffmpegCommand = await Command.sidecar("bin/ffmpeg", [
    "-i",
    sourceFilePath,
    "-filter:a",
    aSetRate,
    "-ar",
    `${targetSampleRate}`,
    destinationFilePath,
  ]);
  const output = await ffmpegCommand.execute();
  return output;
}

/**
 * Mixes two audio files into one using FFmpeg.
 *
 * @param {string} inputFilePath1 - The path to the first input audio file.
 * @param {string} inputFilePath2 - The path to the second input audio file.
 * @param {string} outputFilePath - The path where the mixed audio file will be saved.
 * @returns {Promise<ChildProcess<string>>} A promise that resolves to the child process output of the ffmpeg command.
 */
export async function mixAudioFiles(
  inputFilePath1: string,
  inputFilePath2: string,
  outputFilePath: string
): Promise<ChildProcess<string>> {
  const ffmpegCommand = await Command.sidecar("bin/ffmpeg", [
    "-i",
    inputFilePath1,
    "-i",
    inputFilePath2,
    "-filter_complex",
    "amix=inputs=2:duration=longest:dropout_transition=3",
    outputFilePath,
  ]);
  const output = await ffmpegCommand.execute();
  return output;
}

/**
 * Converts a .caf or .wav audio file into a .ogg format using FFmpeg.
 *
 * @param {string} sourceFilePath - The path to the source audio file.
 * @param {string} destinationFilePath - The path where the converted audio file will be saved.
 * @param {number} sampleRate - The target sample rate for the converted audio file (default is 48000).
 * @returns {Promise<ChildProcess<string>>} A promise that resolves to the child process output of the ffmpeg command.
 */
export async function convertToOgg(
  sourceFilePath: string,
  destinationFilePath: string,
  sampleRate: number = 48000
): Promise<ChildProcess<string>> {
  const ffmpegCommand = await Command.sidecar("bin/ffmpeg", [
    "-i",
    sourceFilePath,
    "-ar",
    `${sampleRate}`,
    "-c:a",
    "libvorbis",
    destinationFilePath,
  ]);
  const output = await ffmpegCommand.execute();
  return output;
}

/**
 * Normalizes the volume of an audio file using FFmpeg.
 *
 * @param {string} inputFilePath - The path to the input audio file.
 * @param {string} outputFilePath - The path where the normalized audio file will be saved.
 * @returns {Promise<ChildProcess<string>>} A promise that resolves to the child process output of the ffmpeg command.
 */
export async function normalizeAudioVolume(
  inputFilePath: string,
  outputFilePath: string
): Promise<ChildProcess<string>> {
  const ffmpegCommand = await Command.sidecar("bin/ffmpeg", [
    "-i",
    inputFilePath,
    "-af",
    "loudnorm",
    outputFilePath,
  ]);
  const output = await ffmpegCommand.execute();
  return output;
}

/**
 * Retrieves the sample rate of an audio file using FFprobe.
 *
 * @param {string} filePath - The path to the audio file.
 * @returns {Promise<number>} A promise that resolves to the sample rate of the audio file.
 */
export async function getSampleRate(filePath: string): Promise<number> {
  const ffprobeCommand = await Command.sidecar("bin/ffprobe", [
    "-v",
    "error",
    "-select_streams",
    "a:0",
    "-show_entries",
    "stream=sample_rate",
    "-of",
    "default=noprint_wrappers=1:nokey=1",
    filePath,
  ]);
  const output = await ffprobeCommand.execute();
  const sampleRate = parseInt(output.stdout.trim(), 10);
  if (isNaN(sampleRate)) {
    throw new Error("Failed to retrieve sample rate");
  }
  return sampleRate;
}

/**
 * Processes the recording URLs by mixing, normalizing, and converting the audio files.
 *
 * @param {RecordingUrlsType} recordingUrls - The recording URLs to process.
 * @returns {Promise<string>} A promise that resolves to the path of the processed audio file.
 */
export async function processRecordingUrls(
  recordingUrls: RecordingUrlsType
): Promise<string> {
  let dirPath = await invoke("plugin:path|resolve_directory", {
    directory: BaseDirectory.Temp,
  });

  dirPath += "com.secretary.dev";

  const directoryExists = await exists("com.secretary.dev", {
    baseDir: BaseDirectory.Temp,
  });

  if (!directoryExists) {
    await mkdir("com.secretary.dev", {
      baseDir: BaseDirectory.Temp,
    });
  }

  const mixedFilePath = `${dirPath}/mixed_output.wav`;
  const normalizedFilePath = `${dirPath}/normalized_output.wav`;
  const finalOggFilePath = `${dirPath}/Recording-${Date.now()}.ogg`;
  const resampledSystemFilePath = `${dirPath}/resampled_output.wav`;

  const systemSampleRate = await getSampleRate(recordingUrls.systemUrl);
  const micSampleRate = await getSampleRate(recordingUrls.micUrl);

  let didResample = false;
  if (micSampleRate !== 48000) {
    await resampleAudioFile(
      recordingUrls.systemUrl,
      resampledSystemFilePath,
      micSampleRate
    );
    didResample = true;
  }

  await mixAudioFiles(
    didResample ? resampledSystemFilePath : recordingUrls.systemUrl,
    recordingUrls.micUrl,
    mixedFilePath
  );

  await normalizeAudioVolume(mixedFilePath, normalizedFilePath);

  // Convert to 16kHz for size efficiency
  await convertToOgg(normalizedFilePath, finalOggFilePath, 16000);

  await remove(`com.secretary.dev/mixed_output.wav`, {
    baseDir: BaseDirectory.Temp,
  });

  await remove(`com.secretary.dev/normalized_output.wav`, {
    baseDir: BaseDirectory.Temp,
  });

  if (didResample) {
    await remove(`com.secretary.dev/resampled_output.wav`, {
      baseDir: BaseDirectory.Temp,
    });
  }

  return finalOggFilePath;
}
