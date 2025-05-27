import { Edit2, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { TableCell } from "~/components/ui/table";

interface AssignedCellProps {
  assignedTo: string | null;
  isCompleted: boolean;
  onAssignedChange: (name: string) => void;
  compact?: boolean;
}

/**
 * Component for the assigned person cell in an action item row
 */
export function AssignedCell({ assignedTo, isCompleted, onAssignedChange, compact = false }: AssignedCellProps) {
  const [isAssignedEditing, setIsAssignedEditing] = useState(false);
  const [editedAssigned, setEditedAssigned] = useState(assignedTo || "");
  const assignedRef = useRef<HTMLInputElement>(null);

  // Handle outside clicks to save edits
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isAssignedEditing &&
        assignedRef.current &&
        !assignedRef.current.contains(event.target as Node)
      ) {
        saveAssignedEdit();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isAssignedEditing, editedAssigned]);

  // Handle assigned edit
  const startAssignedEdit = () => {
    if (isCompleted) return;
    setIsAssignedEditing(true);
  };

  const saveAssignedEdit = () => {
    setIsAssignedEditing(false);
    if (editedAssigned !== assignedTo) {
      onAssignedChange(editedAssigned);
    }
  };

  // Handle key presses in editable fields
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      saveAssignedEdit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      setEditedAssigned(assignedTo || "");
      setIsAssignedEditing(false);
    }
  };

  return (
    <TableCell className={cn(compact ? "p-2" : "p-3")}>
      {isAssignedEditing ? (
        <div ref={assignedRef as React.RefObject<HTMLDivElement>}>
          <Input
            value={editedAssigned}
            onChange={(e) => setEditedAssigned(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
            className="w-full"
            placeholder="Assign to..."
          />
        </div>
      ) : (
        <div
          className={cn(
            "flex items-center gap-1 group/assigned",
            !isCompleted &&
              "cursor-pointer hover:text-amber-600 transition-colors",
            isCompleted && "text-gray-500"
          )}
          onClick={() => !isCompleted && startAssignedEdit()}
        >
          <User className="size-4 flex-shrink-0" />
          <span className="truncate">{assignedTo || "Unassigned"}</span>
          {!isCompleted && (
            <Button
              variant="ghost"
              size="sm"
              className="p-1 ml-auto opacity-0 group-hover/assigned:opacity-100 transition-opacity"
              onClick={(e) => {
                e.stopPropagation();
                startAssignedEdit();
              }}
            >
              <Edit2 className="size-3 text-gray-500" />
            </Button>
          )}
        </div>
      )}
    </TableCell>
  );
}
