import {
  Calendar,
  ChevronDown,
  Computer,
  FolderOpen,
  Scroll,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { Button } from "~/components/ui/button";
import { getSymlink } from "~/lib/tauri/symlinks-storage";
import { getCompactDatetime } from "~/lib/utils";
import type { VoiceNote } from "~/types/voice-note-types";
import TranscriptDialog from "./transcript-dialog";
import { Command } from "@tauri-apps/plugin-shell";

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
            <span>
              {voiceNote.action_results.length} action
              {voiceNote.action_results.length === 1 ? "" : "s"}
            </span>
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
            onClick={async () => {
              try {
                const audioSymlink: string = await getSymlink(voiceNote.id);
                const cmd = await Command.create("open", ["-R", audioSymlink]);
                await cmd.execute();
              } catch (error) {
                console.error("Error opening file:", error);
              }
            }}
            variant="ghost"
            size="icon"
            className="flex items-center justify-center"
          >
            <FolderOpen className="h-4 w-4 text-neutral-500" />
          </Button>
        </div>
      </div>
    </div>
  );
};
