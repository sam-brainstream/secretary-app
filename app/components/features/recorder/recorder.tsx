import { useQuery } from "@tanstack/react-query";
import { Trash2, Upload } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import { useDialogStore } from "~/hooks/use-dialog";
import { processRecordingUrls } from "~/lib/tauri/ffmpeg";
import { getRecordingUrls, uploadAudio } from "~/lib/ipc";
import {
  getPersistentValue,
  PersistentKeys,
} from "~/lib/tauri/persistent-storage";
import { getUserUsage } from "~/services/backend/user-service";
import { useAuth } from "~/stores/use-auth";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import { ConfirmationDialog } from "../app/confirmation-dialog";
import RecorderCircles from "./recorder-circles";
import { useRecorder } from "~/hooks/use-recorder";
import { VoiceNote } from "~/types/voice-note-types";
import { setSymlink } from "~/lib/tauri/symlinks-storage";
import type { UploadAudioResponse } from "~/types/audio-upload-types";

type RecorderProps = {
  mode: "default" | "scribe";
};

/**
 * Recorder component for handling audio recording functionality.
 *
 * @param {RecorderProps} props - The properties for the Recorder component.
 * @returns {JSX.Element} The rendered Recorder component.
 */
export default function Recorder({ mode = "default" }: RecorderProps) {
  // State to track if recording is in progress
  const {
    isRecording,
    muted,
    setIsRecording,
    setHasRecorded,
    hasRecorded,
    stopRecording,
    startRecording,
    mute,
    unmute,
    discardRecording,
  } = useRecorder();

  // Get the user ID from authentication context
  const { userId, accessToken } = useAuth();

  // Dialog store functions for opening and closing dialogs
  const openDialog = useDialogStore((state) => state.openDialog);
  const closeDialog = useDialogStore((state) => state.closeDialog);

  // Navigation hook for redirecting users
  const navigate = useNavigate();

  // User note hook
  const {
    isNoteUploading: isNoteLoading,
    setIsNoteUploading: setIsNoteLoading,
  } = useVoiceNoteStore();

  // Get user usage from react-query
  const { data: usage, refetch: refetchUsage } = useQuery({
    queryKey: ["userUsage", userId],
    queryFn: () => getUserUsage(userId || "", accessToken || ""),
    enabled: !!userId && !!accessToken,
    refetchOnWindowFocus: false,
  });

  const handleLimitCheck = async (): Promise<boolean> => {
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

  /**
   * Handles the submission of the recorded audio.
   * This function is responsible for uploading the recorded audio to the server.
   * It first retrieves the combined audio URL, then checks if all necessary
   * information (URL, User ID, Access Token) is available before proceeding
   * with the upload. If successful, it updates the loading state and logs
   * the success message. In case of failure, it logs an error message.
   * Finally, it displays a toast notification and navigates to the notes page.
   */
  const handleSubmit = async () => {
    if (isRecording) {
      stopRecording(); // Stop the recording if it's currently in progress
    }
    // Reset the recorded state to false as the submission process begins
    setHasRecorded(false);
    try {
      await handleLimitCheck();
      // Retrieve the combined audio URL
      const recordingUrls = await getRecordingUrls();
      const url = await processRecordingUrls(recordingUrls);
      console.log("URL for upload:", url);

      // Check if URL, User ID, and Access Token are available
      if (url && userId && accessToken) {
        // Set the note loading state to true to indicate the upload process
        setIsNoteLoading(true);

        // Upload the audio using the provided URL, User ID, and Access Token
        uploadAudio(url, userId, accessToken, "")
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
          })
          .finally(() => {
            setIsNoteLoading(false);
          });
      } else {
        // Log an error if any required information is missing
        console.error(
          "Submission failed: URL, User ID, or Access Token is missing."
        );
      }
    } catch (error) {
      // Log any errors that occur during the upload process
      console.error("Error during upload:", error);
    }
    // Refetch usage
    await refetchUsage();
    // Display a success message to the user
    toast("Recording submitted.");
    // Redirect the user to the notes page
    navigate("/notes");
  };

  /**
   * Handles the discard action for the recorded audio.
   * Opens a confirmation dialog and discards the recording if confirmed.
   */
  const handleDiscard = () => {
    openDialog(
      () => {
        discardRecording();
        closeDialog(); // Close the dialog
        toast("Recording discarded."); // Show discard message
      },
      () => {}
    );
  };

  return (
    <div className="flex flex-col static flex items-center justify-center">
      <RecorderCircles mode={mode} />
      {/* TODO: figure out why audioUrl is not sourcing correctly here */}
      <div className="flex flex-row gap-4 pt-16">
        <Button
          onClick={handleSubmit}
          className="select-none"
          disabled={!hasRecorded} // Disable button if no recording has been made
        >
          <Upload /> Submit
        </Button>
        <Button
          onClick={handleDiscard}
          className="select-none"
          variant={"outline"}
          disabled={!hasRecorded} // Disable button if no recording has been made
        >
          {" "}
          <Trash2 /> Discard
        </Button>
        {/* <Button
          onClick={async () => {
            const rUrl = await getRecordingURL();
            const rDir = await getRecordingDir();
            const cUrl = await getCombinedURL();
            console.log(
              "Recording URL: " +
                rUrl +
                "\nRecording Directory: " +
                rDir +
                "\nCombined URL: " +
                cUrl
            );
          }}
          className="select-none"
        >
          {" "}
          <Folder /> Get URLs
        </Button>
        <Button
          onClick={async () => {
            try {
              const url = await getCombinedURL();
              await uploadAudio(url, "", userId || undefined);
            } catch (error) {
              console.error("Error during upload:", error);
            }
          }}
          className="select-none"
        >
          {" "}
          <UploadCloud /> Debug Upload
        </Button> */}
      </div>
      <div className="mt-4">{}</div>
      <ConfirmationDialog />
    </div>
  );
}
