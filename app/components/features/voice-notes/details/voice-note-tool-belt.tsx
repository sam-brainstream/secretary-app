import { useCopyToClipboard } from "@uidotdev/usehooks";
import { Check, Copy, RefreshCcw, Send, Trash } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { Button } from "~/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "~/components/ui/tooltip";
import { getBackendURL } from "~/lib/dev";

import { cn } from "~/lib/utils";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import { SmartActionResult } from "~/types/smart-action-types";

type VoiceNoteToolbeltProps = {
  action?: z.infer<typeof SmartActionResult>;
  regenerate: () => void;
  disabled?: boolean;
  className?: string;
};

export function VoiceNoteToolbelt({
  action,
  regenerate,
  className,
  disabled,
}: VoiceNoteToolbeltProps) {
  // TODO: the rest of these actions

  const { voiceNote, deleteActionResult } = useVoiceNoteStore();

  const deleteActionItem = async () => {
    const actionId = action?.action_id || "";
    try {
      const response = await fetch(
        `${getBackendURL()}/note/${voiceNote?.id}/action/${actionId}/delete`,
        {
          method: "DELETE",
        }
      );
      if (!response.ok) {
        throw new Error(`Failed to delete action item: ${response.statusText}`);
      }
      console.log("Action item deleted successfully");
      deleteActionResult(actionId);
    } catch (error) {
      console.error("Error deleting action item:", error);
    }
  };

  const items = [
    {
      tooltip: "Copy",
      icon: Copy,
      action: () => {
        if (!disabled && action) {
          copyToClipboard(action.content);
        }
      },
    },
    {
      tooltip: "Delete",
      icon: Trash,
      action: deleteActionItem,
    },
    {
      tooltip: "Send",
      icon: Send,
      action: () => {},
    },
    // {
    //   tooltip: "Regenerate",
    //   icon: RefreshCcw,
    //   action: () => regenerate(),
    // },
  ];

  const [clickedIndex, setClickedIndex] = useState<number | null>(null);
  const [copiedText, copyToClipboard] = useCopyToClipboard();
  const example = "example";

  const handleClick = (index: number) => {
    setClickedIndex(index);
    setTimeout(() => {
      setClickedIndex(null);
    }, 750);
  };

  return (
    <TooltipProvider delayDuration={100}>
      <div className={cn("flex flex-row gap-2 justify-end", className)}>
        {items.map((item, index) => {
          return (
            <Tooltip key={item.tooltip}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={disabled}
                  onClick={() => {
                    handleClick(index);
                    item.action();
                  }}
                >
                  {clickedIndex === index ? <Check /> : <item.icon />}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{item.tooltip}</p>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </TooltipProvider>
  );
}
