import { Calendar as CalendarIcon } from "lucide-react";
import { useState } from "react";
import { cn, formatDateToDayMonth } from "~/lib/utils";
import { Calendar } from "~/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import { TableCell } from "~/components/ui/table";

interface DueDateCellProps {
  dueDate: Date | undefined;
  isCompleted: boolean;
  onDueDateChange: (date: Date) => void;
  compact?: boolean;
}

/**
 * Component for the due date cell in an action item row
 */
export function DueDateCell({
  dueDate,
  isCompleted,
  onDueDateChange,
  compact = false,
}: DueDateCellProps) {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  console.log(dueDate);
  return (
    <TableCell className={cn(compact ? "p-2" : "p-3")}>
      <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
        <PopoverTrigger asChild disabled={isCompleted}>
          <div
            className={cn(
              "flex items-center gap-1 w-full",
              !isCompleted &&
                "cursor-pointer hover:text-amber-700 transition-colors",
              isCompleted && "text-gray-500"
            )}
          >
            <CalendarIcon className="size-4 flex-shrink-0" />
            <span className="truncate">
              {dueDate &&
              !isNaN(dueDate.getTime()) &&
              dueDate.getFullYear() > 2000
                ? formatDateToDayMonth(dueDate)
                : ""}
            </span>
          </div>
        </PopoverTrigger>
        <PopoverContent className="p-0 bg-white">
          <Calendar
            className="rounded-md border-0"
            disabled={isCompleted}
            onDayClick={(e) => onDueDateChange(e)}
            selected={dueDate}
            initialFocus
          />
        </PopoverContent>
      </Popover>
    </TableCell>
  );
}
