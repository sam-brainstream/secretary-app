// import { useAuth } from "@clerk/remix";
import { z } from "zod";
import { getBackendURL } from "~/lib/dev";
import { User } from "~/types/user-types";
// todo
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
  userId: string,
  token: string | null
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
