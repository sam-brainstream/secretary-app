import { z } from "zod";
import { v4 as uuidv4 } from "uuid";

export const SmartAction = z.object({
  access: z.literal("PUBLIC").default("PUBLIC"),
  description: z.string(),
  id: z.string(),
  name: z.string(),
  prompt: z.string(),
  use_count: z.number(),
  category: z.enum(["meetings", "solo", "finra"]),
  created_by: z.string(),
  created_at: z.date().default(new Date()),
  release_flag: z.enum(["ALPHA", "BETA"]).default("BETA"),
});

export const SmartActionResult = z.object({
  action_id: z.string(),
  action_name: z.string(),
  content: z.string(),
  id: z.string().default(() => String(uuidv4())),
});
