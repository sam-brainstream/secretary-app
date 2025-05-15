import { Box } from "lucide-react";
import ActionItemsTable from "~/components/features/actions/action-items-table";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion";
import ActionResultContent from "./smart-action-result-content";
import { ActionResultToolbelt } from "./action-result-toolbelt";
import type { z } from "zod";
import type {
  SmartAction,
  SmartActionResult,
} from "~/types/smart-action-types";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import useActionItemsStore from "~/stores/use-action-items-store";
import { deleteActionFromNote } from "~/services/backend/note-service";
import { useAuth } from "~/stores/use-auth";
import { useLocalResultsStore } from "~/stores/use-local-results-store";
import { useState } from "react";
import { executeAction } from "~/services/backend/smart-action-service";

interface ActionResultProps {
  actionResult?: z.infer<typeof SmartActionResult>;
  smartAction: z.infer<typeof SmartAction>;
  noteId: string;
  variant: "generated" | "live";
}

export default function ActionResult({
  actionResult,
  smartAction,
  noteId,
  variant = "generated",
}: ActionResultProps) {
  const queryClient = useQueryClient();

  const { accessToken } = useAuth();
  const { setActionContent, getActionContent } = useLocalResultsStore();
  const { getActionItemsByVoiceNoteId } = useActionItemsStore();

  const [hasGenerated, setHasGenerated] = useState(variant === "generated");

  const executeMutation = executeAction(
    noteId,
    accessToken || "",
    setActionContent,
    setHasGenerated
  );

  const handleGenerateAction = (action: z.infer<typeof SmartAction>) => {
    executeMutation.mutate(action, {
      onSuccess: () => {
        console.log(`Action ${action.name} generated successfully.`);
      },
    });
  };

  // leave off point: fixing action-accordion-lists crazy complexity by
  // making an ActionResult component, trying to restore generation
  const handleResultClick = () => {
    if (variant === "live") {
      handleGenerateAction();
    }
  };

  const allSmartActions: z.infer<typeof SmartAction>[] =
    queryClient.getQueryData(["allSmartActions"]) || [];

  return (
    <AccordionItem
      value={smartAction.id}
      key={smartAction.id}
      onClick={handleResultClick}
    >
      <AccordionTrigger>
        <div className="flex items-center justify-center">
          <Box className="mr-1 h-5 w-5" />
          <span className="text-red-800">{smartAction.name}</span>
        </div>
      </AccordionTrigger>
      <AccordionContent>
        {smartAction.name === "Action Items" &&
        actionResult.content.charAt(0) === "|" ? (
          <ActionItemsTable
            compact
            items={getActionItemsByVoiceNoteId(noteId)}
          />
        ) : (
          <ActionResultContent content={actionResult.content} />
        )}
        <ActionResultToolbelt
          noteId={noteId}
          actionId={actionResult.action_id}
          content={actionResult.content}
        />
      </AccordionContent>
    </AccordionItem>
  );
}
