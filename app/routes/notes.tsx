import { getAuth } from "@clerk/remix/ssr.server";
import { LoaderFunction } from "@remix-run/node";
import { ClientLoaderFunctionArgs, redirect } from "@remix-run/react";
import { z } from "zod";
import { AppHeader } from "~/components/features/app/app-header";
import VoiceNoteDetails from "~/components/features/voice-notes/details/voice-note-details";
import { VoiceNoteList } from "~/components/features/voice-notes/voice-note-list";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "~/components/ui/resizable";
import { VoiceNote } from "~/types/voice-note-types";
import { getBackendURL } from "~/lib/dev";
import { useEffect } from "react";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import { cacheClientLoader, useCachedLoaderData } from "remix-client-cache";
import { getUserPromptIds } from "~/services/backend/user-service";
import { getAllSmartActions } from "~/services/backend/smart-action-service";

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
export const loader: LoaderFunction = async (args) => {
  const backendUrl = getBackendURL();
  const { userId, getToken } = await getAuth(args);
  const token = await getToken();
  if (!userId) {
    return redirect("/sign-in");
  }

  /**
   * Fetches all notes for a given user and returns them along with the total count.
   *
   * @returns {Promise<{ notes: Array, totalCount: number }>} - A promise that resolves to an object containing an array of notes and the total count of notes.
   */
  const getAllUserNotes = async () => {
    try {
      const response = await fetch(`${backendUrl}/user/${userId}/notes/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        throw new Error(`Failed to fetch notes: ${response.statusText}`);
      }
      const notesMap = await response.json();
      const notes = notesMap.notes;
      const totalCount = notesMap.userNoteCount; // <- use backend count
      return { notes, totalCount };
    } catch (error) {
      console.error(`Failed to fetch notes for user ${userId}:`, error);
      return { notes: [], totalCount: -1 };
    }
  };

  const { notes, totalCount } = await getAllUserNotes();
  const userNotes = notes;
  const userNoteCount = totalCount;
  const allActions = getAllSmartActions(token);
  const userPromptIds = getUserPromptIds(userId, token);
  return new Response(
    JSON.stringify({
      userNotes: userNotes,
      userNoteCount: userNoteCount,
      allActions: await allActions,
      userPromptIds: await userPromptIds,
    }),
    {
      headers: { "Content-Type": "application/json" },
    }
  );
};

export const clientLoader = (args: ClientLoaderFunctionArgs) =>
  cacheClientLoader(args);

clientLoader.hydrate = true;

export default function NotesPage() {
  const { setNotes } = useVoiceNoteStore();
  const {
    userNotes,
  }: {
    userNotes: z.infer<typeof VoiceNote>[];
  } = useCachedLoaderData<typeof loader>();

  useEffect(() => {
    setNotes(userNotes);
  }, [userNotes, setNotes]);

  return (
    <div>
      <AppHeader>Manage Notes</AppHeader>
      <ResizablePanelGroup direction="horizontal" className="overflow-y-none">
        <ResizablePanel defaultSize={1} className="h-screen p-4">
          <VoiceNoteList />
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={1} className="h-screen p-4">
          <VoiceNoteDetails />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
