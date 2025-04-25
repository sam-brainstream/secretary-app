import { z } from "zod";
import { getBackendURL } from "~/lib/dev";
import { User } from "~/types/user-types";
import { VoiceNote } from "~/types/voice-note-types";

export async function getUser(
  userId: string,
  token: string | null
): Promise<z.infer<typeof User>> {
  try {
    const response = await fetch(`${getBackendURL()}/user/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch user data: ${response.statusText}`);
    }

    const userData = await response.json();
    return userData;
  } catch (error) {
    console.error(`Error fetching user data:`, error);
    throw error;
  }
}

/**
 * Fetches user data for a given request.
 *
 * @param {Object} args - The arguments provided by the Remix loader.
 * @returns {Promise<Response | null>} - A promise that resolves to a Response object containing
 * the user's data in JSON format, or null if the user is not authenticated.
 */
export const getUserPromptIds = async (
  userId: string | undefined,
  token: string | undefined
) => {
  if (!token) {
    throw new Error(`Failed to getUserPromptIds: no bearer token provided`);
  }
  try {
    const response = await fetch(`${getBackendURL()}/user/${userId}/prompts`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch user prompts: ${response.statusText}`);
    }
    const { prompts: promptIds }: { prompts: string[] } = await response.json();
    return promptIds;
  } catch (error) {
    console.error(`Failed to fetch actions, `, error);
    return [];
  }
};

/**
 * Loader function to fetch user notes and smart actions.
 *
 * This function retrieves the authenticated user's notes and all available smart actions
 * from the backend. If the user is not authenticated, it redirects to the sign-in page.
 *
 * @param {Object} args - The arguments provided by the Remix loader.
 * @returns {Promise<Response>} - A promise that resolves to a Response object containing
 * the user's notes and smart actions in JSON format, or a redirect response if the user
 * is not authenticated.
 */

/**
 * Fetches all notes for a given user and returns them along with the total count.
 *
 * @returns {Promise<{ notes: Array, totalCount: number }>} - A promise that resolves to an object containing an array of notes and the total count of notes.
 */
export const getAllUserNotes = async (
  userId: string | undefined,
  accessToken: string | undefined,
  startAfterNoteId?: string | undefined
): Promise<{ notes: z.infer<typeof VoiceNote>[]; totalCount: number }> => {
  try {
    const response = await fetch(
      `${getBackendURL()}/user/${userId}/notes?start_after=${startAfterNoteId}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    if (!response.ok) {
      throw new Error(`Failed to fetch notes: ${response.statusText}`);
    }
    const notesMap = await response.json();
    const notes = notesMap.notes;
    const totalCount = notesMap.userNoteCount; // <- use backend count
    return { notes, totalCount };
  } catch (error) {
    console.error(`Failed to fetch notes for user ${userId}:`, error);
    return { notes: [] as Array<z.infer<typeof VoiceNote>>, totalCount: -1 };
  }
};
