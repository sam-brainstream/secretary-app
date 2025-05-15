import { sortBy } from "lodash";
import { z } from "zod";
import { Accordion } from "~/components/ui/accordion";
import { SmartAction, SmartActionResult } from "~/types/smart-action-types";

import { useEffect, useState } from "react";

import { useQueries } from "@tanstack/react-query";
import { getAllSmartActions } from "~/services/backend/smart-action-service";
import { getUserPromptIds } from "~/services/backend/user-service";
import { useAuth } from "~/stores/use-auth";
import NoPromptsSelected from "./no-prompts-selected";
import SmartActionRow from "./smart-action-row";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import { Collapsible } from "~/components/ui/collapsible";

type ActionAccordionListProps = {
  actionResults: z.infer<typeof SmartActionResult>[];
  noteId: string;
};

export default function ActionAccordionList({
  actionResults,
  noteId,
}: ActionAccordionListProps) {
  const { userId, accessToken } = useAuth();

  const { voiceNote } = useVoiceNoteStore();

  const [hasGenerated, setHasGenerated] = useState(false);
  const [allActions, setAllActions] = useState<z.infer<typeof SmartAction>[]>(
    []
  );
  const [userPromptIds, setUserPromptIds] = useState<string[]>([]);
  const [openItemId, setOpenItemId] = useState<string | null>(null);
  const [openRows, setOpenRows] = useState<string[]>([]);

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

  const handleToggleRow = (value: string) => {
    if (openRows.includes(value)) {
      setOpenRows(openRows.filter((row) => row !== value));
    } else {
      setOpenRows([...openRows, value]);
    }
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
      <Accordion type="multiple" className="w-full" value={openRows}>
        {voiceNote?.action_results.map(
          (result: z.infer<typeof SmartActionResult>) => (
            <SmartActionRow
              key={result.id}
              actionId={result.action_id}
              actionResultId={result.id}
              content={result.content}
              value={result.id}
              handleToggleRow={handleToggleRow}
            />
          )
        )}
        {unusedActions.map((action: z.infer<typeof SmartAction>) => (
          <SmartActionRow
            key={`${noteId}-${action.id}`}
            actionId={action.id}
            value={`${noteId}-${action.id}`}
            handleToggleRow={handleToggleRow}
          />
        ))}
      </Accordion>
    </div>
  );
}
