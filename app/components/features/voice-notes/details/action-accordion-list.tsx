import { z } from "zod";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion";
import { SmartAction, SmartActionResult } from "~/types/smart-action-types";
import { VoiceNoteToolbelt } from "./voice-note-tool-belt";

import { Box, Wand } from "lucide-react";
import { getBackendURL } from "~/lib/dev";
import { useState } from "react";

import { useLocalResultsStore } from "~/stores/use-local-results-store"; // Import the store
import ActionResultContent from "./action-result-content";
import ActionItemsTable from "../../actions/action-items-table";
import useActionItemsStore from "~/stores/use-action-items-store";

type ActionAccordionListProps = {
  actionResults: z.infer<typeof SmartActionResult>[];
  noteId: string;
};

export default function ActionAccordionList({
  actionResults,
  noteId,
}: ActionAccordionListProps) {
  // const {
  //   allActions,
  //   userPromptIds,
  // }: {
  //   allActions: z.infer<typeof SmartAction>[];
  //   userPromptIds: string[];
  // } = useLoaderData<typeof loader>();

  // const { getToken } = useAuth();

  const { setActionContent, getActionContent } = useLocalResultsStore();
  const { getActionItemsByVoiceNoteId } = useActionItemsStore();
  const [hasGenerated, setHasGenerated] = useState(false);

  // Filter and sort actions
  const usedActionIds = new Set(actionResults.map((a) => a.action_id));
  // const filteredActions = allActions
  //   .filter(
  //     (action) =>
  //       !usedActionIds.has(action.id) && userPromptIds.includes(action.id)
  //   )
  //   .sort((a, b) =>
  //     a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
  //   );

  // const sortedActionResults = [...actionResults].sort((a, b) =>
  //   a.action_name.localeCompare(b.action_name, undefined, {
  //     sensitivity: "base",
  //   })
  // );

  // const handleGenerateAction = async (action: z.infer<typeof SmartAction>) => {
  //   const token = await getToken();

  //   try {
  //     const response = await fetch(
  //       `${getBackendURL()}/note/${noteId}/action/${action.id}/execute`,
  //       {
  //         headers: {
  //           Authorization: `Bearer ${token}`,
  //         },
  //       }
  //     );

  //     if (!response.ok) {
  //       throw new Error(
  //         `Failed to execute action ${action.name} on note ${noteId}: ${response.statusText}`
  //       );
  //     }

  //     const reader = response.body?.getReader();
  //     if (!reader) {
  //       throw new Error("Failed to get reader from response body.");
  //     }

  //     const decoder = new TextDecoder("utf-8");
  //     let result = "";
  //     while (true) {
  //       const { done, value } = await reader.read();
  //       if (done) break;
  //       result += decoder.decode(value, { stream: true });
  //       setActionContent(noteId, action.id, result);
  //     }

  //     setHasGenerated(true);
  //   } catch (error) {
  //     console.error("Error generating action:", error);
  //   }
  // };

  const [openItemId, setOpenItemId] = useState<string | null>(null);

  const handleAccordionToggle = (id: string) => {
    setOpenItemId((prevId) => (prevId === id ? null : id));
  };

  return (
    <div className="overflow-y-scroll pb-96">
      <Accordion type="multiple" className="w-full">
        {/* {sortedActionResults.map(
          (action: z.infer<typeof SmartActionResult>) => {
            return (
              <AccordionItem value={action.id} key={action.action_id}>
                <AccordionTrigger>
                  <div className="flex items-center justify-center">
                    <Box className="mr-1 h-5 w-5" /> {}
                    <span className="text-red-800">{action.action_name}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  {action.action_name == "Action Items" &&
                  action.content.charAt(0) === "|" ? (
                    <ActionItemsTable
                      compact
                      items={getActionItemsByVoiceNoteId(noteId)}
                    />
                  ) : (
                    <ActionResultContent content={action.content} />
                  )}
                  <VoiceNoteToolbelt
                    action={action}
                    regenerate={() => {
                      const matchingAction = allActions.find(
                        (e) => e.name === action.action_name
                      );
                      if (matchingAction) {
                        handleGenerateAction(matchingAction);
                      }
                    }}
                  />
                </AccordionContent>
              </AccordionItem>
            );
          }
        )}
        {filteredActions.map((action: z.infer<typeof SmartAction>) => {
          const actionContent = getActionContent(noteId, action.id);
          return (
            <AccordionItem
              key={action.id}
              value={action.id}
              onClick={() => {
                handleAccordionToggle(action.id);
                if (!actionContent) {
                  handleGenerateAction(action);
                }
              }}
            >
              <AccordionTrigger>
                <div className="flex items-center justify-center">
                  {actionContent ? (
                    <Box className="mr-1 h-5 w-5" />
                  ) : (
                    <Wand className="mr-1 h-5 w-5" />
                  )}
                  <span className="text-blue-600">{action.name}</span>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <ActionResultContent content={actionContent || ""} />
                <VoiceNoteToolbelt
                  disabled={hasGenerated}
                  regenerate={() => handleGenerateAction(action)}
                />
              </AccordionContent>
            </AccordionItem>
          );
        })} */}
      </Accordion>
    </div>
  );
}
