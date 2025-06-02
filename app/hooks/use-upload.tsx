import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { getRecordingUrls, uploadAudio } from "~/lib/ipc";
import { processRecordingUrls } from "~/lib/tauri/ffmpeg";
import {
  getPersistentValue,
  PersistentKeys,
} from "~/lib/tauri/persistent-storage";
import { useAuth } from "~/stores/use-auth";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import { useRecorder } from "./use-recorder";
import type { UploadAudioResponse } from "~/types/audio-upload-types";
import { VoiceNote } from "~/types/voice-note-types";
import { setSymlink } from "~/lib/tauri/symlinks-storage";

export function useUpload() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { userId, accessToken } = useAuth();
  const { isRecording, stopRecording, setHasRecorded } = useRecorder();

  const {
    isNoteUploading: isNoteLoading,
    setIsNoteUploading: setIsNoteLoading,
  } = useVoiceNoteStore();

  const handleLimitCheck = async (): Promise<boolean> => {
    const usage = queryClient.getQueryData<number>(["userUsage", userId]);

    const subscription = await getPersistentValue(
      PersistentKeys.SubscriptionPlan
    );

    if (usage && usage / 60 >= 300 && subscription !== "EXECUTIVE") {
      toast(
        "📢 You have reached your monthly limit. Please upgrade to continue."
      );
      return false;
    }
    return true;
  };

  const handleSubmit = async () => {
    if (isRecording) stopRecording();
    setHasRecorded(false);

    const allowed = await handleLimitCheck();
    if (!allowed) return;

    try {
      const urls = await getRecordingUrls();
      const url = await processRecordingUrls(urls);

      console.log("URL for upload:", url);

      if (url && userId && accessToken) {
        setIsNoteLoading(true);
        await uploadAudio(url, userId, accessToken, "")
          .then(async (result) => {
            const parsedResult: UploadAudioResponse = JSON.parse(result);
            console.log("Audio uploaded successfully", parsedResult);
            if (parsedResult.success === true) {
              console.log("GOOSE");
              const newNote = VoiceNote.parse(parsedResult.data);
              console.log(`Setting symlink for ${newNote.id} to ${url}`);
              await setSymlink(newNote.id, url);
            } else {
              console.log("CHICKEN");
            }
          })
          .catch((e) => {
            console.error("Error in uploadAudio for audio upload", e);
          });
      } else {
        console.error("Missing info: URL, userId, or accessToken");
      }
    } catch (error) {
      console.error("Error during upload:", error);
    } finally {
      setIsNoteLoading(false);
    }

    await queryClient.invalidateQueries({ queryKey: ["userUsage", userId] });
    toast("Recording submitted.");
    navigate("/notes");
  };

  return {
    handleSubmit,
    isNoteLoading,
  };
}
