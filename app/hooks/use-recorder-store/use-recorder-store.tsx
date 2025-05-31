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
  isRecording: boolean;
  hasRecorded: boolean;
  muted: boolean;
}

export const useRecorderStore = create<RecorderState>((set, get) => {
  return {
    isRecording: get().isRecording,
    hasRecorded: get().hasRecorded,
    muted: get().muted,
    startRecording: () => {
      startRecordingIpc();
      set({ isRecording: true });
      set({ muted: false });
    },

    stopRecording: () => {
      stopRecordingIpc();
      set({ isRecording: false });
      set({ hasRecorded: true });
      set({ muted: false });
    },

    mute: () => {
      muteIpc();
      set({ muted: true });
    },

    unmute: () => {
      unmuteIpc();
      set({ muted: false });
    },

    discardRecording: () => {
      stopRecordingIpc();
      set({ isRecording: false });
      set({ hasRecorded: false });
      set({ muted: false });
    },
  };
});
