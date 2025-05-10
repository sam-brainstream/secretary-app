import { Calendar, Hourglass, Scroll } from "lucide-react";
import { getCompactDatetime, secondsToMinutes } from "~/lib/utils";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import EditableTitle from "../editable-title";
import { Button } from "~/components/ui/button";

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
      {voiceNote.action_results.length} results
      <Button onClick={() => console.log(voiceNote.action_results)}>
        View Results
      </Button>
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
      <div className="ml-1 mt-2 mb-2 text-sm text-neutral-800 p-4 shadow-xs rounded-lg border border-neutral-100 overflow-y-scroll max-h-24">
        {voiceNote.about}
      </div>
    </header>
  );
}
