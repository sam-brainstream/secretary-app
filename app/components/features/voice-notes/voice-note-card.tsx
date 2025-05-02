import { Clock, Hourglass, Mic, Moon, Sun } from "lucide-react";
import { z } from "zod";
import { cn, getCompactDatetime, secondsToMinutes } from "~/lib/utils";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import { VoiceNote } from "~/types/voice-note-types";
import { useMeasure } from "@uidotdev/usehooks";
import { getLucideIconElement } from "~/lib/icon";

type VoiceNoteProps = {
  note: z.infer<typeof VoiceNote>;
  className?: string;
};

export function VoiceNoteCard({ note, className }: VoiceNoteProps) {
  const { setVoiceNote } = useVoiceNoteStore(); // Use the store to set the voice note

  // We track the width of the card component to change depending
  // on the size of the resizable.
  const [ref, { width }] = useMeasure();
  const isCompact = width! < 420;

  const durationInMinutes =
    secondsToMinutes(note.audio_file.duration) || "< 1 ";

  return (
    <div
      ref={ref}
      className={cn(
        className,
        "flex flex-col sm:flex-row items-center rounded-lg cursor-pointer border border-1 shadow-xs border-neutral-100 my-4"
      )}
      onClick={() => setVoiceNote(note)} // Update the store with the selected note
    >
      <div className="m-4 flex-shrink-0">
        {/* <Mic className="h-11 w-11 text-stone-600 rounded-sm p-2 border bg-stone-50 border-stone-50 border-2" /> */}
        {getLucideIconElement(note.icon, {
          className:
            "h-11 w-11 text-stone-600 rounded-sm p-2 border bg-stone-50 border-stone-50 border-2",
        })}
      </div>
      <div className="flex flex-col pr-4 py-3 w-full">
        <div className={cn("truncate font-medium", isCompact && "text-sm")}>
          {note.title}
        </div>
        <div
          className={cn("text-sm flex items-center", isCompact && "text-xs")}
        >
          {new Date(note.created_at).getHours() >= 12 ? (
            <Moon className="mr-1 text-xs w-3" />
          ) : (
            <Sun className="mr-1 text-xs w-3" />
          )}
          <span className="whitespace-nowrap font-light">
            {getCompactDatetime(note.created_at)}
          </span>

          <Hourglass className="ml-2 mr-1 text-xs w-3 font-light" />
          <span className="text-md">
            {durationInMinutes} minute{Number(durationInMinutes) > 1 ? "s" : ""}
          </span>
        </div>
      </div>
    </div>
  );
}
