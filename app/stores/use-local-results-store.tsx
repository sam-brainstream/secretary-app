import { z } from "zod";
import { create } from "zustand";
import { VoiceNote } from "~/types/voice-note-types";

interface LocalResultsState {
  contents: Record<string, Record<string, string>>; // Directly store strings
  setActionContent: (
    note_id: string,
    action_id: string,
    content: string
  ) => void;
  getActionContent: (note_id: string, action_id: string) => string;
}

export const useLocalResultsStore = create<LocalResultsState>((set, get) => ({
  contents: {},
  setActionContent: (note_id: string, action_id: string, content: string) => {
    set((state) => ({
      contents: {
        ...state.contents,
        [note_id]: {
          ...state.contents[note_id],
          [action_id]: content, // Directly assign the string
        },
      },
    }));
  },
  getActionContent: (note_id, action_id) => {
    return get().contents[note_id]?.[action_id] || ""; // Directly return the string
  },
}));
