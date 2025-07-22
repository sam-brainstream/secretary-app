import { z } from "zod";


export const LiveTranscriptionResult = z.object({
  text: z.string(),
  channel: z.literal(["microphone", "system"]),
  final: z.boolean(),
});