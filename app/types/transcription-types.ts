import { z } from "zod";

export const LiveTranscriptionResult = z.object({
  text: z.string(),
  channel: z.literal(["microphone", "system"]),
  final: z.boolean(),
});

export const TranscriptionResult = LiveTranscriptionResult.extend({
  id: z.string(),
  timestamp: z.string(),
})

export enum TranscriptionChannel {
  Microphone = "microphone",
  System = "system",
}
export const LogBlock = z.object({
  id: z.string(),
  text: z.string(),
  channel: TranscriptionChannel
});