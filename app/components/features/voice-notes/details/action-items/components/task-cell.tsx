import { Edit2, Save } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "~/lib/utils";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { TableCell } from "~/components/ui/table";
import { toast } from "sonner";

interface TaskCellProps {
  task: string;
  isCompleted: boolean;
  onTaskChange: (task: string) => void;
  compact?: boolean;
}

/**
 * Component for the task cell in an action item row
 */
export function TaskCell({ task, isCompleted, onTaskChange, compact = false }: TaskCellProps) {
  const [isTaskEditing, setIsTaskEditing] = useState(false);
  const [editedTask, setEditedTask] = useState(task);
  const taskRef = useRef<HTMLDivElement>(null);

  // Handle outside clicks to save edits
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isTaskEditing &&
        taskRef.current &&
        !taskRef.current.contains(event.target as Node)
      ) {
        saveTaskEdit();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isTaskEditing, editedTask]);

  // Handle task edit
  const startTaskEdit = () => {
    if (isCompleted) return;
    setIsTaskEditing(true);
  };

  const saveTaskEdit = () => {
    setIsTaskEditing(false);
    if (editedTask !== task) {
      onTaskChange(editedTask);
      toast("Task updated", {
        description: "Your changes have been saved.",
        duration: 2000,
      });
    }
  };

  // Handle key presses in editable fields
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      saveTaskEdit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      setEditedTask(task);
      setIsTaskEditing(false);
    }
  };

  return (
    <TableCell
      className={cn(
        compact ? "p-2" : "p-3",
        isCompleted && "text-gray-500",
        isTaskEditing && "p-0"
      )}
    >
      {isTaskEditing ? (
        <div className="p-2" ref={taskRef}>
          <Input
            value={editedTask}
            onChange={(e) => setEditedTask(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
            className="w-full"
          />
          <div className="flex items-center gap-1 mt-1">
            <Button
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={saveTaskEdit}
            >
              <Save className="size-3 mr-1" />
              Save
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => {
                setEditedTask(task);
                setIsTaskEditing(false);
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div
          className={cn(
            "flex items-center group/task",
            !isCompleted && "cursor-pointer"
          )}
          onClick={() => !isCompleted && startTaskEdit()}
        >
          <div className={cn("flex-1", isCompleted && "line-through")}>
            {task}
          </div>
          {!isCompleted && (
            <Button
              variant="ghost"
              size="sm"
              className="p-1 ml-1 opacity-0 group-hover/task:opacity-100 transition-opacity"
              onClick={(e) => {
                e.stopPropagation();
                startTaskEdit();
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
