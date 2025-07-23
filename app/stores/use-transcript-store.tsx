import { create } from "zustand";
import { z } from "zod";
import {
  TranscriptionResult,
  LiveTranscriptionResult,
} from "../types/transcription-types";
import { v4 as uuidv4 } from "uuid";

type TranscriptionResult = z.infer<typeof TranscriptionResult>;

interface TranscriptStore {
  transcripts: TranscriptionResult[];
  addTranscript: (transcript: z.infer<typeof LiveTranscriptionResult>) => void;
  clearTranscripts: () => void;
}

const useTranscriptStore = create<TranscriptStore>((set, get) => ({
  transcripts: [] as z.infer<typeof TranscriptionResult>[],

  addTranscript: (transcript) => {
    set((state) => {
      const newTranscript: TranscriptionResult = {
        ...transcript,
        id: uuidv4(),
        timestamp: new Date().toISOString(),
      };

      const newTranscripts = [...state.transcripts, newTranscript];

      // Sliding window to prevent memory bloat
      return {
        transcripts: newTranscripts.slice(-1000),
      };
    });
  },

  clearTranscripts: () => set({ transcripts: [] }),
}));

export default useTranscriptStore;
