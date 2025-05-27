import { ExternalLink } from "lucide-react";
import { cn } from "~/lib/utils";
import { TableCell } from "~/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "~/components/ui/tooltip";

interface NoteCellProps {
  voiceNoteTitle: string;
  isCompleted: boolean;
  onNoteClick: () => void;
}

/**
 * Component for the note cell in an action item row - compact version
 */
export function NoteCell({
  voiceNoteTitle,
  isCompleted,
  onNoteClick,
}: NoteCellProps) {
  return (
    <TableCell
      className="p-2 w-[80px] cursor-pointer"
      onClick={() => !isCompleted && onNoteClick()}
    >
      <div
        className={cn(
          "flex items-center justify-center",
          !isCompleted &&
            "cursor-pointer hover:text-blue-600  transition-colors",
          isCompleted && "text-gray-500"
        )}
      >
        {voiceNoteTitle}
        <ExternalLink
          className={cn(
            "size-4 ml-1",
            !isCompleted ? "text-blue-500" : "text-gray-400"
          )}
        />
      </div>
    </TableCell>
  );
}
