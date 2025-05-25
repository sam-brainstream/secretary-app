import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { toast } from "sonner";
import { ActionItem, ActionItemStatus } from "~/types/action-item-types";
import { SmartActionCategory } from "~/types/smart-action-types";
import {
  deleteActionItem,
  updateActionItemField,
} from "~/services/backend/action-item-service";
import { deleteActionFromNote } from "~/services/backend/note-service";
import { getVoiceNoteById } from "~/services/backend/user-service";
import { deleteActionResult } from "~/services/backend/smart-action-service";
import { useNavigate } from "react-router";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";

/**
 * Hook to handle navigation to a voice note
 */
export function useNoteNavigation() {
  const { setVoiceNote } = useVoiceNoteStore();
  const navigate = useNavigate();

  /**
   * Navigates to the notes page and ensures the specific note is loaded.
   */
  const handleNoteNavigation = async (
    voiceNoteId: string,
    accessToken: string | null
  ) => {
    console.log("Navigating to note with ID:", voiceNoteId);

    try {
      // Always fetch the note directly by ID to ensure we have the latest data
      const fetchedNote = await getVoiceNoteById(
        voiceNoteId,
        accessToken || ""
      );

      if (fetchedNote) {
        console.log("Successfully fetched note:", fetchedNote);

        // Set the note in the store before navigation
        setVoiceNote(fetchedNote);

        // Add a small delay to ensure the state is updated before navigation
        setTimeout(() => {
          // Navigate to the notes page
          navigate("/notes");
        }, 100);
      } else {
        console.error("Could not fetch the note");
        toast.error("Could not load the note. Please try again.");
        navigate("/notes");
      }
    } catch (error) {
      console.error("Error fetching note:", error);
      toast.error("Error loading the note. Please try again.");
      navigate("/notes");
    }
  };

  return { handleNoteNavigation };
}

/**
 * Hook to handle updating action item fields
 */
export function useActionItemUpdate(
  actionItemId: string,
  accessToken: string | null
) {
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    onMutate: (changes: Record<string, any>) => {
      console.log("Mutating with changes:", changes);
    },
    mutationFn: async (changes: Record<string, any>) => {
      console.time("updateActionItemField");
      const result = await updateActionItemField(
        actionItemId,
        changes,
        accessToken || ""
      );
      console.timeEnd("updateActionItemField");
      return result;
    },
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
    updateMutation.mutate(changes);
  };

  return { saveChanges, updateMutation };
}

/**
 * Hook to handle deleting action items
 */
export function useActionItemDelete(
  actionItem: z.infer<typeof ActionItem>,
  accessToken: string | null,
  userId: string | null,
  setRowContent?: React.Dispatch<React.SetStateAction<string>>
) {
  const queryClient = useQueryClient();
  const deleteMutation = deleteActionResult(
    actionItem.voice_note_id,
    accessToken || ""
  );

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
      await deleteActionItem(actionItem.id, accessToken || "");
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
        if (setRowContent) {
          setRowContent("");
        }
        // Trigger deleteActionResult for the Action Items on that note
        await deleteActionFromNote(
          actionItem.voice_note_id,
          SmartActionCategory.ActionItems,
          accessToken || ""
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

  return { handleDeleteItem };
}
