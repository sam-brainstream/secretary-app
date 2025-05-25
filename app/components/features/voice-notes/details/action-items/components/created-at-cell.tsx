import { Clock } from "lucide-react";
import { cn, getCompactDatetime } from "~/lib/utils";
import { TableCell } from "~/components/ui/table";

interface CreatedAtCellProps {
  date: Date | undefined;
  isCompleted: boolean;
}

/**
 * Component for the created at date cell in an action item row
 */
export function CreatedAtCell({ date, isCompleted }: CreatedAtCellProps) {
  return (
    <TableCell className="p-3">
      <div
        className={cn(
          "flex items-center gap-1 text-gray-500",
          isCompleted && "opacity-70"
        )}
      >
        <Clock className="size-3 flex-shrink-0" />
        <span className="text-sm">
          {date && getCompactDatetime(date)}
        </span>
      </div>
    </TableCell>
  );
}
