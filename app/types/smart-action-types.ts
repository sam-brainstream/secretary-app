import { z } from "zod";
import { v4 as uuidv4 } from "uuid";

export enum SmartActionCategory {
  ActionItems = "Action Items",
  AdviceGiven = "Advice Given",
  Articulate = "Articulate",
  Dates = "Dates",
  Ideas = "Ideas",
  OpenQuestions = "Open Questions",
  Details = "Details",
  Summary = "Summary",
  Participants = "Participants",
  Feedback = "Feedback",
  Agreements = "Agreements",
  Decisions = "Decisions",
  Numbers = "Numbers",
  Risks = "Risks",
  Scope = "Scope",
  Sources = "Sources",
  Topics = "Topics",
}

export const SmartAction = z.object({
  access: z.literal("PUBLIC").default("PUBLIC"),
  category: z.enum(["meetings", "solo", "finra"]),
  created_at: z.date().default(new Date()),
  created_by: z.string(),
  description: z.string(),
  icon: z.string().default("Box"),
  id: z.string(),
  name: z.nativeEnum(SmartActionCategory),
  prompt: z.string(),
  release_flag: z.enum(["ALPHA", "BETA"]).default("BETA"),
  use_count: z.number(),
});

export const SmartActionResult = z.object({
  action_id: z.string(),
  action_name: z.nativeEnum(SmartActionCategory),
  content: z.string(),
  id: z.string().default(() => String(uuidv4())),
});
