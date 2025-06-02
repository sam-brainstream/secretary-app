import { useState } from "react";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import EditableTitle from "../editable-title";
import { VoiceNoteHeaderControls } from "./voice-note-header-controls";

interface VoiceNoteHeaderProps {
  handleSave: (newTitle: string) => void;
}

export default function VoiceNoteHeader({ handleSave }: VoiceNoteHeaderProps) {
  const [isAboutExpanded, setIsAboutExpanded] = useState(false);
  const { voiceNote } = useVoiceNoteStore();

  const toggleAbout = () => {
    setIsAboutExpanded(!isAboutExpanded);
  };

  if (!voiceNote) {
    return null;
  }

  return (
    <header className="w-full">
      <EditableTitle onSave={handleSave}>
        <h1 className="text-2xl font-medium mb-2">{voiceNote.title}</h1>
      </EditableTitle>

      <VoiceNoteHeaderControls voiceNote={voiceNote} />
    </header>
  );
}
