import { TranscriptionChannel } from "~/types/transcription-types";

interface TranscriptDebugButtonsProps {
  addTestTranscript: (
    channel: TranscriptionChannel,
    message: string,
    isFinal?: boolean
  ) => void;
  clearTranscripts: () => void;
  setCurrSysLine: (line: any) => void;
  setCurrUserLine: (line: any) => void;
}

export function TranscriptDebugButtons({
  addTestTranscript,
  clearTranscripts,
  setCurrSysLine,
  setCurrUserLine,
}: TranscriptDebugButtonsProps) {
  return (
    <div className="flex flex-wrap gap-1 mb-4 p-2 border rounded">
      <button
        onClick={() =>
          addTestTranscript(
            TranscriptionChannel.System,
            "This is a new system message."
          )
        }
        className="px-2 py-1 bg-blue-500 text-white rounded text-xs"
      >
        Add System
      </button>
      <button
        onClick={() =>
          addTestTranscript(
            TranscriptionChannel.Microphone,
            "This is a new user message."
          )
        }
        className="px-2 py-1 bg-green-500 text-white rounded text-xs"
      >
        Add User
      </button>
      <button
        onClick={() =>
          addTestTranscript(
            TranscriptionChannel.System,
            "Non-final message...",
            false
          )
        }
        className="px-2 py-1 bg-yellow-500 text-white rounded text-xs"
      >
        Non-Final Sys
      </button>
      <button
        onClick={() =>
          addTestTranscript(
            TranscriptionChannel.Microphone,
            "Non-final user...",
            false
          )
        }
        className="px-2 py-1 bg-orange-500 text-white rounded text-xs"
      >
        Non-Final User
      </button>
      <button
        onClick={() => {
          clearTranscripts();
          setCurrSysLine(null);
          setCurrUserLine(null);
        }}
        className="px-2 py-1 bg-red-500 text-white rounded text-xs"
      >
        Clear All
      </button>
    </div>
  );
}
