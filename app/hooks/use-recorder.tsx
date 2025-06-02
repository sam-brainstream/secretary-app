import { create } from "zustand";
import {
  stopRecording as stopRecordingIpc,
  startRecording as startRecordingIpc,
  mute as muteIpc,
  unmute as unmuteIpc,
} from "~/lib/ipc";

interface RecorderState {
  startRecording: () => void;
  stopRecording: () => void;
  discardRecording: () => void;
  mute: () => void;
  unmute: () => void;
  setIsRecording: (isRecording: boolean) => void;
  setHasRecorded: (hasRecorded: boolean) => void;
  isRecording: boolean;
  hasRecorded: boolean;
  muted: boolean;
  duration: number; // in milliseconds
  setDuration: (duration: number) => void;
}

export const useRecorder = create<RecorderState>((set, get) => {
  let intervalId: NodeJS.Timeout | null = null;
  let startTimestamp: number | null = null;

  const updateDuration = () => {
    const now = Date.now();
    if (get().isRecording && !get().muted && startTimestamp != null) {
      set({ duration: now - startTimestamp });
    }
  };

  const startTimer = () => {
    startTimestamp = Date.now();
    if (intervalId) clearInterval(intervalId);
    intervalId = setInterval(updateDuration, 100);
  };

  const stopTimer = () => {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
    startTimestamp = null;
  };

  return {
    isRecording: false,
    hasRecorded: false,
    muted: false,
    duration: 0,

    startRecording: () => {
      unmuteIpc();
      startRecordingIpc();
      set({ isRecording: true, hasRecorded: true, muted: false, duration: 0 });
      startTimer();
    },

    stopRecording: () => {
      stopRecordingIpc();
      set({ isRecording: false, muted: false, hasRecorded: false });
      stopTimer();
    },

    mute: () => {
      muteIpc();
      set({ muted: true });
    },

    unmute: () => {
      unmuteIpc();
      set({ muted: false });
    },

    setIsRecording: (isRecording: boolean) => set({ isRecording }),

    setHasRecorded: (hasRecorded: boolean) => set({ hasRecorded }),

    discardRecording: () => {
      stopRecordingIpc();
      set({
        isRecording: false,
        hasRecorded: false,
        muted: false,
        duration: 0,
      });
      stopTimer();
    },

    setDuration: (duration: number) => set({ duration }),
  };
});
