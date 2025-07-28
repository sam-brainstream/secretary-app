import {
  TranscriptionChannel,
  type LiveTranscriptionResult,
} from "~/types/transcription-types";
import { z } from "zod";
import { cn } from "~/lib/utils";

type TranscriptLineProps = z.infer<typeof LiveTranscriptionResult>;

export default function TranscriptLine({
  text,
  channel,
  final,
}: TranscriptLineProps) {
  const isUser = channel === TranscriptionChannel.Microphone;
  return (
    <div className="flex flex-col">
      <div className="text-xs text-neutral-600">
        {isUser ? "You" : "System"}
      </div>{" "}
      <div
        className={cn(
          !isUser && "bg-neutral-100",
          "text-sm text-neutral-700 p-2 rounded-md"
        )}
      >
        {text}
      </div>
    </div>
  );
}
