import { useMutation } from "@tanstack/react-query";
import type { z } from "zod";
import { getBackendURL } from "~/lib/dev";
import type { SmartAction } from "~/types/smart-action-types";

/**
 * Updates the title of a voice note on the backend.
 *
 * This function sends a PATCH request to update the title of a specified voice note
 * using the provided access token for authentication. It logs the new title to the console
 * for confirmation.
 *
 * @param {Object} params - The parameters for the request.
 * @param {string} params.newTitle - The new title to be assigned to the voice note.
 * @param {string} params.noteId - The unique identifier of the voice note to be updated.
 * @param {string} params.accessToken - The access token used for authenticating the request.
 * @returns {Promise<void>} - A promise that resolves when the title update request is complete.
 */
export const saveNoteTitle = async (
  newTitle: string,
  noteId: string,
  accessToken: string | undefined
): Promise<void> => {
  await fetch(`${getBackendURL()}/note/${noteId}/update_field`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ title: newTitle }),
  });
  console.log("setVoiceNoteTitle:", newTitle);
  return;
};

/**
 * Deletes a SmartActionResult from a note on the backend.
 *
 * This function sends a DELETE request to remove a specified action from a voice note
 * using the provided access token for authentication. It logs the action ID and note ID
 * for confirmation.
 *
 * @param {string} noteId - The unique identifier of the voice note.
 * @param {string} actionId - The unique identifier of the action to be deleted.
 * @param {string | undefined} accessToken - The access token used for authenticating the request.
 * @returns {Promise<{success: boolean, message: string} | {error: boolean, message: string}>} - A promise that resolves with the result of the delete operation.
 */
export const deleteActionFromNote = async (
  noteId: string,
  smartActionId: string,
  accessToken: string | undefined
): Promise<
  { success: boolean; message: string } | { error: boolean; message: string }
> => {
  console.log(`Deleting action from note with parameters:`, {
    noteId,
    smartActionId,
    accessToken: accessToken ? "provided" : "not provided",
  });
  if (!accessToken) {
    throw new Error(`Failed to deleteActionFromNote: no token`);
  }
  try {
    const response = await fetch(
      `${getBackendURL()}/note/${noteId}/action/${smartActionId}/delete`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(
        `Failed to delete action ${smartActionId} from note ${noteId}: ${response.statusText}`
      );
    }

    console.log(`Deleted action ${smartActionId} from note ${noteId}.`);
    return {
      success: true,
      message: `Action ${smartActionId} deleted successfully.`,
    };
  } catch (error) {
    console.error(
      `Error deleting action ${smartActionId} from note ${noteId}:`,
      error
    );
    return {
      error: true,
      message: `Failed to delete action ${smartActionId} from note ${noteId}.`,
    };
  }
};
