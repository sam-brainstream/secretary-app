import { z } from "zod";
import { ActionItem, ActionItemStatus } from "~/types/action-item-types";
import { Checkbox } from "~/components/ui/checkbox";
import { cn, formatDateToDayMonth, getCompactDatetime } from "~/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "~/components/ui/popover";
import { Calendar as CalendarIcon } from "lucide-react";
import { Calendar } from "~/components/ui/calendar";
import StatusBadge from "~/components/features/actions/status-badge";
import { Button } from "~/components/ui/button";
import useActionItemsStore from "~/stores/use-action-items-store";
import { getBackendURL } from "~/lib/dev";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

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
  // const { getToken } = useAuth();
  // State to manage the Calendar popover open status
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  // State to manage the row's due date
  const [date, setDate] = useState<Date | undefined>(
    new Date(actionItem.due_date)
  );

  // Hook to update action items on change
  const { updateActionItem } = useActionItemsStore();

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

  /**
   * Saves changes to the backend if there are any.
   *
   * @param {Record<string, any>} changes - The changes to save.
   */
  const saveChanges = async (changes: Record<string, any>) => {
    // const didChange = await hasChanges(changes);
    // const token = await getToken();
    // if (didChange) {
    //   console.log("Changes:", changes);
    //   fetch(`${getBackendURL()}/action_item/${actionItem.id}/update_field`, {
    //     method: "PATCH",
    //     headers: {
    //       "Content-Type": "application/json",
    //       Authorization: `Bearer ${token}` || "",
    //     },
    //     body: JSON.stringify(changes),
    //   });
    // } else {
    //   console.log("No changes detected, not saving.");
    // }
  };

  return (
    <tr key={actionItem.id} className="border hover:bg-neutral-50">
      {/* Checkbox cell */}
      <td className="font-medium" aria-label="checkbox">
        <Checkbox
          checked={actionItem.completed}
          onClick={() => handleToggleComplete()}
          className="h-4 w-4 ml-6"
        />
      </td>
      {/* Task cell */}
      <td
        aria-label="task"
        className={cn(
          actionItem.completed && "text-neutral-400",
          "h-[60px] w-[600px]"
        )}
      >
        <div
          contentEditable={!actionItem.completed}
          suppressContentEditableWarning
          className="outline-0"
          onBlur={(e) =>
            !actionItem.completed && handleTaskChange(e.target.innerText)
          }
        >
          {actionItem.content}
        </div>
      </td>
      {/* Due date cell */}
      <td aria-label="due date" className="w-36">
        <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
          <PopoverTrigger asChild disabled={actionItem.completed}>
            <div
              className={cn(
                "text-left flex items-center align-center",
                actionItem.completed ? "" : "cursor-pointer hover:underline"
              )}
            >
              <CalendarIcon className="size-4 mr-1" />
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
      <td aria-label="assigned" className="w-24">
        <div
          onBlur={(e) =>
            !actionItem.completed && handleAssignedChange(e.target.innerText)
          }
          contentEditable={!actionItem.completed}
        >
          {actionItem.assigned_to}
        </div>
      </td>
      {/* Status cell */}
      <td aria-label="status" className="w-[50px] pr-4">
        <StatusBadge
          onChange={(val) => !actionItem.completed && handleStatusChange(val)}
          value={actionItem.status}
          disabled={actionItem.completed}
        />
      </td>
      {!compact && (
        <>
          {/* Note cell */}
          <td aria-label="note" className="w-36">
            <Button
              // TODO: disabled until pagination is figured out
              disabled
              variant={"link"}
              className="truncate mx-0 px-0"
              onClick={() => !actionItem.completed && handleNoteNavigation()}
            >
              {actionItem.voice_note_title}
            </Button>
          </td>
          {/* Created at cell */}
          <td aria-label="created at">
            {getCompactDatetime(actionItem.created_at)}
          </td>
        </>
      )}
    </tr>
  );
}
