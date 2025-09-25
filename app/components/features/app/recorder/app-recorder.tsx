import { convertFileSrc } from "@tauri-apps/api/core";
import { resolveResource } from "@tauri-apps/api/path";
import { Check, Mic, Scroll, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import { useUpload } from "~/hooks/use-upload";
import { getTranscriptionServerURL } from "~/lib/dev";
import { startLiveTranscription, stopLiveTranscription } from "~/lib/ipc";
import { useAuth } from "~/stores/use-auth";
import TranscriptSheet from "../transcript-sheet/transcript-sheet";
import { VoiceNote } from "~/types/voice-note-types";
import { createNote } from "~/services/backend/note-service";
import { useQueryClient } from "@tanstack/react-query";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import useTranscriptStore from "~/stores/use-transcript-store";

export default function AppRecorder() {
  const { userId, accessToken } = useAuth();
  const queryClient = useQueryClient();
  // const { isNoteUploading } = useVoiceNoteStore();

  const [isRecording, setIsRecording] = useState(false);

  const startTranscription = () => {
    const url = getTranscriptionServerURL();
    startLiveTranscription({ url, accessToken });
    setIsRecording(true);
    setBlinking(true);
  };

  const stopTranscription = () => {
    stopLiveTranscription();
    setIsRecording(false);
    setBlinking(false);
  };

  const { handleSubmit: handleBatchSubmit } = useUpload();
  const [blinking, setBlinking] = useState(false);

  const handleClickMic = async () => {
    if (!isRecording) {
      // play spoof audio to kickstart CoreAudio ioproc
      const resourcePath = await resolveResource("resources/audio/blank.wav");
      const audio = new Audio(convertFileSrc(resourcePath));
      audio.play().catch((error) => {
        console.error("Error playing audio:", error);
      });
      startTranscription();
    } else {
      stopTranscription();
    }
  };

  const { setIsNoteUploading } = useVoiceNoteStore();
  const { getFormattedTranscripts, clearTranscripts } = useTranscriptStore();

  const handleDeleteSession = () => {
    clearTranscripts();
    stopTranscription();
  };

  async function handleLiveUpload() {
    stopTranscription();
    setIsNoteUploading(true);

    try {
      const transcript = getFormattedTranscripts();
      const rawNote = {
        about: "",
        title: "New Note",
        transcript,
      };

      const note = VoiceNote.omit({ user_id: true }).parse(rawNote);

      await createNote(note, accessToken);
      await queryClient.invalidateQueries({
        queryKey: ["notes", userId, accessToken],
      });

      setIsNoteUploading(false);
      clearTranscripts();
    } catch (error) {
      console.error("Error uploading note:", error);
      setIsNoteUploading(false);
    }
  }

  return (
    <div>
      <div className="cursor-default peer/menu-button w-full overflow-hidden rounded-md p-2 text-left outline-hidden ring-sidebar-ring transition-[width,height,padding] focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 group-has-data-[sidebar=menu-action]/menu-item:pr-8 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground data-[state=open]:hover:bg-sidebar-accent data-[state=open]:hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0 h-8 text-sm border-1 border-neutral-200 gap-0 py-2 bg-neutral-50 text-neutral-800 items-center flex justify-between">
        {/* <div className="flex items-center justify-start">
          <HeaderRecorderTimer />
        </div> */}
        <div className="flex items-center justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={async () => await handleClickMic()}
            className="group size-7 hover:text-orange-500"
          >
            {blinking ? (
              <div className="flex items-center gap-2 relative group">
                <Mic className="size-4 text-primary z-10 group:text-primary" />
                <div className="size-4 animate-ping bg-orange-300 rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
            ) : (
              <Mic className="size-4" />
            )}
          </Button>
          <TranscriptSheet>
            <Button
              variant="ghost"
              size="icon"
              className="group size-7 hover:text-blue-500"
            >
              <Scroll className="size-4 " />
            </Button>
          </TranscriptSheet>

          <Button
            variant="ghost"
            size="icon"
            className="group size-7 hover:text-green-500"
            onClick={handleLiveUpload}
          >
            <Check className="size-4 " />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="group size-7 hover:text-red-500"
            onClick={() => handleDeleteSession()}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
