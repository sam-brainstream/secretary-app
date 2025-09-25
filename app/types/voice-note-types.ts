import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { SmartActionResult } from "./smart-action-types";

export const AudioFile = z.object({
  created_at: z.string().default(() => new Date().toISOString()),
  duration: z.number(),
  file_path: z.string(),
  id: z.string().default(() => uuidv4()),
  transcript: z.string(),
  transcript_length: z.number(),
  transcription_time: z.number(),
  user_id: z.string(),
});

export const VoiceNote = z.object({
  action_results: z.array(SmartActionResult).optional().default([]),
  about: z.string().optional().default(""),
  audio_file: z.union([AudioFile, z.record(z.any(), z.any())]).optional(),
  category: z.string().default("General"),
  created_at: z.string().default(() => new Date().toISOString()),
  icon: z.string().optional().default("Mic"),
  id: z.string().default(() => uuidv4()),
  keywords: z
    .array(z.union([z.string(), z.any()]))
    .optional()
    .default([]),
  last_access: z.string().default(() => new Date().toISOString()),
  mode: z.string().default("AUDIO"),
  title: z.string().optional().default(""),
  transcript: z.string().optional().default(""),
  user_id: z.string(),
});

export const StreamingResponse = z.object({
  type: z.enum(["id", "chunk"]),
  data: z.string(),
});
