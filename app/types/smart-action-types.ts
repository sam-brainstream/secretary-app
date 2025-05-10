import { z } from "zod";
import { v4 as uuidv4 } from "uuid";

export const SmartAction = z.object({
  access: z.literal("PUBLIC").default("PUBLIC"),
  category: z.enum(["meetings", "solo", "finra"]),
  created_at: z.date().default(new Date()),
  created_by: z.string(),
  description: z.string(),
  icon: z.string().default("Box"),
  id: z.string(),
  name: z.string(),
  prompt: z.string(),
  release_flag: z.enum(["ALPHA", "BETA"]).default("BETA"),
  use_count: z.number(),
});

export const SmartActionResult = z.object({
  action_id: z.string(),
  action_name: z.string(),
  content: z.string(),
  id: z.string().default(() => String(uuidv4())),
});
