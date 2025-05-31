import { set } from "lodash";
import { Lock, Mic } from "lucide-react";
import { useState, useEffect } from "react";
import { useRecorderStore } from "~/hooks/use-recorder-store/use-recorder-store";
import { cn } from "~/lib/utils";

type RecorderCircleProps = {
  mode?: "default" | "scribe";
  onClick?: () => void;
};

export default function RecorderCircles({
  mode,
  onClick,
}: RecorderCircleProps) {
  const {
    isRecording,
    muted,
    setIsRecording,
    setHasRecorded,
    hasRecorded,
    stopRecording,
    startRecording,
    mute,
    unmute,
    discardRecording,
  } = useRecorderStore();
  const [blinking, setBlinking] = useState(false);

  /**
   * Handles the click event for pausing or resuming the recording.
   * Toggles the recording state and updates the UI accordingly.
   */
  const handleClick = () => {
    if (!hasRecorded) {
      startRecording();
      setBlinking(true);
    } else {
      if (muted) {
        unmute();
        setBlinking(true);
      } else {
        mute();
        setBlinking(false);
      }
    }
  };

  useEffect(() => {
    if (!isRecording) {
      setBlinking(false);
    }
  }, [isRecording]);

  return (
    <div className="relative top-1/2 rounded-full border border-2 border-secondary size-64 flex items-center justify-center">
      {blinking && (
        <div className="absolute inset-0 rounded-full pointer-events-none animate-fade-in-recording">
          <div className="absolute inset-0 rounded-full border-8 border-orange-500/60 animate-circle-pulse pointer-events-none"></div>
          <div className="absolute inset-0 rounded-full border-2 border-orange-500/60 animate-circle-pulse pointer-events-none"></div>
        </div>
      )}
      <div className="rounded-full border border-2 bg-secondary border-secondary size-48 flex items-center justify-center relative">
        <div
          onClick={handleClick}
          className="hover:scale-105 active:shadow-inner shadow-md transition cursor-pointer rounded-full bg-primary-foreground border-secondary size-32 items-center flex justify-center relative z-10"
        >
          <div
            className={cn(
              blinking && "text-primary dark:text-red-500",
              "transition transition-100"
            )}
          >
            {mode === "default" ? (
              <Mic className="size-12" />
            ) : (
              <Lock className="size-12" />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
