import { sortBy } from "lodash";
import { z } from "zod";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion";
import { SmartAction, SmartActionResult } from "~/types/smart-action-types";
import { ActionResultToolbelt } from "./action-result-toolbelt";

import { Box, Wand } from "lucide-react";
import { useEffect, useState } from "react";

import { useMutation, useQueries } from "@tanstack/react-query";
import { executeAction } from "~/services/backend/action-item-service";
import { deleteActionFromNote } from "~/services/backend/note-service";
import { getAllSmartActions } from "~/services/backend/smart-action-service";
import { getUserPromptIds } from "~/services/backend/user-service";
import useActionItemsStore from "~/stores/use-action-items-store";
import { useAuth } from "~/stores/use-auth";
import { useLocalResultsStore } from "~/stores/use-local-results-store"; // Import the store
import ActionItemsTable from "../../../actions/action-items-table";
import ActionResultContent from "./action-result-content";
import NoPromptsSelected from "./no-prompts-selected";
import SmartActionItem from "./smart-action-item";

type ActionAccordionListProps = {
  actionResults: z.infer<typeof SmartActionResult>[];
  noteId: string;
};

export default function ActionAccordionList({
  actionResults,
  noteId,
}: ActionAccordionListProps) {
  const { userId, accessToken } = useAuth();

  const [hasGenerated, setHasGenerated] = useState(false);
  const [allActions, setAllActions] = useState<z.infer<typeof SmartAction>[]>(
    []
  );
  const [userPromptIds, setUserPromptIds] = useState<string[]>([]);
  const [openItemId, setOpenItemId] = useState<string | null>(null);

  const results = useQueries({
    queries: [
      {
        queryKey: ["userPromptIds", userId, accessToken],
        queryFn: () => getUserPromptIds(userId, accessToken),
        enabled: !!accessToken && !!userId,
        refetchOnWindowFocus: false,
      },
      {
        queryKey: ["allSmartActions", userId, accessToken],
        queryFn: () => getAllSmartActions(accessToken),
        enabled: !!accessToken && !!userId,
        staleTime: Infinity,
        refetchOnWindowFocus: false,
      },
    ],
  });

  const handleAccordionToggle = (id: string) => {
    setOpenItemId((prevId) => (prevId === id ? null : id));
    // TODO: is this really neccessary?
  };

  useEffect(() => {
    function setActionStates() {
      const [userPromptIdsResult, allActionsResult] = results;
      if (userPromptIdsResult.data) {
        setUserPromptIds(userPromptIdsResult.data);
      }
      if (allActionsResult.data) {
        setAllActions(allActionsResult.data);
      }
    }
    setActionStates();
  }, [results]);

  // Create a set of action IDs that have already been used in the action results.
  const usedActionIds = new Set(actionResults.map((a) => a.action_id));

  // Filter all actions to find those that are not used and are included in the user's prompt IDs.
  // Then, sort these actions alphabetically by their name in a case-insensitive manner.
  const unusedActions = sortBy(
    allActions.filter(
      (action) =>
        !usedActionIds.has(action.id) && userPromptIds.includes(action.id)
    ),
    [(action) => action.name.toLowerCase()]
  );

  // Sort actions that have already been run before alphabetically by their action name
  // in a case-insensitive manner.
  const pastActionResults = sortBy(actionResults, [
    (result) => result.action_name.toLowerCase(),
  ]);

  // If there are no generated actions and no prompts selected
  if (usedActionIds.size + userPromptIds.length === 0) {
    return <NoPromptsSelected />;
  }

  return (
    <div className="overflow-y-scroll pb-96">
      <Accordion type="multiple" className="w-full">
        {pastActionResults.map((action: z.infer<typeof SmartActionResult>) => {
          return (
            <AccordionItem value={action.id} key={action.action_id}>
              <AccordionTrigger>
                <div className="flex items-center justify-center">
                  <Box className="mr-1 h-5 w-5" />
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
                <ActionResultToolbelt
                  noteId={noteId}
                  action={action}
                  content={action.content}
                />
              </AccordionContent>
            </AccordionItem>
          );
        })}
        {unusedActions.map((action: z.infer<typeof SmartAction>) => {
          return <SmartActionItem action={action} noteId={noteId} dormant />;
        })}
      </Accordion>
    </div>
  );
}
