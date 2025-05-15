import { Box, Wand } from "lucide-react";
import type { z } from "zod";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion";
import type { SmartAction } from "~/types/smart-action-types";
import ActionResultContent from "./smart-action-result-content";
import { ActionResultToolbelt } from "./action-result-toolbelt";
import { useLocalResultsStore } from "~/stores/use-local-results-store";
import { useAuth } from "~/stores/use-auth";
import { useState } from "react";
import { executeAction } from "~/services/backend/smart-action-service";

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
  const { setActionContent, getActionContent } = useLocalResultsStore();
  const { accessToken } = useAuth();
  const [isGenerating, setIsGenerating] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(!dormant);

  let content = getActionContent(noteId, action.id);
  const mutation = executeAction(noteId, accessToken || "", setActionContent);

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
        <ActionResultContent action={action} content={content || ""} />
        <ActionResultToolbelt
          actionId={action.id}
          content={content}
          noteId={noteId}
          setHasGenerated={setHasGenerated}
        />
      </AccordionContent>
    </AccordionItem>
  );
}
