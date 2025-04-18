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
