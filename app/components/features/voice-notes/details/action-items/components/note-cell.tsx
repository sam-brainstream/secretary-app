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
      className={cn(
        "p-2 w-[80px] cursor-pointer",
        !isCompleted && "cursor-pointer hover:text-blue-600 hover:underline",
        isCompleted && "text-gray-500"
      )}
      onClick={() => !isCompleted && onNoteClick()}
    >
      <div className={cn("flex px-2")}>{voiceNoteTitle}</div>
    </TableCell>
  );
}
