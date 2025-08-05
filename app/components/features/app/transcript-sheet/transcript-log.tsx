import ScrollToBottom from "react-scroll-to-bottom";
import useTranscriptStore from "~/stores/use-transcript-store";
import TranscriptLine from "./transcript-line";
import { useEffect, useState, useMemo } from "react";
import {
  TranscriptionChannel,
  type LogBlock,
} from "~/types/transcription-types";
import { v4 as uuidv4 } from "uuid";
import z from "zod";
import { TranscriptDebugButtons } from "./transcript-debug-menu";
import { isLocalDevelopment } from "~/lib/dev";

export default function TranscriptLog() {
  const { transcripts, clearTranscripts, addTranscript } = useTranscriptStore();
  const [currSysLine, setCurrSysLine] = useState<string | null>(
    "I'm not entirely sure what you mean, can you clarify?"
  );
  const [currUserLine, setCurrUserLine] = useState<string | null>(null);

  const blocks = useMemo(() => {
    const initialBlocks: z.infer<typeof LogBlock>[] = [];
    const finalTranscripts = transcripts.filter((t) => t.final);
    const derivedBlocks = [...initialBlocks];

    finalTranscripts.forEach((transcript) => {
      const lastBlock = derivedBlocks[derivedBlocks.length - 1];
      if (!lastBlock || lastBlock.channel !== transcript.channel) {
        derivedBlocks.push({
          id: uuidv4(),
          text: transcript.text,
          channel: transcript.channel as TranscriptionChannel,
        });
      } else {
        lastBlock.text += " " + transcript.text;
      }
    });

    return derivedBlocks;
  }, [transcripts]);

  useEffect(() => {
    const latestTranscript = transcripts[transcripts.length - 1];
    if (latestTranscript && !latestTranscript.final) {
      if (latestTranscript.channel === TranscriptionChannel.System) {
        setCurrSysLine(latestTranscript.text);
        setCurrUserLine(null);
      } else {
        setCurrUserLine(latestTranscript.text);
        setCurrSysLine(null);
      }
    } else {
      setCurrSysLine(null);
      setCurrUserLine(null);
    }
  }, [transcripts]);

  const addTestTranscript = (
    channel: TranscriptionChannel,
    text: string,
    final: boolean = true
  ) => {
    addTranscript({
      text,
      channel,
      final,
    });
  };

  return (
    <div className="flex flex-col gap-2 p-4">
      {isLocalDevelopment() && (
        <TranscriptDebugButtons
          addTestTranscript={addTestTranscript}
          clearTranscripts={clearTranscripts}
          setCurrSysLine={setCurrSysLine}
          setCurrUserLine={setCurrUserLine}
        />
      )}

      {/* Replace scrollable area with ScrollToBottom */}
      <ScrollToBottom className="flex-1 overflow-y-auto max-h-[70vh] p-2 rounded">
        {blocks.map((block) => (
          <TranscriptLine
            key={block.id}
            text={block.text}
            channel={block.channel as TranscriptionChannel}
            final={true}
          />
        ))}

        {currUserLine && (
          <TranscriptLine
            key="current-user-line"
            text={currUserLine}
            channel={TranscriptionChannel.Microphone}
            final={false}
          />
        )}
        {currSysLine && (
          <TranscriptLine
            key="current-system-line"
            text={currSysLine}
            channel={TranscriptionChannel.System}
            final={false}
          />
        )}
      </ScrollToBottom>
    </div>
  );
}
