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
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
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
        setIsConnected(true);
      } catch (error) {
        console.error("Error parsing transcription data:", error);
      }
    });

    return () => {
      unlisten.then((unlistenFn) => unlistenFn());
    };
  }, []);

  const handleStartTranscription = async () => {
    setIsLoading(true);
    try {
      await invoke("start_transcription_stream", { url: transcriptionUrl, accessToken });
      setIsConnected(true);
    } catch (error) {
      console.error("Failed to start transcription:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearTranscription = () => {
    setLines([]);
  };

  const transcriptionUrl = `${getWebsocketURL()}/audio/stream`;
  
  return (
    <div className="w-full max-w-4xl mx-auto p-6 space-y-6">
      <AppHeader>Live Transcription Test</AppHeader>
      
      {/* Control Panel */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500' : 'bg-gray-300'}`} />
            <span className="text-sm font-medium text-gray-700">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
          <div className="text-xs text-gray-500 font-mono">
            {transcriptionUrl}
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <Button 
            onClick={handleStartTranscription} 
            disabled={isLoading || isConnected}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isLoading ? (
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Connecting...</span>
              </div>
            ) : (
              <span>Start Transcription</span>
            )}
          </Button>
          
          <Button 
            onClick={handleClearTranscription} 
            variant="outline"
            disabled={lines.length === 0}
          >
            Clear History
          </Button>
        </div>
      </div>

      {/* Stats Panel */}
      {lines.length > 0 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">{lines.length}</div>
              <div className="text-sm text-gray-600">Total Segments</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">
                {lines.filter(line => line.final).length}
              </div>
              <div className="text-sm text-gray-600">Final Transcripts</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">
                {new Set(lines.map(line => line.channel)).size}
              </div>
              <div className="text-sm text-gray-600">Active Channels</div>
            </div>
          </div>
        </div>
      )}

      {/* Transcription Feed */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-4 border-b bg-gray-50 rounded-t-lg">
          <h3 className="text-lg font-semibold text-gray-800">Live Transcription Feed</h3>
        </div>
        
        <div className="max-h-96 overflow-y-auto">
          {lines.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <div className="w-16 h-12 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              </div>
              <p className="text-sm">No transcription data yet. Start the transcription to see results here.</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {lines.map((line, index) => (
                <div key={index} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        line.final 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {line.final ? 'Final' : 'Interim'}
                      </span>
                      <span className="text-xs text-gray-500 font-mono">
                        Ch: {line.channel}
                      </span>
                    </div>
                    <span className="text-xs text-gray-400">
                      #{index + 1}
                    </span>
                  </div>
                  <p className={`text-sm leading-relaxed ${
                    line.final ? 'text-gray-900' : 'text-gray-600 italic'
                  }`}>
                    {line.text || <span className="text-gray-400">No text content</span>}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}