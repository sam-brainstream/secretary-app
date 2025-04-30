import { Trash2, Upload } from "lucide-react";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import { useDialogStore } from "~/hooks/use-dialog";
import {
  getCombinedURL,
  startSystemRecording,
  stopSystemRecording,
  tapAll,
  unTapAll,
  uploadAudio,
} from "~/lib/ipc";
import { ConfirmationDialog } from "../app/confirmation-dialog";
import RecorderCircles from "./recorder-circles";

import { useNavigate } from "react-router";
import { toast } from "sonner";
import { useAuth } from "~/stores/use-auth";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import { useQueryClient } from "@tanstack/react-query";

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
  const [isRecording, setIsRecording] = useState(false);

  // Get the user ID from authentication context
  // const { userId, getToken } = useAuth();

  // State to track if a recording has been made
  const [hasRecorded, setHasRecorded] = useState(false);

  // Dialog store functions for opening and closing dialogs
  const openDialog = useDialogStore((state) => state.openDialog);
  const closeDialog = useDialogStore((state) => state.closeDialog);

  // Navigation hook for redirecting users
  const navigate = useNavigate();

  // User hook
  const { userId, accessToken } = useAuth();
  // User note hook
  const { isNoteLoading, setIsNoteLoading } = useVoiceNoteStore();

  const queryClient = useQueryClient();

  /**
   * Handles the click event for starting or stopping the recording.
   * Toggles the recording state and updates the UI accordingly.
   */
  const handleClick = () => {
    setHasRecorded(true);
    setIsRecording(!isRecording);
    isRecording
      ? stopSystemRecording() // Stop recording
      : (tapAll(), startSystemRecording()); // Start recording
  };

  /**
   * Handles the submission of the recorded audio.
   * Uploads the audio to the server and navigates to the notes page.
   */
  const handleSubmit = async () => {
    // const token = await getToken();
    setHasRecorded(false);
    try {
      const url = await getCombinedURL(); // Get the combined audio URL
      console.log("Combined URL:", url);
      console.log("User ID:", userId);
      if (url && userId && accessToken) {
        setIsNoteLoading(true);
        await uploadAudio(url, userId, accessToken, "").then(() => {
          setIsNoteLoading(false);
          console.log("Audio uploaded successfully");
        }); // Upload the audio
      } else {
        console.error(
          "Submission failed: URL, User ID, or Access Token is missing."
        );
      }
    } catch (error) {
      console.error("Error during upload:", error);
    }
    toast("Recording submitted."); // Show success message
    navigate("/notes"); // Redirect to notes page
  };

  /**
   * Handles the discard action for the recorded audio.
   * Opens a confirmation dialog and discards the recording if confirmed.
   */
  const handleDiscard = () => {
    openDialog(
      () => {
        closeDialog(); // Close the dialog
        toast("Recording discarded."); // Show discard message
      },
      () => {}
    );
  };

  return (
    <div className="flex flex-col static flex items-center justify-center">
      <RecorderCircles
        onClick={handleClick}
        mode={mode}
        isRecording={isRecording}
      />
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
