import { Button } from "~/components/ui/button";
import {
  AudioWaveform,
  Bolt,
  BookOpen,
  Calendar,
  ChevronDown,
  File,
  FolderOpen,
  Hourglass,
  Scroll,
  Zap,
} from "lucide-react";
import { getCompactDatetime, secondsToMinutes } from "~/lib/utils";
import type { VoiceNote } from "~/types/voice-note-types";
import { z } from "zod";
import { useState } from "react";
import TranscriptDialog from "./transcript-dialog";

type Props = {
  voiceNote: z.infer<typeof VoiceNote>;
};

export const VoiceNoteHeaderControls = ({ voiceNote }: Props) => {
  const [isAboutExpanded, setIsAboutExpanded] = useState(false);
  const [isTranscriptDialogOpen, setIsTranscriptDialogOpen] = useState(false);

  const toggleAbout = () => {
    setIsAboutExpanded(!isAboutExpanded);
  };

  const toggleTranscriptDialog = () => {
    setIsTranscriptDialogOpen(!isTranscriptDialogOpen);
  };

  return (
    <div>
      <TranscriptDialog
        isOpen={isTranscriptDialogOpen}
        voiceNote={voiceNote}
        onOpenChange={setIsTranscriptDialogOpen}
      />
      <div className="flex flex-row justify-between text-sm gap-4">
        {/* Left section: non-interactive info */}
        <div className="flex flex-row gap-4">
          <div className="flex items-center text-center">
            <Calendar className="h-4 w-4 mr-1 text-neutral-500" />
            <span>{getCompactDatetime(voiceNote.created_at)}</span>
          </div>
          <div className="flex items-center text-center">
            <Zap className="h-4 w-4 mr-1 text-neutral-500" />
            <span>{voiceNote.action_results.length} actions</span>
          </div>
        </div>

        {/* Right section: interactive buttons */}
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="flex items-center justify-center"
            onClick={toggleTranscriptDialog}
          >
            <Scroll className="h-4 w-4 text-neutral-500" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="flex items-center justify-center"
          >
            <FolderOpen className="h-4 w-4 text-neutral-500" />
          </Button>
        </div>
      </div>
      <div
        id="voice-note-about-section"
        className={`ml-1 mt-2 text-sm text-neutral-800 p-4 shadow-xs rounded-lg border border-neutral-100 overflow-hidden transition-[max-height] duration-250 ease-in-out ${
          isAboutExpanded ? "max-h-96" : "max-h-16"
        }`}
      >
        {voiceNote.about}
      </div>
      <Button
        variant="ghost"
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
    </div>
  );
};
