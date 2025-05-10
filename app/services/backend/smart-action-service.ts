import { useMutation } from "@tanstack/react-query";
import { z } from "zod";
import { getBackendURL } from "~/lib/dev";
import type { ActionItem } from "~/types/action-item-types";
import { SmartAction } from "~/types/smart-action-types";

/**
 * Fetches all smart actions.
 *
 * @returns {Promise<Array>} - A promise that resolves to an array of smart actions.
 */
export async function getAllSmartActions(
  accessToken: string | undefined
): Promise<z.infer<typeof SmartAction>[]> {
  if (!accessToken) {
    throw new Error(`Failed to getAllSmartActions: no token`);
  }
  try {
    const response = await fetch(`${getBackendURL()}/actions`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (!response.ok) {
      console.error("Response not OK:", response.statusText);
      throw new Error(`Failed to fetch smart actions: ${response.statusText}`);
    }

    const data = await response.json();

    return data.smart_actions as z.infer<typeof SmartAction>[];
  } catch (error) {
    console.error(`Error fetching smart actions:`, error);
    return [];
  }
}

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
 * @returns {Mutation} - A mutation object that can be used to execute the action.
 */
export const executeAction = (
  noteId: string,
  accessToken: string,
  setActionContent: React.Dispatch<React.SetStateAction<string>>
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
      setActionContent("");
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        result += decoder.decode(value, { stream: true });
        setActionContent(
          (prev) => prev + decoder.decode(value, { stream: true })
        );
      }
      return result;
    },
    onError: (error) => {
      console.error("Error generating action:", error);
    },
  });
};

/**
 * Deletes an action result associated with a specific note.
 *
 * @param {string} noteId - The ID of the note from which the action result will be deleted.
 * @param {string} accessToken - The access token for authentication.
 * @param {React.Dispatch<React.SetStateAction<boolean>>} setHasGenerated - A React state function to update the generation status.
 * @returns {Mutation} - A mutation object that can be used to delete the action result.
 */
export const deleteActionResult = (noteId: string, accessToken: string) => {
  return useMutation({
    /**
     * The function to perform the deletion of the action result.
     *
     * @param {string} smartActionId - The ID of the smart action to be deleted.
     * @returns {Promise<string>} - A promise that resolves to the ID of the deleted smart action.
     * @throws {Error} - Throws an error if the deletion fails.
     */
    mutationFn: async (smartActionId: string) => {
      const response = await fetch(
        `${getBackendURL()}/note/${noteId}/action/${smartActionId}/delete`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(
          `Failed to delete action ${smartActionId} from note ${noteId}: ${response.statusText}`
        );
      }

      return smartActionId;
    },
    /**
     * Callback function executed on successful deletion of the action result.
     */
    onSuccess: () => {
      console.log("Action item deleted successfully.");
    },
    /**
     * Callback function executed if an error occurs during the deletion process.
     *
     * @param {Error} error - The error object containing details of the failure.
     */
    onError: (error) => {
      console.error("Error deleting action item:", error);
    },
  });
};
