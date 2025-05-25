import { ExternalLink } from "lucide-react";
import { cn } from "~/lib/utils";
import { TableCell } from "~/components/ui/table";

interface NoteCellProps {
  voiceNoteTitle: string;
  isCompleted: boolean;
  onNoteClick: () => void;
}

/**
 * Component for the note cell in an action item row
 */
export function NoteCell({ voiceNoteTitle, isCompleted, onNoteClick }: NoteCellProps) {
  return (
    <TableCell className="p-3">
      <div
        className={cn(
          "flex items-center gap-1",
          !isCompleted &&
            "cursor-pointer hover:text-blue-600 transition-colors group/note",
          isCompleted && "text-gray-500"
        )}
        onClick={() => !isCompleted && onNoteClick()}
      >
        <span className="truncate">{voiceNoteTitle}</span>
        {!isCompleted && (
          <ExternalLink className="size-3 opacity-0 group-hover/note:opacity-100 transition-opacity" />
        )}
      </div>
    </TableCell>
  );
}
