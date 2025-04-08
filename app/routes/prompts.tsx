import { getAuth } from "@clerk/remix/ssr.server";
import { LoaderFunction } from "@remix-run/node";
import { redirect } from "@remix-run/react";
import { AppHeader } from "~/components/features/app/app-header";
import PromptSelector from "~/components/features/prompts/prompt-selector";
import { getAllSmartActions } from "~/services/backend/smart-action-service";
import { getUserPromptIds } from "~/services/backend/user-service";

export const loader: LoaderFunction = async (args) => {
  const { userId, getToken } = await getAuth(args);
  const token = await getToken();
  console.log("Authenticated userId:", userId);

  if (!userId) {
    return redirect("/sign-in");
  }

  try {
    const allActions = await getAllSmartActions(token);
    const userPromptIds = await getUserPromptIds(userId, token);

    return new Response(JSON.stringify({ allActions, userPromptIds }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error occurred while fetching data:", error);
    return new Response(JSON.stringify({ allActions: [], userPromptIds: [] }), {
      headers: { "Content-Type": "application/json" },
    });
  }
};

export default function PromptsPage() {
  // const data: z.infer<typeof Prompt>[] = [
  //   {
  //     access: "PUBLIC",
  //     description: "Identify and list key decisions made.",
  //     id: "0Z28nCeHjp0SDPrNGEWT",
  //     name: "Decisions",
  //     value:
  //       'Analyze the transcript and identify and list any explicit disagreements that were either resolved or left open to generate Key Decisions made or needed. To qualify there MUST be an EXPLICIT dispute, disagreement, or risky choice among options discussed in the transcript. Definitions: Decisions Made: Decisions Made are resolutions or conclusions reached during the meeting that resulted in an agreed-upon course of action or choice among alternatives. These should: Clearly indicate what the dispute was Clearly indicate what has been decided or resolved (e.g., "The budget will be reallocated to marketing"). Reflect closure on the topic discussed, with no remaining open questions or undecided elements. Do not include action items, specific dates, deadlines, or events unless they directly represent a decision or resolution from an explicit dispute. Decisions Needed: Decisions Needed are unresolved issues or pending matters that arise from explicit disputes requiring further discussion, input, or a future decision to proceed. These should: Highlight areas where agreement was not reached or where additional information, deliberation, or authorization is needed. Clearly specify what decision is pending and what options or paths are still under consideration. Exclusions: Exclude tasks or steps that are already outlined as action items. Focus only on areas where a decision or choice still needs to be made, not where actions have been assigned or planned. Exclude any references to dates or timelines unless they specify a decision point that needs resolution (e.g., "Decide on the new project start date") rather than just a noted date. For each decision made, present the key decision as a bold sentence fragment in passive voice and future tense (e.g., “The budget will be reallocated to marketing.”). Follow with a single sentence fragment in active voice and past tense that summarizes the details, context, or reasoning behind the resolution (e.g., "The team discussed the projected impact on sales."). For each decision needed, describe the dispute, the decision requirement and any discussed options in a clear sentence fragment that specifies what remains unresolved and what options are available. If No Decisions Found: If no key decisions or resolutions are found, reply with “No key decisions were detected. This could mean there was no resolution or conclusive agreement during the discussion or no disputes arose in the first place. If you think there were, encourage explicitly stating resolutions or agreements, or disagreements by stating, \'Can we agree on this now?\' or \'What is the final decision?\' Do not include your own commentary',
  //     action_used: 0,
  //     category: "meetings",
  //     created_by: "SECRETARY_TEAM_MAX",
  //     created_time: "February 6, 2024 at 8:03:35 AM UTC-5",
  //     release_flag: "ALPHA",
  //   },
  //   {
  //     access: "PUBLIC",
  //     description: "Curate important details as questions and their answers.",
  //     id: "7wzf1BYcxTy7t1Xen3gh",
  //     name: "Details",
  //     value:
  //       'PROMPT_GENERATE_DETAILS: Identify the key learnings from the content and generate Q/A pairs that capture the depth of the discussions. Focus on extracting specific, detailed information that adds value and relevance, filtering out obvious or unhelpful content. The goal is to provide clear, actionable insights that convey a deep understanding of the subject matter. Filter Criteria: Include only information that is specific, relevant, and adds new or deeper understanding to the subject matter. Exclude general, redundant, self-evident information or information that the parties knew going into the proceedings that do not enhance comprehension or offer additional value. These are not questions about the transcript itself. For example do not use “what were the objectives of the meeting/participant”, or language like “as described by”. The questions should reflect the subject matter inside the transcript not reporting about the proceedings. Generate Q/A Pairs: For Each Key Learning: In the rigor of Warren Berger, identify an open ended question that targets the deeper aspects or complexities of the topic discussed. These should not be design thinking questions. Pretend Warren Berger became an ace lawyer and knows how to organize information like a great secretary who took AI training for Q/A pairs best practices. In the style of "Economical Writing" by Deirdre N. McCloskey, provide a detailed succinct clear answer in one sentence that captures the specific insights, steps, criteria, considerations, or decisions covered in the conversation. Elaborate with a second extremely short sentence only if needed to truly understand the point. Focus on Depth, Not Breadth: Delve into specific details or aspects of a topic that clarify or elaborate on its key points. Ensure each Q/A pair enriches understanding by providing clear explanations or expansions on critical points. Formatting: Present each key learning as a Q/A pair, the question should be bold and the answer underneath should be italics. Present without labels like “Q” or “A”. Do not include your own commentary.',
  //     action_used: 0,
  //     category: "meetings",
  //     created_by: "SECRETARY_TEAM_MAX",
  //     created_time: "February 6, 2024 at 8:03:35 AM UTC-5",
  //     release_flag: "ALPHA",
  //   },
  //   {
  //     access: "PUBLIC",
  //     description: "Organize your thoughts clearly and succintly.",
  //     id: "7wzf1BYcxTy7t1Xen3gh",
  //     name: "Details",
  //     value:
  //       'Analyze the transcript and identify and list any explicit disagreements that were either resolved or left open to generate Key Decisions made or needed. To qualify there MUST be an EXPLICIT dispute, disagreement, or risky choice among options discussed in the transcript. Definitions: Decisions Made: Decisions Made are resolutions or conclusions reached during the meeting that resulted in an agreed-upon course of action or choice among alternatives. These should: Clearly indicate what the dispute was Clearly indicate what has been decided or resolved (e.g., "The budget will be reallocated to marketing"). Reflect closure on the topic discussed, with no remaining open questions or undecided elements. Do not include action items, specific dates, deadlines, or events unless they directly represent a decision or resolution from an explicit dispute. Decisions Needed: Decisions Needed are unresolved issues or pending matters that arise from explicit disputes requiring further discussion, input, or a future decision to proceed. These should: Highlight areas where agreement was not reached or where additional information, deliberation, or authorization is needed. Clearly specify what decision is pending and what options or paths are still under consideration. Exclusions: Exclude tasks or steps that are already outlined as action items. Focus only on areas where a decision or choice still needs to be made, not where actions have been assigned or planned. Exclude any references to dates or timelines unless they specify a decision point that needs resolution (e.g., "Decide on the new project start date") rather than just a noted date. For each decision made, present the key decision as a bold sentence fragment in passive voice and future tense (e.g., “The budget will be reallocated to marketing.”). Follow with a single sentence fragment in active voice and past tense that summarizes the details, context, or reasoning behind the resolution (e.g., "The team discussed the projected impact on sales."). For each decision needed, describe the dispute, the decision requirement and any discussed options in a clear sentence fragment that specifies what remains unresolved and what options are available. If No Decisions Found: If no key decisions or resolutions are found, reply with “No key decisions were detected. This could mean there was no resolution or conclusive agreement during the discussion or no disputes arose in the first place. If you think there were, encourage explicitly stating resolutions or agreements, or disagreements by stating, \'Can we agree on this now?\' or \'What is the final decision?\' Do not include your own commentary',
  //     action_used: 0,
  //     category: "meetings",
  //     created_by: "SECRETARY_TEAM_MAX",
  //     created_time: "February 6, 2024 at 8:03:35 AM UTC-5",
  //     release_flag: "ALPHA",
  //   },
  // ];

  return (
    <div className="h-full flex flex-col">
      <AppHeader>All Prompts</AppHeader>
      <PromptSelector />
    </div>
  );
}
