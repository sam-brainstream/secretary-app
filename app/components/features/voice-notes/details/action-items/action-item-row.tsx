import { z } from "zod";
import { ActionItem, ActionItemStatus } from "~/types/action-item-types";
import { Checkbox } from "~/components/ui/checkbox";
import { cn, formatDateToDayMonth, getCompactDatetime } from "~/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import { Calendar as CalendarIcon, Trash } from "lucide-react";
import { Calendar } from "~/components/ui/calendar";
import StatusBadge from "~/components/features/actions/status-badge";
import { Button } from "~/components/ui/button";
import useActionItemsStore from "~/stores/use-action-items-store";
import { getBackendURL } from "~/lib/dev";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "~/stores/use-auth";
import {
  deleteActionItem,
  updateActionItemField,
} from "~/services/backend/action-item-service";

/**
 * Props for the ActionItemRow component.
 */
interface ActionItemRowProps {
  actionItem: z.infer<typeof ActionItem>;
  compact: boolean;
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
}: ActionItemRowProps) {
  const { accessToken } = useAuth();
  // State to manage the Calendar popover open status
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  // State to manage the row's due date
  const [date, setDate] = useState<Date | undefined>(
    new Date(actionItem.due_date)
  );

  // Hook to update action items on change
  const { updateActionItem, removeActionItem } = useActionItemsStore();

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
   * Toggles the completion status of the action item.
   */
  const handleToggleComplete = async () => {
    const newCompletedStatus = !actionItem.completed;
    updateActionItem(actionItem.id, { completed: newCompletedStatus });
    saveChanges({ completed: newCompletedStatus });

    // Determine the new status based on completion
    let newStatus = newCompletedStatus ? "completed" : "in_progress";
    handleStatusChange(newStatus);
    saveChanges({ status: newStatus });
  };

  const handleDeleteRow = async () => {
    removeActionItem(actionItem.id);
    // Perform the mutation
    deleteMutation.mutate(actionItem.id, {
      // Rollback function in case of an error
      onError: () => {
        // Revert the local state change if the mutation fails
        updateActionItem(actionItem.id, actionItem);
      },
    });
  };

  /**
   * Updates the assigned person for the action item.
   *
   * @param {string} newName - The new name to assign.
   */
  const handleAssignedChange = async (newName: string) => {
    updateActionItem(actionItem.id, { assigned_to: newName });
    saveChanges({ assigned_to: newName });
  };

  /**
   * Updates the due date for the action item.
   *
   * @param {Date} newDate - The new due date.
   */
  const handleDueDateChange = async (newDate: Date) => {
    const updatedDueDate = newDate.toISOString();
    updateActionItem(actionItem.id, { due_date: updatedDueDate });
    saveChanges({ due_date: newDate });
    setDate(newDate);
    setIsPopoverOpen(false);
  };

  /**
   * Updates the task content for the action item.
   *
   * @param {string} task - The new task content.
   */
  const handleTaskChange = async (task: string) => {
    const updatedContent = { content: task };
    updateActionItem(actionItem.id, updatedContent);
    saveChanges(updatedContent);
  };

  /**
   * Updates the status of the action item.
   *
   * @param {string} newStatus - The new status.
   */
  const handleStatusChange = async (
    newStatus: z.infer<typeof ActionItemStatus> | string
  ) => {
    const updatedStatus = { status: newStatus };
    updateActionItem(actionItem.id, updatedStatus);
    saveChanges(updatedStatus);
  };

  // Assume initialActionItem is set when the component mounts or when the action item is fetched
  const initialActionItem = { ...actionItem };

  /**
   * Checks if there are any changes between the current and initial state.
   *
   * @param {Record<string, any>} changes - The changes to check.
   * @returns {boolean} - True if there are changes, false otherwise.
   */
  const hasChanges = async (changes: Record<string, any>): Promise<boolean> => {
    return Object.keys(changes).some(
      (key) => changes[key] !== (initialActionItem as any)[key]
    );
  };

  const updateMutation = useMutation({
    mutationFn: (changes: Record<string, any>) =>
      updateActionItemField(actionItem.id, changes, accessToken),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteActionItem(id, accessToken),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["actionItems"] });
    },
  });

  /**
   * Saves changes to the backend if there are any.
   *
   * @param {Record<string, any>} changes - The changes to save.
   */
  const saveChanges = async (changes: Record<string, any>) => {
    const didChange = await hasChanges(changes);
    if (didChange) {
      console.log("Changes:", changes);
      updateMutation.mutate(changes);
    } else {
      console.log("No changes detected, not saving.");
    }
  };

  return (
    <tr
      key={actionItem.id}
      className="border hover:bg-neutral-50 flex flex-col md:table-row"
    >
      {/* Checkbox cell */}
      <td
        className="flex items-center justify-between md:justify-center space-x-2 p-4"
        aria-label="checkbox"
      >
        <Checkbox
          checked={actionItem.completed}
          onClick={handleToggleComplete}
          className="h-6 w-6 cursor-pointer ml-4"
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
        className={cn(
          actionItem.completed && "text-neutral-400",
          "h-[70px] p-4"
        )}
      >
        <div
          contentEditable={!actionItem.completed}
          suppressContentEditableWarning
          className="outline-0 w-[400px]"
          onBlur={(e) =>
            !actionItem.completed && handleTaskChange(e.target.innerText)
          }
        >
          {actionItem.content}
        </div>
      </td>
      {/* Due date cell */}
      <td aria-label="due date" className="w-32">
        <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
          <PopoverTrigger asChild disabled={actionItem.completed}>
            <div
              className={cn(
                "text-left flex items-center align-center w-32",
                actionItem.completed ? "" : "cursor-pointer hover:underline"
              )}
            >
              <CalendarIcon className="size-5 mr-2" />
              {actionItem.due_date
                ? formatDateToDayMonth(actionItem.due_date)
                : "Set Due Date"}
            </div>
          </PopoverTrigger>
          <PopoverContent className="bg-white">
            <Calendar
              className="bg-white"
              onDayClick={(e) =>
                !actionItem.completed && handleDueDateChange(e)
              }
              selected={date}
            />
          </PopoverContent>
        </Popover>
      </td>
      {/* Assigned cell */}
      <td aria-label="assigned">
        <div
          className="w-48"
          onBlur={(e) =>
            !actionItem.completed && handleAssignedChange(e.target.innerText)
          }
          contentEditable={!actionItem.completed}
        >
          {actionItem.assigned_to}
        </div>
      </td>
      {/* Status cell */}
      <td aria-label="status">
        <div className="w-32">
          <StatusBadge
            onChange={(val) => !actionItem.completed && handleStatusChange(val)}
            value={actionItem.status}
            disabled={actionItem.completed}
          />
        </div>
      </td>
      {!compact && (
        <>
          {/* Note cell */}
          <td aria-label="note" className="w-full md:w-40">
            <div
              // TODO: disabled until pagination is figured out
              className="truncate w-36 hover:underline hover:cursor-pointer"
              onClick={() => !actionItem.completed && handleNoteNavigation()}
            >
              {actionItem.voice_note_title}
            </div>
          </td>
          {/* Created at cell */}
          <td aria-label="created at" className="w-full">
            {getCompactDatetime(actionItem.created_at)}
          </td>
        </>
      )}
    </tr>
  );
}
