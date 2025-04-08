import { create } from "zustand";

interface RecorderState {
  isRecording: boolean;
  isPaused: boolean;
  audioUrl: string | null;
  error: string | null;
  startRecording: () => void;
  stopRecording: () => Promise<void>;
  pauseRecording: () => void;
  resumeRecording: () => void;
  clearRecording: () => void;
}

export const useRecorderStore = create<RecorderState>((set, get) => {
  let mediaRecorder: MediaRecorder | null = null;
  let chunks: Blob[] = [];

  return {
    isRecording: false,
    isPaused: false,
    audioUrl: null,
    error: null,
    startRecording: () => {
      if (get().isRecording) return;

      set({ isRecording: true, error: null, audioUrl: null });
      chunks = [];

      navigator.mediaDevices
        .getUserMedia({ audio: true })
        .then((stream) => {
          mediaRecorder = new MediaRecorder(stream);

          mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
              chunks.push(event.data);
            }
          };

          mediaRecorder.onstop = () => {
            const audioBlob = new Blob(chunks, { type: "audio/webm" });
            const url = URL.createObjectURL(audioBlob);
            set({ isRecording: false, isPaused: false, audioUrl: url });
          };

          mediaRecorder.onerror = (event) => {
            console.error(event);
            set({ error: "An error occurred during recording." });
          };

          mediaRecorder.start();
        })
        .catch((err) => {
          console.error(err);
          set({ error: "Could not access the microphone." });
        });
    },
    stopRecording: () => {
      return new Promise<void>((resolve) => {
        if (!get().isRecording || !mediaRecorder) {
          resolve();
          return;
        }

        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(chunks, { type: "audio/webm" });
          const url = URL.createObjectURL(audioBlob);
          set({ isRecording: false, isPaused: false, audioUrl: url });

          // Stop all tracks to release the microphone and remove the icon
          mediaRecorder?.stream.getTracks().forEach((track) => track.stop());

          resolve();
        };

        mediaRecorder.stop();
      });
    },
    pauseRecording: () => {
      if (get().isRecording && !get().isPaused && mediaRecorder) {
        mediaRecorder.pause();
        set({ isPaused: true });
      }
    },
    resumeRecording: () => {
      if (get().isRecording && get().isPaused && mediaRecorder) {
        mediaRecorder.resume();
        set({ isPaused: false });
      }
    },
    clearRecording: () => {
      if (mediaRecorder && mediaRecorder.state !== "inactive") {
        mediaRecorder.stop();
      }
      chunks = [];
      set({ audioUrl: null, isRecording: false, isPaused: false });
      mediaRecorder = null;
    },
  };
});
