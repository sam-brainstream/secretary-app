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
import { deleteActionFromNote } from "~/services/backend/note-service";
import { deleteActionResult } from "~/services/backend/smart-action-service";
import { useAuth } from "~/stores/use-auth";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import { ActionItem, ActionItemStatus } from "~/types/action-item-types";
import { SmartActionCategory } from "~/types/smart-action-types";
import type { VoiceNote } from "~/types/voice-note-types";

/**
 * Props for the ActionItemRow component.
 */
interface ActionItemRowProps {
  actionItem: z.infer<typeof ActionItem>;
  compact: boolean;
  setRowContent: React.Dispatch<React.SetStateAction<string>>;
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
  setRowContent,
}: ActionItemRowProps) {
  const { setVoiceNote } = useVoiceNoteStore();
  const { userId } = useAuth();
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
    const cached = queryClient.getQueryData<{
      pages: { notes: z.infer<typeof VoiceNote>[] }[];
      pageParams: any[];
    }>(["notes", userId, accessToken]);

    const notes = cached?.pages.flatMap((page) => page.notes) ?? [];
    const matchingActionItem = notes?.find(
      (note) => note.id === actionItem.voice_note_id
    );
    console.log(notes);
    if (matchingActionItem) {
      console.log("Set it");
      setVoiceNote(matchingActionItem);
    }
    navigate("/notes");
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

  const deleteMutation = deleteActionResult(voiceNoteId, accessToken || "");

  /**
   * Deletes the specified action item and updates the cache.
   *
   * This function removes the action item from the backend and checks if there are
   * any remaining action items associated with the same voice note. If none remain,
   * it deletes the corresponding action result from the note.
   */
  const handleDeleteItem = async () => {
    try {
      console.log("Attempting to delete item with ID:", actionItem.id);
      await deleteActionItem(actionItem.id, accessToken);
      console.log("Deleted item with ID:", actionItem.id);

      // Manually update the query data to remove the deleted item
      queryClient.setQueryData<z.infer<typeof ActionItem>[]>(
        ["actionItems", userId, accessToken],
        (oldData) => oldData?.filter((item) => item.id !== actionItem.id) || []
      );

      // Check if there are other action items with the same voice_note_id
      const remainingItems = queryClient.getQueryData<
        z.infer<typeof ActionItem>[]
      >(["actionItems", userId, accessToken]);
      console.log("Remaining items fetched:", remainingItems);

      const hasOtherItemsWithSameNoteId = remainingItems?.some(
        (item) => item.voice_note_id === actionItem.voice_note_id
      );
      console.log(
        `${remainingItems?.length} same voice_note_id:`,
        hasOtherItemsWithSameNoteId
      );

      if (!hasOtherItemsWithSameNoteId) {
        console.log(
          "No other items with the same voice_note_id, deleting action result from note."
        );
        setRowContent("");
        // Trigger deleteActionResult for the Action Items on that note
        await deleteActionFromNote(
          actionItem.voice_note_id,
          SmartActionCategory.ActionItems,
          accessToken
        );
        deleteMutation.mutate(SmartActionCategory.ActionItems, {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["notes"] });
            // Invalidate the cache to ensure consistency
            queryClient.invalidateQueries({
              queryKey: ["actionItems", userId, accessToken],
            });
          },
        });
        console.log(
          "Deleted action result from note with voice_note_id:",
          actionItem.voice_note_id
        );
      }
    } catch (error) {
      console.error("Failed to delete item:", error);
    }
  };

  return (
    <tr
      key={actionItem.id}
      className="border hover:bg-neutral-50 w-full table-row"
    >
      {/* Checkbox cell */}
      <td
        aria-label="checkbox"
        className={cn("w-[1%] px-2 align-top", !compact && "pt-2")}
      >
        <div className="flex items-center gap-2">
          <Checkbox
            checked={isCompleted}
            onClick={handleCompletionChange}
            className="size-4"
          />
          <Button
            variant="ghost"
            onClick={async () => await handleDeleteItem()}
            aria-label="delete"
            className="p-1 hover:bg-gray-100"
          >
            <Trash className="size-4 text-gray-500" />
          </Button>
        </div>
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
