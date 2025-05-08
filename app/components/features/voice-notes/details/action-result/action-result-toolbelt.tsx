import { useMutation } from "@tanstack/react-query";
import { Check, Copy, Send, Trash } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { Button } from "~/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "~/components/ui/tooltip";

import { cn } from "~/lib/utils";
import { deleteActionFromNote } from "~/services/backend/note-service";
import { useAuth } from "~/stores/use-auth";
import { useLocalResultsStore } from "~/stores/use-local-results-store";

type ActionResultToolbeltProps = {
  actionId: string;
  content?: string;
  noteId: string;
  disabled?: boolean;
  className?: string;
  setHasGenerated?: (val: boolean) => void;
};

// we need action content and id. that's it.

export function ActionResultToolbelt({
  actionId,
  noteId,
  className,
  disabled,
  setHasGenerated,
}: ActionResultToolbeltProps) {
  // TODO: the rest of these actions

  const { setActionContent, getActionContent } = useLocalResultsStore();
  const { accessToken } = useAuth();
  let content = getActionContent(noteId, actionId);

  const deleteMutation = useMutation({
    mutationFn: (smartActionId: string) =>
      deleteActionFromNote(noteId, smartActionId, accessToken),
    onSuccess: () => {
      console.log("Action item deleted successfully.");
      setHasGenerated && setHasGenerated(false);
    },
    onError: (error) => {
      console.error("Error deleting action item:", error);
    },
  });

  const handleDeleteActionResult = (smartActionId: string) => {
    // leave off may 2nd: trying to delete an already generated result
    setActionContent(noteId, smartActionId, "");
    deleteMutation.mutate(smartActionId, {
      onSuccess: () => {
        console.log("Deleted item and collapsed accordion.");
      },
    });
  };

  const items = [
    {
      tooltip: "Copy",
      icon: Copy,
      action: () => {
        if (!disabled && content) {
          navigator.clipboard.writeText(content);
        }
      },
    },
    {
      tooltip: "Delete",
      icon: Trash,
      action: () => handleDeleteActionResult(actionId),
    },
    {
      tooltip: "Send",
      icon: Send,
      action: () => {},
    },
    // {
    //   tooltip: "Regenerate",
    //   icon: RefreshCcw,
    //   action: () => handleRegenerate(),
    // },
  ];

  const [clickedIndex, setClickedIndex] = useState<number | null>(null);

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
