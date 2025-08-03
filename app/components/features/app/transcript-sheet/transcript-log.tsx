import useTranscriptStore from "~/stores/use-transcript-store";
import TranscriptLine from "./transcript-line";
import { useEffect, useState } from "react";
import {
  TranscriptionChannel,
  type LogBlock,
} from "~/types/transcription-types";
import { v4 as uuidv4 } from "uuid";
import z from "zod";

interface TranscriptLogProps {}

export default function TranscriptLog({}: TranscriptLogProps) {
  const { transcripts, clearTranscripts } = useTranscriptStore();
  // Filter transcripts to only include final results
  const [lines, setLines] = useState(
    transcripts.filter((transcript) => transcript.final === true)
  );

  const [currSysLine, setCurrSysLine] = useState<string | null>(null);
  const [currUserLine, setCurrUserLine] = useState<string | null>(null);
  const [lastBlockChannel, setLastBlockChannel] = useState<z.infer<
    typeof TranscriptionChannel
  > | null>(null);
  const [blocks, setBlocks] = useState<z.infer<typeof LogBlock>[]>([]);

  useEffect(() => {
    if (transcripts.length > 0) {
      const latestLine = transcripts[transcripts.length - 1];

      // If transcript is not of the same type as current block, create new block
      if (latestLine.channel !== lastBlockChannel || blocks.length === 0) {
        const newBlock: z.infer<typeof LogBlock> = {
          id: uuidv4(),
          text: latestLine.final ? latestLine.text : "",
          channel: latestLine.channel as TranscriptionChannel,
        };
        setBlocks((prevBlocks) => [...prevBlocks, newBlock]);
        setLastBlockChannel(latestLine.channel as TranscriptionChannel);
      } else if (latestLine.final) {
        // Same channel and final - append to existing block
        setBlocks((prevBlocks) => {
          const updatedBlocks = [...prevBlocks];
          if (updatedBlocks.length > 0) {
            updatedBlocks[updatedBlocks.length - 1].text += latestLine.text;
          }
          return updatedBlocks;
        });
      }

      // Handle current line state (applies to both new and existing blocks)
      if (!latestLine.final) {
        latestLine.channel === TranscriptionChannel.System
          ? setCurrSysLine(latestLine.text)
          : setCurrUserLine(latestLine.text);
      } else {
        setCurrSysLine(null);
        setCurrUserLine(null);
      }
    }
  }, [transcripts, lastBlockChannel, blocks.length]);

  // useEffect(() => {
  //   // Get the latest line in the transcript
  //   if (transcripts.length > 0) {
  //     const latestLine = transcripts[transcripts.length - 1];
  //     console.log("Latest Line", latestLine);
  //     const latestChannel = latestLine.channel;
  //     // If the latest line is from the system or microphone, update the current line state
  //     if (latestChannel === TranscriptionChannel.System && !latestLine.final) {
  //       console.log("Setting current system line:", latestLine.text);
  //       setCurrSysLine(latestLine.text);
  //     } else if (
  //       latestChannel === TranscriptionChannel.Microphone &&
  //       !latestLine.final
  //     ) {
  //       console.log("Setting current user line:", latestLine.text);
  //       setCurrUserLine(latestLine.text);
  //     }
  //     if (latestLine.final) {
  //       setLines((prevLines) => [...prevLines, latestLine]);
  //       if (latestLine.channel === TranscriptionChannel.System) {
  //         setCurrSysLine(null);
  //       }
  //       if (latestLine.channel === TranscriptionChannel.Microphone) {
  //         setCurrUserLine(null);
  //       }
  //     }
  //   }
  // }, [transcripts]);

  return (
    <div className="flex flex-col gap-2 p-4">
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
    </div>
  );
}
