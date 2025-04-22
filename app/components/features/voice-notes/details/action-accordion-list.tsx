import { sortBy } from "lodash";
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
import { useEffect, useState } from "react";

import { useLocalResultsStore } from "~/stores/use-local-results-store"; // Import the store
import ActionResultContent from "./action-result-content";
import ActionItemsTable from "../../actions/action-items-table";
import useActionItemsStore from "~/stores/use-action-items-store";
import { useMutation, useQueries } from "@tanstack/react-query";
import { getUserPromptIds } from "~/services/backend/user-service";
import { useAuth } from "~/stores/use-auth";
import { getAllSmartActions } from "~/services/backend/smart-action-service";
import { executeAction } from "~/services/backend/note-service";
import { Link, useNavigate } from "react-router";

type ActionAccordionListProps = {
  actionResults: z.infer<typeof SmartActionResult>[];
  noteId: string;
};

export default function ActionAccordionList({
  actionResults,
  noteId,
}: ActionAccordionListProps) {
  const { userId, accessToken } = useAuth();
  const [allActions, setAllActions] = useState<z.infer<typeof SmartAction>[]>(
    []
  );
  const [userPromptIds, setUserPromptIds] = useState<string[]>([]);

  const navigate = useNavigate();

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

  useEffect(() => {
    setUserPromptIds(results[0].data || []);
  }, [results[0]]);

  useEffect(() => {
    setAllActions(results[1].data || []);
  }, [results[1]]);

  const { setActionContent, getActionContent } = useLocalResultsStore();
  const { getActionItemsByVoiceNoteId } = useActionItemsStore();
  const [hasGenerated, setHasGenerated] = useState(false);

  // Create a set of action IDs that have already been used in the action results.
  const usedActionIds = new Set(actionResults.map((a) => a.action_id));

  // Filter all actions to find those that are not used and are included in the user's prompt IDs.
  // Then, sort these actions alphabetically by their name in a case-insensitive manner.
  const usedActions = sortBy(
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

  const mutation = executeAction(
    noteId,
    accessToken || "",
    setActionContent,
    setHasGenerated
  );

  const handleGenerateAction = (action: z.infer<typeof SmartAction>) => {
    mutation.mutate(action, {
      onSuccess: () => {
        console.log(`Action ${action.name} generated successfully.`);
      },
    });
  };

  const [openItemId, setOpenItemId] = useState<string | null>(null);

  const handleAccordionToggle = (id: string) => {
    setOpenItemId((prevId) => (prevId === id ? null : id));
  };

  if (usedActionIds.size + userPromptIds.length === 0) {
    return (
      <div className="text-sm mt-2">
        🌱 No prompts selected.{" "}
        <Link className="text-blue-500 hover:underline" to={"/prompts"}>
          Click here to add them.
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-y-scroll pb-96">
      <Accordion type="multiple" className="w-full">
        {pastActionResults.map((action: z.infer<typeof SmartActionResult>) => {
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
        })}
        {usedActions.map((action: z.infer<typeof SmartAction>) => {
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
        })}
      </Accordion>
    </div>
  );
}
