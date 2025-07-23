import { create } from 'zustand'
import { listen, type UnlistenFn } from '@tauri-apps/api/event'
import { z } from 'zod'
import { LiveTranscriptionResult, TranscriptionResult } from '../types/transcription-types'
import { v4 as uuidv4 } from 'uuid'

type TranscriptionResult = z.infer<typeof TranscriptionResult>

interface TranscriptStore {
  transcripts: TranscriptionResult[]
  isListening: boolean
  unlisten: UnlistenFn | null
  startListening: () => Promise<void>
  stopListening: () => void
  clearTranscripts: () => void
}

const useTranscriptStore = create<TranscriptStore>((set, get) => ({
  transcripts: [] as z.infer<typeof TranscriptionResult>[],
  isListening: false,
  unlisten: null,

  startListening: async () => {
    if (get().isListening) return

    const unlisten = await listen('transcript-event', (event) => {
      // Validate with zod before using the payload
      const parseResult = LiveTranscriptionResult.safeParse(event.payload)
      if (!parseResult.success) return

      const transcript = parseResult.data

      set(state => {
          const newTranscripts = [
              ...state.transcripts,
              {
                  id: uuidv4(),
                  timestamp: new Date().toISOString(),
                  ...transcript,
              } as TranscriptionResult,
          ]

          // Sliding window to prevent memory bloat
          return {
              transcripts: newTranscripts.slice(-1000),
              isListening: true,
          }
      })
    })

    // Store unlisten function for cleanup
    set({ unlisten, isListening: true })
  },

  stopListening: () => {
    const { unlisten } = get()
    if (unlisten) {
      unlisten()
      set({ unlisten: null, isListening: false })
    }
  },

  clearTranscripts: () => set({ transcripts: [] }),
}))

export default useTranscriptStore