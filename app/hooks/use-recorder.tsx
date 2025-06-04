import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { create } from "zustand";
import {
  stopRecording as stopRecordingIpc,
  startRecording as startRecordingIpc,
  mute as muteIpc,
  unmute as unmuteIpc,
} from "~/lib/ipc";
import {
  getPersistentValue,
  PersistentKeys,
} from "~/lib/tauri/persistent-storage";
import { getUserUsage } from "~/services/backend/user-service";
import { useAuth } from "~/stores/use-auth";
import { queryClient } from "~/lib/query-client";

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

export const useRecorder = create<RecorderState>((set, get) => {
  let intervalId: NodeJS.Timeout | null = null;
  let accumulatedDuration = 0; // running total of unmuted time
  let lastUnmutedStart: number | null = null;

  const updateDuration = () => {
    if (get().isRecording && !get().muted && lastUnmutedStart != null) {
      const now = Date.now();
      const newDuration = accumulatedDuration + (now - lastUnmutedStart);
      set({ duration: newDuration });
    }
  };

  const startTimer = () => {
    if (intervalId) clearInterval(intervalId);
    intervalId = setInterval(updateDuration, 100);
  };

  const stopTimer = () => {
    if (intervalId) clearInterval(intervalId);
    intervalId = null;
  };

  // todo: this handleLimitCheck is not robust enough. doesn't check the server.
  const handleLimitCheck = async (): Promise<boolean> => {
    const data = queryClient.getQueryData<number>(["userUsage"]);
    const subscription = await getPersistentValue(
      PersistentKeys.SubscriptionPlan
    );
    if (data && data / 60 >= 300 && subscription !== "EXECUTIVE") {
      toast(
        "📢 You have reached your monthly limit. Please upgrade to continue."
      );
      return false;
    }
    return true;
  };

  return {
    isRecording: false,
    hasRecorded: false,
    muted: false,
    duration: 0,

    startRecording: async () => {
      const allowed = await handleLimitCheck();
      if (!allowed) return;
      unmuteIpc();
      startRecordingIpc();
      accumulatedDuration = 0;
      lastUnmutedStart = Date.now();
      set({
        isRecording: true,
        hasRecorded: true,
        muted: false,
        duration: 0,
      });
      startTimer();
    },

    stopRecording: () => {
      stopRecordingIpc();
      if (lastUnmutedStart) {
        accumulatedDuration += Date.now() - lastUnmutedStart;
      }
      lastUnmutedStart = null;
      set({
        isRecording: false,
        muted: false,
        hasRecorded: false,
        duration: accumulatedDuration,
      });
      stopTimer();
    },

    mute: () => {
      muteIpc();
      const now = Date.now();
      if (lastUnmutedStart) {
        accumulatedDuration += now - lastUnmutedStart;
      }
      lastUnmutedStart = null;
      set({ muted: true });
    },

    unmute: () => {
      unmuteIpc();
      lastUnmutedStart = Date.now();
      set({ muted: false });
    },

    discardRecording: () => {
      stopRecordingIpc();
      accumulatedDuration = 0;
      lastUnmutedStart = null;
      set({
        isRecording: false,
        hasRecorded: false,
        muted: false,
        duration: 0,
      });
      stopTimer();
    },

    setIsRecording: (isRecording: boolean) => set({ isRecording }),

    setHasRecorded: (hasRecorded: boolean) => set({ hasRecorded }),

    setDuration: (duration: number) => set({ duration }),
  };
});
