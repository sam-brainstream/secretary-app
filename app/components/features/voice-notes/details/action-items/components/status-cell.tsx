import { z } from "zod";
import { TableCell } from "~/components/ui/table";
import StatusBadge from "~/components/features/actions/status-badge";
import { ActionItemStatus } from "~/types/action-item-types";
import { cn } from "~/lib/utils";

interface StatusCellProps {
  status: z.infer<typeof ActionItemStatus>;
  isCompleted: boolean;
  onStatusChange: (status: string) => void;
  compact?: boolean;
}

/**
 * Component for the status cell in an action item row
 */
export function StatusCell({ status, isCompleted, onStatusChange, compact = false }: StatusCellProps) {
  return (
    <TableCell className={cn(compact ? "p-2" : "p-3")}>
      <StatusBadge
        onChange={(val) => {
          if (!isCompleted && typeof val === "string") {
            onStatusChange(val);
          }
        }}
        value={status}
        disabled={isCompleted}
        className={compact ? "text-xs" : ""}
      />
    </TableCell>
  );
}
