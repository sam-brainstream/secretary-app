import { AppHeader } from "~/components/features/app/header/app-header";
import VoiceNoteDetails from "~/components/features/voice-notes/details/voice-note-details";
import { VoiceNoteList } from "~/components/features/voice-notes/voice-note-list";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "~/components/ui/resizable";

export default function NotesPage() {
  return (
    <div>
      <AppHeader>Manage Notes</AppHeader>
      <ResizablePanelGroup direction="horizontal" className="overflow-y-hidden">
        <ResizablePanel defaultSize={1} className="h-[calc(100vh-4rem)] p-4">
          <VoiceNoteList />
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize={1} className="h-[calc(100vh-4rem)] p-4">
          <VoiceNoteDetails />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
