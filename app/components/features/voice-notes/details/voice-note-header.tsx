import {
  ArrowDown,
  Calendar,
  ChevronDown,
  Hourglass,
  Scroll,
  SquarePen,
} from "lucide-react";
import { useState } from "react";
import { getCompactDatetime, secondsToMinutes } from "~/lib/utils";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import EditableTitle from "../editable-title";
import { Button } from "~/components/ui/button";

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

      <div className="flex flex-row text-sm gap-4">
        <div className="flex items-center justify-center text-center">
          <Calendar className="h-4 w-4 mr-1 text-neutral-500" />
          <span>{getCompactDatetime(voiceNote.created_at)}</span>
        </div>
        <div className="flex items-center justify-center text-center">
          <Hourglass className="h-4 w-4 mr-1 text-neutral-500" />
          <span>{secondsToMinutes(voiceNote.audio_file.duration)} minutes</span>
        </div>
      </div>
      <div
        id="voice-note-about-section" // Added id for aria-controls
        className={`ml-1 mt-2 text-sm text-neutral-800 p-4 shadow-xs rounded-lg border border-neutral-100 overflow-hidden transition-[max-height] duration-250 ease-in-out ${
          isAboutExpanded ? "max-h-96" : "max-h-16"
        }`}
      >
        {voiceNote.about}
      </div>
      <Button
        variant={"ghost"}
        className="w-full text-center justify-center items-center flex cursor-pointer"
        onClick={toggleAbout}
        aria-expanded={isAboutExpanded}
        aria-controls="voice-note-about-section"
      >
        <ChevronDown
          className={`size-5 text-neutral-500 my-1 transition-transform duration-300 ${
            isAboutExpanded ? "rotate-180" : ""
          }`}
        />
      </Button>
    </header>
  );
}
