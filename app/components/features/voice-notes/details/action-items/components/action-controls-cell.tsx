import { Trash } from "lucide-react";
import { cn } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { Checkbox } from "~/components/ui/checkbox";
import { TableCell } from "~/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "~/components/ui/tooltip";

interface ActionControlsCellProps {
  isCompleted: boolean;
  onCompletionChange: () => void;
  onDelete: () => Promise<void>;
}

/**
 * Component for the action controls cell (checkbox and delete button) in an action item row
 */
export function ActionControlsCell({
  isCompleted,
  onCompletionChange,
  onDelete,
}: ActionControlsCellProps) {
  return (
    <TableCell className="w-[75px] p-2">
      <div className="flex items-center gap-1">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Checkbox
                checked={isCompleted}
                onClick={onCompletionChange}
                className={cn(
                  "size-4 transition-all",
                  isCompleted ? "opacity-70" : "opacity-100"
                )}
              />
            </TooltipTrigger>
            <TooltipContent side="right">
              {isCompleted ? "Mark as incomplete" : "Mark as complete"}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                onClick={async () => await onDelete()}
                aria-label="delete"
                className="p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash className="size-4 text-gray-500 hover:text-red-500 transition-colors" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">Delete task</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </TableCell>
  );
}
