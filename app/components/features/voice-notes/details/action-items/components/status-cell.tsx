import { z } from "zod";
import { TableCell } from "~/components/ui/table";
import StatusBadge from "~/components/features/actions/status-badge";
import { ActionItemStatus } from "~/types/action-item-types";

interface StatusCellProps {
  status: z.infer<typeof ActionItemStatus>;
  isCompleted: boolean;
  onStatusChange: (status: string) => void;
}

/**
 * Component for the status cell in an action item row
 */
export function StatusCell({ status, isCompleted, onStatusChange }: StatusCellProps) {
  return (
    <TableCell className="p-3">
      <StatusBadge
        onChange={(val) => {
          if (!isCompleted && typeof val === "string") {
            onStatusChange(val);
          }
        }}
        value={status}
        disabled={isCompleted}
      />
    </TableCell>
  );
}
