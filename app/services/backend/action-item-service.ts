import { useMutation } from "@tanstack/react-query";
import type { z } from "zod";
import { getBackendURL } from "~/lib/dev";
import type { ActionItem } from "~/types/action-item-types";
import type { SmartAction } from "~/types/smart-action-types";

/**
 * Fetches action items for a specific user.
 *
 * @param {string} userId - The unique identifier of the user.
 * @param {string | undefined} accessToken - The access token used for authenticating the request.
 * @returns {Promise<Array>} - A promise that resolves to an array of action items.
 */
export async function getUserActionItems(
  userId: string,
  accessToken: string | undefined
): Promise<z.infer<typeof ActionItem>[]> {
  if (!accessToken) {
    throw new Error(`Failed to getUserActionItems: no token`);
  }
  try {
    const response = await fetch(
      `${getBackendURL()}/action_item/user/${userId}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    if (!response.ok) {
      console.error("Response not OK:", response.statusText);
      throw new Error(
        `Failed to fetch user action items: ${response.statusText}`
      );
    }

    const data = await response.json();

    if (data.success === true) {
      return data.items as z.infer<typeof ActionItem>[];
    } else {
      throw new Error(
        "Failed to fetch user action items: success flag is false"
      );
    }
  } catch (error) {
    console.error(`Error fetching user action items:`, error);
    return [];
  }
}

/**
 * Updates a specific field of an action item on the backend.
 *
 * @param {string} actionItemId - The unique identifier of the action item.
 * @param {Record<string, any>} changes - The changes to be applied to the action item.
 * @param {string | undefined} accessToken - The access token used for authenticating the request.
 * @returns {Promise<void>} - A promise that resolves when the update request is complete.
 */
export async function updateActionItemField(
  actionItemId: string,
  changes: Record<string, any>,
  accessToken: string | undefined
): Promise<void> {
  if (!accessToken) {
    throw new Error(`Failed to updateActionItemField: no token`);
  }
  try {
    const response = await fetch(
      `${getBackendURL()}/action_item/${actionItemId}/update_field`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(changes),
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to update action item: ${response.statusText}`);
    }
  } catch (error) {
    console.error(`Error updating action item:`, error);
    throw error;
  }
}

/**
 * Sends a request to delete an action item by its ID.
 *
 * @param {string} actionItemId - The unique identifier of the action item to be deleted.
 * @param {string | undefined} accessToken - The access token used for authenticating the request.
 * @returns {Promise<void>} - A promise that resolves when the delete request is complete.
 */
export async function deleteActionItem(
  actionItemId: string,
  accessToken: string | undefined
): Promise<void> {
  if (!accessToken) {
    throw new Error(`Failed to deleteActionItem: no token`);
  }
  try {
    const response = await fetch(
      `${getBackendURL()}/action_item/${actionItemId}/delete`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to delete action item: ${response.statusText}`);
    }
  } catch (error) {
    console.error(`Error deleting action item:`, error);
    throw error;
  }
}

export const getActionItemIdsByNoteId = async (
  noteId: string,
  accessToken: string
): Promise<{
  data?: { id: string; content: string; due_date: string }[];
  error?: boolean;
  message?: string;
}> => {
  try {
    const response = await fetch(
      `${getBackendURL()}/action_item/note/${noteId}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(
        `Failed to retrieve SmartAction IDs for note ${noteId}: ${response.statusText}`
      );
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error(
      `Error retrieving SmartAction IDs for note ${noteId}:`,
      error
    );
    return {
      error: true,
      message: `Failed to retrieve SmartAction IDs for note ${noteId}.`,
    };
  }
};
