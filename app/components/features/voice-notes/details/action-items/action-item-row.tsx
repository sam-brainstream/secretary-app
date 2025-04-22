import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Calendar as CalendarIcon, Trash } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { z } from "zod";
import StatusBadge from "~/components/features/actions/status-badge";
import { Button } from "~/components/ui/button";
import { Calendar } from "~/components/ui/calendar";
import { Checkbox } from "~/components/ui/checkbox";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import { cn, formatDateToDayMonth, getCompactDatetime } from "~/lib/utils";
import {
  deleteActionItem,
  updateActionItemField,
} from "~/services/backend/action-item-service";
import { useAuth } from "~/stores/use-auth";
import { ActionItem, ActionItemStatus } from "~/types/action-item-types";

/**
 * Props for the ActionItemRow component.
 */
interface ActionItemRowProps {
  actionItem: z.infer<typeof ActionItem>;
  compact: boolean;
  onDelete: (id: string) => void;
}

/**
 * Renders a row for an action item with various interactive elements.
 *
 * @param {ActionItemRowProps} props - The properties for the component.
 * @returns {JSX.Element} The rendered component.
 */
export default function ActionItemRow({
  actionItem,
  compact,
  onDelete,
}: ActionItemRowProps) {
  const snapShotActionItem = { ...actionItem };
  // State to manage the Calendar popover open status
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);

  const [isCompleted, setIsCompleted] = useState(actionItem.completed);
  const [task, setTask] = useState(actionItem.content);
  // State to manage the row's due date
  const [dueDate, setDueDate] = useState<Date | undefined>(
    new Date(actionItem.due_date)
  );
  const [assignedTo, setAssignedTo] = useState(actionItem.assigned_to);
  const [status, setStatus] = useState<z.infer<typeof ActionItemStatus>>(
    actionItem.status as z.infer<typeof ActionItemStatus>
  );

  // Constants that do not need state as they will never change
  const voiceNoteTitle = actionItem.voice_note_title;
  const voiceNoteId = actionItem.voice_note_id;
  const date: Date | undefined = actionItem.created_at
    ? new Date(actionItem.created_at)
    : undefined;

  const { accessToken } = useAuth();
  const queryClient = useQueryClient();
  // Hook to navigate to other notes
  const navigate = useNavigate();

  /**
   * Navigates to the notes page.
   */
  const handleNoteNavigation = () => {
    navigate("/notes");
  };

  /**
   * Checks if there are any changes between the current and initial state.
   * This is used to only issue updates when needed.
   *
   * @param {Record<string, any>} changes - The changes to check.
   * @returns {boolean} - True if there are changes, false otherwise.
   */
  const hasChanges = async (changes: Record<string, any>): Promise<boolean> => {
    return Object.keys(changes).some(
      (key) => changes[key] !== (snapShotActionItem as any)[key]
    );
  };

  /**
   * Saves changes to the backend if there are any.
   *
   * @param {Record<string, any>} changes - The changes to save.
   */
  const saveChanges = async (changes: Record<string, any>) => {
    updateMutation.mutate(changes);
  };

  const updateMutation = useMutation({
    onMutate: (changes: Record<string, any>) => {
      console.log("Mutating with changes:", changes);
    },
    mutationFn: async (changes: Record<string, any>) => {
      console.time("updateActionItemField");
      const result = await updateActionItemField(
        actionItem.id,
        changes,
        accessToken
      );
      console.timeEnd("updateActionItemField");
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["actionItems"] });
    },
  });

  /**
   * Handles changes to the completion status.
   */
  const handleCompletionChange = () => {
    const newCompletionStatus = !isCompleted;
    saveChanges({ completed: newCompletionStatus });
    setIsCompleted(newCompletionStatus);
  };

  /**
   * Updates the assigned person for the action item.
   *
   * @param {string} newName - The new name to assign.
   */
  const handleAssignedChange = async (newName: string) => {
    setAssignedTo(newName);
    saveChanges({ assigned_to: newName });
  };

  /**
   * Updates the due date for the action item.
   *
   * @param {Date} newDate - The new due date.
   */
  const handleDueDateChange = async (newDate: Date) => {
    setDueDate(newDate);
    setIsPopoverOpen(false);
    saveChanges({ due_date: newDate });
  };

  /**
   * Updates the task content for the action item.
   *
   * @param {string} task - The new task content.
   */
  const handleTaskChange = async (task: string) => {
    setTask(task);
    saveChanges({ content: task });
  };

  /**
   * Updates the status for the action item.
   *
   * @param {string} newStatus - The new status.
   */
  const handleStatusChange = (newStatus: string) => {
    setStatus(newStatus as z.infer<typeof ActionItemStatus>);
    saveChanges({ status: newStatus });
  };

  /**
   * Deletes the row and invalidates our cache.
   *
   *
   */
  const handleDeleteRow = () => {
    onDelete(actionItem.id);
    deleteActionItem(actionItem.id, accessToken);
  };

  console.log("due date:", dueDate);

  return (
    <tr
      key={actionItem.id}
      className="border hover:bg-neutral-50 w-full table-row"
    >
      {/* Checkbox cell */}
      <td
        className="w-[10%] p-4 flex items-center justify-between space-x-2"
        aria-label="checkbox"
      >
        <Checkbox
          checked={isCompleted}
          onClick={handleCompletionChange}
          className="h-6 w-6 cursor-pointer"
        />
        <Button
          variant="ghost"
          onClick={handleDeleteRow}
          aria-label="delete"
          className="p-2 hover:bg-gray-100 rounded"
        >
          <Trash className="h-6 w-6 text-gray-600" />
        </Button>
      </td>

      {/* Task cell */}
      <td
        aria-label="task"
        className={cn(isCompleted && "text-neutral-400", "w-[25%] p-4")}
      >
        <div
          contentEditable={!actionItem.completed}
          suppressContentEditableWarning
          className="outline-0 w-full px-2"
          onBlur={(e) =>
            !actionItem.completed && handleTaskChange(e.target.innerText)
          }
        >
          {task}
        </div>
      </td>

      {/* Due date cell */}
      <td aria-label="due date" className="w-[15%] px-2">
        <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
          <PopoverTrigger asChild disabled={actionItem.completed}>
            <div
              className={cn(
                "text-left flex items-center w-full",
                actionItem.completed ? "" : "cursor-pointer hover:underline"
              )}
            >
              <CalendarIcon className="size-5 mr-2" />
              {dueDate && !isNaN(dueDate.getTime())
                ? formatDateToDayMonth(dueDate)
                : "Set Due Date"}
            </div>
          </PopoverTrigger>
          <PopoverContent className="bg-white">
            <Calendar
              className="bg-white"
              disabled={actionItem.completed}
              onDayClick={(e) => handleDueDateChange(e)}
              selected={dueDate}
            />
          </PopoverContent>
        </Popover>
      </td>

      {/* Assigned cell */}
      <td aria-label="assigned" className="w-[15%] px-2">
        <div
          className="w-full"
          onBlur={(e) =>
            !actionItem.completed && handleAssignedChange(e.target.innerText)
          }
          contentEditable={!actionItem.completed}
        >
          {assignedTo}
        </div>
      </td>

      {/* Status cell */}
      <td aria-label="status" className="w-[10%] px-2">
        <div className="w-full">
          <StatusBadge
            onChange={(val) => {
              if (!actionItem.completed && typeof val === "string") {
                handleStatusChange(val);
              }
            }}
            value={status}
            disabled={isCompleted}
          />
        </div>
      </td>

      {!compact && (
        <>
          {/* Note cell */}
          <td aria-label="note" className="w-[15%] px-2">
            <div
              className="truncate w-full hover:underline hover:cursor-pointer"
              onClick={() => !actionItem.completed && handleNoteNavigation()}
            >
              {voiceNoteTitle}
            </div>
          </td>

          {/* Created at cell */}
          <td aria-label="created at" className="w-[10%] px-2">
            {date && getCompactDatetime(date)}
          </td>
        </>
      )}
    </tr>
  );
}
