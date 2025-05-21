import { Box, Wand } from "lucide-react";
import type { z } from "zod";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion";
import ActionResultContent from "./smart-action-result-content";
import { ActionResultToolbelt } from "./action-result-toolbelt";
import { useLocalResultsStore } from "~/stores/use-local-results-store";
import { useAuth } from "~/stores/use-auth";
import { useState } from "react";
import { executeAction } from "~/services/backend/smart-action-service";
import { SmartAction } from "~/types/smart-action-types";

interface SmartActionItemProps {
  action: z.infer<typeof SmartAction>;
  noteId: string;
  dormant?: boolean;
  onClick?: () => void;
}

export default function SmartActionItem({
  action,
  noteId,
  dormant = false,
  onClick,
}: SmartActionItemProps) {
  // let content = getAc(noteId, action.id);
  const { getActionContent } = useLocalResultsStore();
  let content = getActionContent(noteId, action.id);
  const { accessToken } = useAuth();
  const [rowContent, setRowContent] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(!dormant);
  const [newResultId, setNewResultId] = useState("");

  const mutation = executeAction(
    noteId,
    accessToken || "",
    setRowContent,
    setNewResultId
  );

  const handleGenerateAction = (action: z.infer<typeof SmartAction>) => {
    if (!hasGenerated && !isGenerating) {
      setIsGenerating(true);
      mutation.mutate(action, {
        onSuccess: () => {
          setIsGenerating(false);
          setHasGenerated(true);
          console.log(`Action ${action.name} generated successfully.`);
        },
      });
    }
  };

  return (
    <AccordionItem
      key={action.id}
      value={action.id}
      onClick={() => handleGenerateAction(action)}
    >
      <AccordionTrigger>
        <div className="flex items-center justify-center">
          {content ? (
            <Box className="mr-1 h-5 w-5" />
          ) : (
            <Wand className="mr-1 h-5 w-5" />
          )}
          <span className={`text-${dormant ? "red" : "blue"}-600`}>
            {action.name}
          </span>
        </div>
      </AccordionTrigger>
      <AccordionContent>
        <ActionResultContent
          setRowContent={setRowContent}
          action={action}
          content={content || ""}
        />
        <ActionResultToolbelt
          actionId={action.id}
          content={rowContent}
          noteId={noteId}
          setHasGenerated={setHasGenerated}
        />
      </AccordionContent>
    </AccordionItem>
  );
}
