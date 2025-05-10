import { z } from "zod";
import { create } from "zustand";
import { VoiceNote } from "~/types/voice-note-types";

interface VoiceNoteState {
  voiceNote: z.infer<typeof VoiceNote> | null;
  notes: z.infer<typeof VoiceNote>[];
  voiceNoteCount: number;
  isNoteLoading: boolean;
  setVoiceNote: (note: z.infer<typeof VoiceNote>) => void;
  setNotes: (notes: z.infer<typeof VoiceNote>[]) => void;
  clearVoiceNote: () => void;
  setVoiceNoteTitle: (title: string) => void;
  deleteNoteById: (id: string) => void;
  deleteActionResult: (actionId: string) => void;
  addActionResult: (actionResult: any) => void;
  setVoiceNoteCount: (val: number) => void;
  setIsNoteLoading: (val: boolean) => void;
}

export const useVoiceNoteStore = create<VoiceNoteState>((set) => ({
  voiceNote: null,
  notes: [],
  voiceNoteCount: -1,
  isNoteLoading: false,
  setVoiceNote: (note) => set({ voiceNote: note }),
  setNotes: (notes) => set({ notes }),
  clearVoiceNote: () => set({ voiceNote: null }),
  setVoiceNoteTitle: (title) =>
    set((state) => ({
      voiceNote: state.voiceNote ? { ...state.voiceNote, title } : null,
      notes: state.notes.map((note) =>
        note.id === state.voiceNote?.id ? { ...note, title } : note
      ),
    })),
  deleteNoteById: (id) =>
    set((state) => ({
      notes: state.notes.filter((note) => note.id !== id),
      voiceNote: state.voiceNote?.id === id ? null : state.voiceNote,
    })),
  deleteActionResult: (actionId) =>
    set((state) => ({
      voiceNote: state.voiceNote
        ? {
            ...state.voiceNote,
            action_results: state.voiceNote.action_results?.filter(
              (action) => action.action_id !== actionId
            ),
          }
        : null,
      notes: state.notes.map((note) =>
        note.id === state.voiceNote?.id
          ? {
              ...note,
              action_results: note.action_results?.filter(
                (action) => action.action_id !== actionId
              ),
            }
          : note
      ),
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
      notes: state.notes.map((note) =>
        note.id === state.voiceNote?.id
          ? {
              ...note,
              action_results: [...(note.action_results || []), actionResult],
            }
          : note
      ),
    })),
  setVoiceNoteCount: (val) => set({ voiceNoteCount: val }),
  setIsNoteLoading: (val: boolean) => set({ isNoteLoading: val }),
}));
