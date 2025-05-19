import { z } from "zod";
import { create } from "zustand";
import { VoiceNote } from "~/types/voice-note-types";
import { SmartActionResult } from "~/types/smart-action-types";
interface VoiceNoteState {
  voiceNote: z.infer<typeof VoiceNote> | null;
  isNoteUploading: boolean;
  setVoiceNote: (note: z.infer<typeof VoiceNote>) => void;
  setVoiceNoteTitle: (title: string) => void;
  deleteActionResult: (actionId: string) => void;
  addActionResult: (actionResult: z.infer<typeof SmartActionResult>) => void;
  setIsNoteUploading: (val: boolean) => void;
}

export const useVoiceNoteStore = create<VoiceNoteState>((set) => ({
  voiceNote: null,
  isNoteUploading: false,
  setVoiceNote: (note) => set({ voiceNote: note }),
  setVoiceNoteTitle: (title) =>
    set((state) => ({
      voiceNote: state.voiceNote ? { ...state.voiceNote, title } : null,
    })),
  addActionResult: (actionResult) =>
    set((state) => ({
      voiceNote: state.voiceNote
        ? {
            ...state.voiceNote,
            action_results: [
              ...(state.voiceNote.action_results || []),
              actionResult,
            ],
          }
        : null,
    })),
  deleteActionResult: (actionId) =>
    set((state) => ({
      voiceNote: state.voiceNote
        ? {
            ...state.voiceNote,
            action_results: state.voiceNote.action_results.filter(
              (result) => result.action_id !== actionId
            ),
          }
        : null,
    })),
  setIsNoteUploading: (val: boolean) => set({ isNoteUploading: val }),
}));
