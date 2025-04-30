import { useQueries, useQuery } from "@tanstack/react-query";
import { AppHeader } from "~/components/features/app/app-header";
import VoiceNoteDetails from "~/components/features/voice-notes/details/voice-note-details";
import { VoiceNoteList } from "~/components/features/voice-notes/voice-note-list";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "~/components/ui/resizable";
import {
  getAllUserNotes,
  getUserPromptIds,
} from "~/services/backend/user-service";
import { useAuth } from "~/stores/use-auth";

export default function NotesPage() {
  const { accessToken, userId } = useAuth();

  const queries = useQueries({
    queries: [
      {
        queryKey: ["notes", userId, accessToken],
        queryFn: () => getAllUserNotes(userId, accessToken),
        enabled: !!accessToken && !!userId,
        refetchOnWindowFocus: false,
      },
      {
        queryKey: ["userPromptIds", userId, accessToken],
        queryFn: () => getUserPromptIds(userId, accessToken),
        enabled: !!accessToken && !!userId,
        refetchOnWindowFocus: false,
      },
    ],
  });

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
