import { z } from "zod";

export const PromptCategory = z.enum(["meetings", "solo", "finra"]);

export const Prompt = z.object({
  access: z.literal("PUBLIC"),
  description: z.string(),
  id: z.string(),
  name: z.string(),
  value: z.string(),
  action_used: z.number(),
  category: PromptCategory,
  created_by: z.string(),
  created_time: z.string(),
  release_flag: z.string(),
});
