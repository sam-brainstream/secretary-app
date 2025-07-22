import { invoke } from "@tauri-apps/api/core";
import { getCurrentWebviewWindow } from "@tauri-apps/api/webviewWindow";
import { useEffect, useState } from "react";
import z from "zod";
import { AppHeader } from "~/components/features/app/header/app-header";
import { Button } from "~/components/ui/button";
import { getWebsocketURL } from "~/lib/dev";
import { useAuth } from "~/stores/use-auth";
import type { LiveTranscriptionResult } from "~/types/transcription-types";

export default function TranscriptionTest() {
  const { accessToken } = useAuth();
  const [lines, setLines] = useState<z.infer<typeof LiveTranscriptionResult>[]>([]);
  const appWebview = getCurrentWebviewWindow();

  useEffect(() => {
    const unlisten = appWebview.listen<string>('transcript-received', (event) => {
      const rawData = event.payload;
      try {
        const transcriptionData = JSON.parse(rawData);
        const ltResult: z.infer<typeof LiveTranscriptionResult> = {
          text: transcriptionData.text,
          channel: transcriptionData.channel,
          final: transcriptionData.final,
        };
        setLines((prevLines) => [...prevLines, ltResult]);
      } catch (error) {
        console.error("Error parsing transcription data:", error);
      }
    });

    // Cleanup function to remove the listener
    return () => {
      unlisten.then((unlistenFn) => unlistenFn());
    };
  }, []);

  const transcriptionUrl = `${getWebsocketURL()}/audio/stream`;
  console.log("🤖 Transcription URL:", transcriptionUrl);
  
  return (
    <div className="w-full flex flex-col">
      <AppHeader>Transcription Test</AppHeader>
        <Button onClick={async () => invoke("start_transcription_stream", {url: transcriptionUrl, accessToken})} variant="default">
          <span className="text-sm">Start Server</span>
        </Button>
      <div className="flex flex-col mx-auto mt-2">
        {lines.map((line, index) => (
          <div key={index} className="p-2 border-b border-gray-200">
            <span className="text-xs text-gray-500">Channel: {line.channel}, Final: {line.final.toString()}</span>
            <p className="text-sm">{line.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
