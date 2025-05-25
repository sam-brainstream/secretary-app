import { z } from "zod";
import { getBackendURL } from "~/lib/dev";
import {
  SubscriptionDetails,
  User,
  UserSubscriptionPlan,
} from "~/types/user-types";
import { VoiceNote } from "~/types/voice-note-types";

export async function createUser(
  firstName: string,
  lastName: string,
  userId: string,
  email: string,
  token: string | null
): Promise<void> {
  try {
    const response = await fetch(`${getBackendURL()}/user/init`, {
      method: "POST",
      body: JSON.stringify({
        first_name: firstName,
        last_name: lastName,
        user_id: userId,
        email,
        token,
      }),
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!response.ok) {
      throw new Error(`Failed creating new user: ${response.statusText}`);
    }
  } catch (error) {
    console.error(`Error creating user:`, error);
    throw error;
  }
}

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
 * Checks if a user exists in the backend.
 *
 * This function sends a request to the backend to verify the existence of a user
 * based on the provided user ID. It requires a valid token for authorization.
 *
 * @param {string} userId - The ID of the user to check.
 * @param {string | null} token - The authorization token for the request.
 * @returns {Promise<boolean>} - A promise that resolves to a boolean indicating
 * whether the user exists.
 * @throws Will throw an error if the request fails or if the response is not ok.
 */
export async function checkUserExists(token: string | null): Promise<boolean> {
  try {
    // Construct the request to check user existence
    const response = await fetch(`${getBackendURL()}/user/exists`, {
      headers: {
        Authorization: `Bearer ${token}`, // Include the token in the request headers
      },
      method: "POST",
    });

    // Check if the response is not ok and throw an error if so
    if (!response.ok) {
      throw new Error(`Failed to check user existence: ${response.statusText}`);
    }

    // Parse the response JSON to get the result
    const result = await response.json();
    return result.exists; // Return the existence status of the user
  } catch (error) {
    // Log the error and rethrow it for further handling
    console.error("Error checking if user exists:", error);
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
  startAfterISO?: string | undefined
): Promise<{ notes: z.infer<typeof VoiceNote>[]; totalCount: number }> => {
  try {
    const response = await fetch(
      `${getBackendURL()}/user/${userId}/notes?start_after=${startAfterISO}`,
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

/**
 * Fetches a single voice note by its ID.
 *
 * @param {string} noteId - The ID of the voice note to fetch.
 * @param {string | undefined} accessToken - The access token for authentication.
 * @returns {Promise<z.infer<typeof VoiceNote> | null>} - A promise that resolves to the voice note or null if not found.
 */
export const getVoiceNoteById = async (
  noteId: string,
  accessToken: string | undefined
): Promise<z.infer<typeof VoiceNote> | null> => {
  try {
    console.log(`Fetching note with ID: ${noteId}`);
    const url = `${getBackendURL()}/note/by_id/${noteId}`;
    console.log(`API URL: ${url}`);
    
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch note: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('API response:', data);
    
    if (data.error) {
      console.error("API error:", data.message);
      return null;
    }
    
    // Make sure the data has the expected structure
    // The VoiceNote type expects certain fields
    const processedData = {
      id: data.id || noteId,
      title: data.title || '',
      transcript: data.transcript || '',
      audio_url: data.audio_url || '',
      created_at: data.created_at || new Date().toISOString(),
      duration_seconds: data.duration_seconds || 0,
      action_results: data.action_results || [],
      ...data // Include any other fields from the original data
    };
    
    console.log('Processed note data:', processedData);
    return processedData;
  } catch (error) {
    console.error(`Failed to fetch note with ID ${noteId}:`, error);
    return null;
  }
};

/**
 * Fetches the current usage of a user.
 *
 * @param {string} userId - The unique identifier of the user.
 * @param {string | null} token - The access token for authentication.
 * @returns {Promise<number>} - A promise that resolves to the user's current usage.
 */
export const getUserUsage = async (
  userId: string,
  token: string | null
): Promise<number> => {
  try {
    const response = await fetch(`${getBackendURL()}/user/${userId}/usage`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch user usage: ${response.statusText}`);
    }
    const { usage } = await response.json();
    return usage;
  } catch (error) {
    console.error(`Error fetching user usage:`, error);
    throw error;
  }
};

/**
 * Updates a user's data in the backend.
 *
 * This function sends a request to update specific fields for a user.
 * It handles conversion of any nested objects before sending the data.
 *
 * @param {string} userId - The ID of the user to update
 * @param {Partial<z.infer<typeof User>>} updateData - A partial User object with fields to update
 * @param {string | null} token - The authorization token for the request
 * @returns {Promise<{success: boolean, message?: string, error?: string}>} - A promise that resolves to an object indicating success or failure
 *
 * Example Usage:
 * ```
 * updateUser("user123", { first_name: "Sam" }, token)
 * ```
 */
export async function updateUser(
  updateData: Partial<z.infer<typeof User>>,
  userId: string,
  token: string | null
): Promise<{ success: boolean; message?: string; error?: string }> {
  try {
    const response = await fetch(`${getBackendURL()}/user`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(updateData),
    });

    console.log("response: ", response);

    if (!response.ok) {
      throw new Error(`Failed to update user: ${response.statusText}`);
    }

    const result = await response.json();
    console.log(`User with ID ${userId} updated successfully`);
    return { success: true, message: "User updated successfully" };
  } catch (error) {
    console.error(`Error updating user:`, error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update user",
    };
  }
}

/**
 * Fetches the current subscription of a user.
 *
 * @param {string | null} token - The access token for authentication.
 * @returns {Promise<z.infer<typeof UserSubscriptionPlan>>} - A promise that resolves to the user's current subscription.
 */
export const getUserSubscriptionPlan = async (
  token: string | null
): Promise<z.infer<typeof UserSubscriptionPlan>> => {
  console.log("Trying to get subscription plan...");
  try {
    const response = await fetch(`${getBackendURL()}/user/subscription`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!response.ok) {
      throw new Error(
        `Failed to fetch user subscription: ${response.statusText}`
      );
    }
    const subscription = await response.json();
    console.log("Subscription: ", subscription);
    return subscription.subscription_plan;
  } catch (error) {
    console.error(`Error fetching user subscription:`, error);
    throw error;
  }
};
