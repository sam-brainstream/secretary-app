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
 * Executes a smart action on a specified voice note.
 *
 * This function utilizes a mutation to execute a smart action on a voice note
 * identified by the given noteId. It requires the use of setActionContent and
 * setHasGenerated functions to handle the action content and generation status.
 *
 * @param {string} noteId - The unique identifier of the voice note on which the action is to be executed.
 * @param {string} accessToken - The access token used for authenticating the request.
 * @param {Function} setActionContent - A React state function to set the content of the action result.
 * @param {Function} setHasGenerated - A React state function to update the generation status.
 * @returns {Mutation} - A mutation object that can be used to execute the action.
 */
export const executeAction = (
  noteId: string,
  accessToken: string,
  setActionContent: (noteId: string, actionId: string, content: string) => void,
  setHasGenerated: (value: boolean) => void
) => {
  return useMutation({
    mutationFn: async (action: z.infer<typeof SmartAction>) => {
      const response = await fetch(
        `${getBackendURL()}/note/${noteId}/action/${action.id}/execute`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          `Failed to execute action ${action.name} on note ${noteId}: ${response.statusText}`
        );
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("Failed to get reader from response body.");
      }

      const decoder = new TextDecoder("utf-8");
      let result = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        result += decoder.decode(value, { stream: true });
        setActionContent(noteId, action.id, result);
      }
      return result;
    },
    onSuccess: () => {
      setHasGenerated(true);
    },
    onError: (error) => {
      console.error("Error generating action:", error);
    },
  });
};
