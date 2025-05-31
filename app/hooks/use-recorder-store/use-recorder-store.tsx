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
  duration: number;
  setDuration: (duration: number) => void;
}

export const useRecorderStore = create<RecorderState>((set, get) => {
  let intervalId: NodeJS.Timeout | null = null;

  const updateDuration = () => {
    const state = get();
    if (state.isRecording && !state.muted) {
      set({ duration: state.duration + 1 });
    }
  };

  const startTimer = () => {
    if (intervalId) clearInterval(intervalId);
    intervalId = setInterval(updateDuration, 1000);
  };

  const stopTimer = () => {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  };

  return {
    isRecording: false,
    hasRecorded: false,
    muted: false,
    duration: 0,
    startRecording: () => {
      startRecordingIpc();
      set({ isRecording: true });
      set({ hasRecorded: true });
      set({ muted: false });
      set({ duration: 0 });
      startTimer();
    },

    stopRecording: () => {
      stopRecordingIpc();
      set({ isRecording: false });
      set({ muted: false });
      set({ hasRecorded: false });
      stopTimer();
      // Duration will remain at its current value until reset
    },

    mute: () => {
      muteIpc();
      set({ muted: true });
      // Timer continues running but duration won't increment while muted
    },

    unmute: () => {
      unmuteIpc();
      set({ muted: false });
      // Duration will start incrementing again
    },

    setIsRecording: (isRecording: boolean) => {
      set({ isRecording });
    },

    setHasRecorded: (hasRecorded: boolean) => {
      set({ hasRecorded });
    },

    discardRecording: () => {
      stopRecordingIpc();
      set({ isRecording: false });
      set({ hasRecorded: false });
      set({ muted: false });
      set({ duration: 0 });
      stopTimer();
    },

    setDuration: (duration: number) => {
      set({ duration });
    },
  };
});
