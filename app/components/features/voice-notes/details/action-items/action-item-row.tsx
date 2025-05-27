import { useState } from "react";
import { z } from "zod";
import { cn } from "~/lib/utils";
import { TableRow } from "~/components/ui/table";
import { useAuth } from "~/stores/use-auth";
import { ActionItem, ActionItemStatus } from "~/types/action-item-types";

// Import components
import { TaskCell } from "./components/task-cell";
import { DueDateCell } from "./components/due-date-cell";
import { AssignedCell } from "./components/assigned-cell";
import { ActionControlsCell } from "./components/action-controls-cell";
import { StatusCell } from "./components/status-cell";
import { NoteCell } from "./components/note-cell";
import { CreatedAtCell } from "./components/created-at-cell";

// Import utility functions
import { 
  useActionItemUpdate,
  useActionItemDelete,
  useNoteNavigation 
} from "./utils/action-item-operations";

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
  const { userId, accessToken } = useAuth();

  // State for action item properties
  const [isCompleted, setIsCompleted] = useState(actionItem.completed);
  const [task, setTask] = useState(actionItem.content);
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

  // Use custom hooks for operations
  const { saveChanges } = useActionItemUpdate(actionItem.id, accessToken || null);
  const { handleDeleteItem } = useActionItemDelete(actionItem, accessToken || null, userId || null, setRowContent);
  const { handleNoteNavigation } = useNoteNavigation();

  // Handler functions
  const handleCompletionChange = () => {
    const newCompletionStatus = !isCompleted;
    saveChanges({ completed: newCompletionStatus });
    setIsCompleted(newCompletionStatus);
  };

  const handleTaskChange = async (newTask: string) => {
    setTask(newTask);
    saveChanges({ content: newTask });
  };

  const handleDueDateChange = async (newDate: Date) => {
    setDueDate(newDate);
    saveChanges({ due_date: newDate });
  };

  const handleAssignedChange = async (newName: string) => {
    setAssignedTo(newName);
    saveChanges({ assigned_to: newName });
  };

  const handleStatusChange = (newStatus: string) => {
    setStatus(newStatus as z.infer<typeof ActionItemStatus>);
    saveChanges({ status: newStatus });
  };

  const navigateToNote = () => {
    handleNoteNavigation(voiceNoteId, accessToken || null);
  };

  return (
    <TableRow
      key={actionItem.id}
      className={cn(
        "group border-b transition-colors",
        isCompleted ? "bg-gray-50" : "hover:bg-gray-50"
      )}
    >
      {/* Checkbox and actions cell */}
      <ActionControlsCell 
        isCompleted={isCompleted}
        onCompletionChange={handleCompletionChange}
        onDelete={handleDeleteItem}
        compact={compact}
      />

      {/* Task cell */}
      <TaskCell 
        task={task}
        isCompleted={isCompleted}
        onTaskChange={handleTaskChange}
        compact={compact}
      />

      {/* Due date cell */}
      <DueDateCell 
        dueDate={dueDate}
        isCompleted={isCompleted}
        onDueDateChange={handleDueDateChange}
        compact={compact}
      />

      {/* Assigned cell */}
      <AssignedCell 
        assignedTo={assignedTo}
        isCompleted={isCompleted}
        onAssignedChange={handleAssignedChange}
        compact={compact}
      />

      {/* Status cell */}
      <StatusCell 
        status={status}
        isCompleted={isCompleted}
        onStatusChange={handleStatusChange}
        compact={compact}
      />

      {!compact && (
        <>
          {/* Note cell */}
          <NoteCell 
            voiceNoteTitle={voiceNoteTitle}
            isCompleted={isCompleted}
            onNoteClick={navigateToNote}
          />

          {/* Created at cell */}
          <CreatedAtCell 
            date={date}
            isCompleted={isCompleted}
          />
        </>
      )}
    </TableRow>
  );
}
