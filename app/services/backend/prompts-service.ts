import { getBackendURL } from "~/lib/dev";

/**
 * Saves the selected user prompts to the backend.
 *
 * @param {string} userId - The ID of the user whose prompts are being saved.
 * @param {string} accessToken - The access token for authentication.
 * @param {string[]} selectedPrompts - An array of selected prompt names.
 * @param {any[]} allActionsData - An array containing all available actions data.
 * @returns {Promise<Response>} A promise that resolves to the fetch response.
 */
export function saveUserPrompts(
  userId: string,
  accessToken: string,
  selectedPrompts: string[],
  allActionsData: any[]
) {
  return fetch(`${getBackendURL()}/user/${userId}/prompts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      prompts: (allActionsData || [])
        .filter((action) => selectedPrompts.includes(action.name))
        .map((action) => action.id),
    }),
  });
}
