import { invoke } from "@tauri-apps/api/core";
import { getCurrentWebviewWindow } from "@tauri-apps/api/webviewWindow";
import { useEffect, useState } from "react";
import z from "zod";
import { AppHeader } from "~/components/features/app/header/app-header";
import { Button } from "~/components/ui/button";
import { getWebsocketURL } from "~/lib/dev";
import { startLiveTranscription } from "~/lib/ipc";
import { useAuth } from "~/stores/use-auth";
import useTranscriptStore from "~/stores/use-transcript-store";
import {
  TranscriptionChannel,
  type LiveTranscriptionResult,
} from "~/types/transcription-types";

export default function TranscriptionTest() {
  const { accessToken } = useAuth();
  const { transcripts: lines, clearTranscripts } = useTranscriptStore();
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const appWebview = getCurrentWebviewWindow();

  useEffect(() => {
    const unlisten = appWebview.listen<string>(
      "transcript-received",
      (event) => {
        const rawData = event.payload;
        try {
          const transcriptionData = JSON.parse(rawData);
          const ltResult: z.infer<typeof LiveTranscriptionResult> = {
            text: transcriptionData.text,
            channel: transcriptionData.channel,
            final: transcriptionData.final,
          };
          setIsConnected(true);
        } catch (error) {
          console.error("Error parsing transcription data:", error);
        }
      }
    );

    return () => {
      unlisten.then((unlistenFn) => unlistenFn());
    };
  }, []);

  const handleStartTranscription = async () => {
    setIsLoading(true);
    try {
      await startLiveTranscription({
        url: transcriptionUrl,
        accessToken: accessToken,
      });
      setIsConnected(true);
    } catch (error) {
      console.error("Failed to start transcription:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearTranscription = () => {
    clearTranscripts();
  };

  const transcriptionUrl = `${getWebsocketURL()}/audio/stream`;

  return (
    <div className="w-full max-w-7xl mx-auto p-4 space-y-4">
      <AppHeader>Live Transcription Test</AppHeader>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-4">
          {/* Control Panel */}
          <div className="bg-white rounded-lg shadow-sm border p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-3">
                <div
                  className={`w-3 h-3 rounded-full ${
                    isConnected ? "bg-green-500" : "bg-gray-300"
                  }`}
                />
                <span className="text-sm font-medium text-gray-700">
                  {isConnected ? "Connected" : "Disconnected"}
                </span>
              </div>
              <div className="text-xs text-gray-500 font-mono truncate ml-2">
                {transcriptionUrl}
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Button
                onClick={handleStartTranscription}
                disabled={isLoading || isConnected}
                className="bg-blue-600 hover:bg-blue-700"
                size="sm"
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
                size="sm"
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
                  <div className="text-xl font-bold text-blue-600">
                    {lines.length}
                  </div>
                  <div className="text-xs text-gray-600">Total Segments</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-green-600">
                    {lines.filter((line) => line.final).length}
                  </div>
                  <div className="text-xs text-gray-600">Final Transcripts</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-purple-600">
                    {new Set(lines.map((line) => line.channel)).size}
                  </div>
                  <div className="text-xs text-gray-600">Active Channels</div>
                </div>
              </div>
            </div>
          )}

          {/* Transcription Feed */}
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-3 border-b bg-gray-50 rounded-t-lg">
              <h3 className="text-lg font-semibold text-gray-800">
                Live Transcription Feed
              </h3>
            </div>

            <div className="max-h-[500px] overflow-y-auto">
              {lines.length === 0 ? (
                <div className="p-6 text-center text-gray-500">
                  <div className="w-12 h-12 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
                    <svg
                      className="w-6 h-6 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                      />
                    </svg>
                  </div>
                  <p className="text-sm">
                    No transcription data yet. Start the transcription to see
                    results here.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {lines.map((line, index) => (
                    <div
                      key={index}
                      className="p-3 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                              line.final
                                ? "bg-green-100 text-green-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {line.final ? "Final" : "Interim"}
                          </span>
                          <span className="text-xs text-gray-500 font-mono">
                            Ch: {line.channel}
                          </span>
                        </div>
                        <span className="text-xs text-gray-400">
                          #{index + 1}
                        </span>
                      </div>
                      <p
                        className={`text-sm leading-relaxed ${
                          line.final ? "text-gray-900" : "text-gray-600 italic"
                        }`}
                      >
                        {line.text || (
                          <span className="text-gray-400">No text content</span>
                        )}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          {/* Final Transcript */}
          {lines.filter((line) => line.final && line.text).length > 0 ? (
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="p-3 border-b bg-gray-50 rounded-t-lg">
                <h3 className="text-lg font-semibold text-gray-800">
                  Final Transcript
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  Consolidated final transcriptions by channel
                </p>
              </div>

              <div className="p-4 space-y-4 max-h-[600px] overflow-y-auto">
                {/* System Channel */}
                {(() => {
                  const systemTranscripts = lines
                    .filter(
                      (line) =>
                        line.final &&
                        line.text &&
                        line.channel === TranscriptionChannel.System
                    )
                    .map((line) => line.text)
                    .join(" ");

                  if (systemTranscripts) {
                    return (
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                          <h4 className="font-semibold text-gray-800">
                            System Audio
                          </h4>
                          <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                            {
                              lines.filter(
                                (line) =>
                                  line.final &&
                                  line.text &&
                                  line.channel === TranscriptionChannel.System
                              ).length
                            }{" "}
                            segments
                          </span>
                        </div>
                        <div className="bg-blue-50 border-l-4 border-blue-400 p-3 rounded-r-lg">
                          <p className="text-gray-800 leading-relaxed text-sm">
                            {systemTranscripts}
                          </p>
                        </div>
                      </div>
                    );
                  }
                  return null;
                })()}

                {/* Microphone Channel */}
                {(() => {
                  const micTranscripts = lines
                    .filter(
                      (line) =>
                        line.final &&
                        line.text &&
                        line.channel === TranscriptionChannel.Microphone
                    )
                    .map((line) => line.text)
                    .join(" ");

                  if (micTranscripts) {
                    return (
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                          <h4 className="font-semibold text-gray-800">
                            Microphone
                          </h4>
                          <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                            {
                              lines.filter(
                                (line) =>
                                  line.final &&
                                  line.text &&
                                  line.channel ===
                                    TranscriptionChannel.Microphone
                              ).length
                            }{" "}
                            segments
                          </span>
                        </div>
                        <div className="bg-green-50 border-l-4 border-green-400 p-3 rounded-r-lg">
                          <p className="text-gray-800 leading-relaxed text-sm">
                            {micTranscripts}
                          </p>
                        </div>
                      </div>
                    );
                  }
                  return null;
                })()}

                {/* Other Channels (if any exist) */}
                {(() => {
                  const otherChannels = [
                    ...new Set(
                      lines
                        .filter(
                          (line) =>
                            line.final &&
                            line.text &&
                            !["system", "microphone"].includes(line.channel)
                        )
                        .map((line) => line.channel)
                    ),
                  ];

                  return otherChannels.map((channel) => {
                    const channelTranscripts = lines
                      .filter(
                        (line) =>
                          line.final && line.text && line.channel === channel
                      )
                      .map((line) => line.text)
                      .join(" ");

                    return (
                      <div key={channel} className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                          <h4 className="font-semibold text-gray-800 capitalize">
                            {channel}
                          </h4>
                          <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded-full">
                            {
                              lines.filter(
                                (line) =>
                                  line.final &&
                                  line.text &&
                                  line.channel === channel
                              ).length
                            }{" "}
                            segments
                          </span>
                        </div>
                        <div className="bg-purple-50 border-l-4 border-purple-400 p-3 rounded-r-lg">
                          <p className="text-gray-800 leading-relaxed text-sm">
                            {channelTranscripts}
                          </p>
                        </div>
                      </div>
                    );
                  });
                })()}

                {/* Copy to Clipboard Button */}
                <div className="pt-3 border-t border-gray-200">
                  <Button
                    onClick={() => {
                      const allTranscripts = [
                        ...(lines.filter(
                          (line) =>
                            line.final &&
                            line.text &&
                            line.channel === TranscriptionChannel.System
                        ).length > 0
                          ? [
                              `System Audio:\n${lines
                                .filter(
                                  (line) =>
                                    line.final &&
                                    line.text &&
                                    line.channel === TranscriptionChannel.System
                                )
                                .map((line) => line.text)
                                .join(" ")}`,
                            ]
                          : []),
                        ...(lines.filter(
                          (line) =>
                            line.final &&
                            line.text &&
                            line.channel === TranscriptionChannel.Microphone
                        ).length > 0
                          ? [
                              `Microphone:\n${lines
                                .filter(
                                  (line) =>
                                    line.final &&
                                    line.text &&
                                    line.channel ===
                                      TranscriptionChannel.Microphone
                                )
                                .map((line) => line.text)
                                .join(" ")}`,
                            ]
                          : []),
                      ].join("\n\n");

                      navigator.clipboard.writeText(allTranscripts);
                    }}
                    variant="outline"
                    size="sm"
                    className="text-sm"
                  >
                    <svg
                      className="w-4 h-4 mr-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                      />
                    </svg>
                    Copy Transcript
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="p-3 border-b bg-gray-50 rounded-t-lg">
                <h3 className="text-lg font-semibold text-gray-800">
                  Final Transcript
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  Consolidated final transcriptions will appear here
                </p>
              </div>
              <div className="p-6 text-center text-gray-500">
                <div className="w-12 h-12 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg
                    className="w-6 h-6 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
                <p className="text-sm">No final transcripts yet</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
