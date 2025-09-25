import { useState } from "react";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import EditableTitle from "../editable-title";
import { VoiceNoteHeaderControls } from "./voice-note-header-controls";

interface VoiceNoteHeaderProps {
  handleSave: (newTitle: string) => void;
}

export default function VoiceNoteHeader({ handleSave }: VoiceNoteHeaderProps) {
  const { voiceNote } = useVoiceNoteStore();

  if (!voiceNote) {
    return null;
  }

  return (
    <header className="w-full">
      <EditableTitle onSave={handleSave}>
        <h1 className="text-2xl font-medium mb-2">{voiceNote.title}</h1>
      </EditableTitle>

      <VoiceNoteHeaderControls voiceNote={voiceNote} />
      {voiceNote.about && (
        <div
          id="voice-note-about-section"
          className={`ml-1 mt-2 mb-4 text-sm text-neutral-800 p-4 shadow-xs rounded-lg border border-neutral-100`}
        >
          {voiceNote.about}
        </div>
      )}
    </header>
  );
}
