import useTranscriptStore from "~/stores/use-transcript-store";
import TranscriptLine from "./transcript-line";
import { useEffect, useState } from "react";
import { TranscriptionChannel } from "~/types/transcription-types";

interface TranscriptLogProps {
  // Define any props needed for TranscriptLog
}

export default function TranscriptLog({}: TranscriptLogProps) {
  const { transcripts, clearTranscripts } = useTranscriptStore();
  // Filter transcripts to only include final results
  const [lines, setLines] = useState(
    transcripts.filter((transcript) => transcript.final === true)
  );
  const [currSysLine, setCurrSysLine] = useState<string | null>(null);
  const [curUserLine, setCurUserLine] = useState<string | null>(null);

  useEffect(() => {
    // Get the latest line in the transcript
    if (transcripts.length > 0) {
      const latestLine = transcripts[transcripts.length - 1];
      console.log("Latest Line", latestLine);
      if (
        latestLine.channel === TranscriptionChannel.System &&
        !latestLine.final
      ) {
        setCurrSysLine(latestLine.text);
      } else if (
        latestLine.channel === TranscriptionChannel.Microphone &&
        !latestLine.final
      ) {
        setCurUserLine(latestLine.text);
      }
      if (latestLine.final) {
        setLines((prevLines) => [...prevLines, latestLine]);
        if (latestLine.channel === TranscriptionChannel.System) {
          setCurrSysLine(null);
        }
        if (latestLine.channel === TranscriptionChannel.Microphone) {
          setCurUserLine(null);
        }
      }
    }
  }, [transcripts]);

  return (
    <div className="flex flex-col gap-2 p-4">
      {lines.map((line) => (
        <TranscriptLine key={line.id} {...line} />
      ))}

      {curUserLine && (
        <TranscriptLine
          key="current-user-line"
          text={curUserLine}
          channel={TranscriptionChannel.Microphone}
          final={true}
        />
      )}
      {currSysLine && (
        <TranscriptLine
          key="current-system-line"
          text={currSysLine}
          channel={TranscriptionChannel.System}
          final={true}
        />
      )}
    </div>
  );
}
