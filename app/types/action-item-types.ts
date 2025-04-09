import { z } from "zod";

export const ActionItem = z.object({
  assigned_to: z.string(),
  completed: z.boolean(),
  created_at: z.string().date(),
  due_date: z.string().date(),
  id: z.string().uuid(),
  status: z.string(),
  content: z.string(),
  user_id: z.string(),
  voice_note_id: z.string(),
  voice_note_title: z.string(),
});

export const ActionItemStatus = z.enum([
  "completed",
  "in_progress",
  "not_started",
  "backlog",
  "no_status",
]);
