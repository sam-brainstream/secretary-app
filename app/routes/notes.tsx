import { useQuery } from "@tanstack/react-query";
import { AppHeader } from "~/components/features/app/app-header";
import VoiceNoteDetails from "~/components/features/voice-notes/details/voice-note-details";
import { VoiceNoteList } from "~/components/features/voice-notes/voice-note-list";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "~/components/ui/resizable";
import { getAllUserNotes } from "~/services/backend/user-service";
import { useAuth } from "~/stores/use-auth";

export default function NotesPage() {
  const { accessToken, userId, session } = useAuth();

  const query = useQuery({
    queryKey: ["notes"],
    queryFn: () => getAllUserNotes(userId, accessToken),
  });

  // const { setNotes, setVoiceNoteCount, notes } = useVoiceNoteStore();

  // useEffect(() => {
  //   async function setUserNotes() {
  //     const { notes: userNotes, totalCount: numUserNotes } =
  //       await getAllUserNotes(userId, accessToken);
  //     setNotes(userNotes);
  //     setVoiceNoteCount(numUserNotes);
  //   }
  //   if (accessToken && userId) {
  //     setUserNotes();
  //   }
  // }, [accessToken, userId, setNotes, setVoiceNoteCount]);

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
