import { Check, Mic, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "~/components/ui/button";
import { useRecorder } from "~/hooks/use-recorder";
import HeaderRecorderTimer from "./header-recorder-timer";
import { useUpload } from "~/hooks/use-upload";
import { cn } from "~/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "~/components/ui/tooltip";

export default function HeaderRecorder() {
  const {
    isRecording,
    muted,
    startRecording,
    discardRecording,
    unmute,
    mute,
    hasRecorded,
  } = useRecorder();

  const { handleSubmit } = useUpload();
  const [blinking, setBlinking] = useState(isRecording || !muted);

  useEffect(() => {
    if (!isRecording || muted) {
      setBlinking(false);
    }
  }, [isRecording, muted]);

  const handleClick = () => {
    if (!isRecording) {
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

  return (
    <div
      className={cn(
        isRecording && "outline outline-border/40 outline-1",
        "rounded-sm flex items-center"
      )}
    >
      {hasRecorded && (
        <div className="flex items-center justify-center align-middle">
          <HeaderRecorderTimer className="ml-2" />
          <Button
            variant="ghost"
            size="icon"
            className="group"
            onClick={handleSubmit}
          >
            <Check className="size-4 transition-colors duration-100 group-hover:text-green-500" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="group"
            onClick={discardRecording}
          >
            <Trash2 className="size-4 transition-colors duration-100 group-hover:text-red-500" />
          </Button>
        </div>
      )}
      {!hasRecorded && !isRecording ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" onClick={handleClick}>
              {blinking ? (
                <div className="flex items-center gap-2 relative group">
                  <Mic className="size-4 text-primary z-10 group:text-primary" />
                  <div className="size-8 bg-orange-100 animate-pulse rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                </div>
              ) : (
                <Mic className="size-4" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left">
            <p>Start Recording</p>
          </TooltipContent>
        </Tooltip>
      ) : (
        <Button variant="ghost" size="icon" onClick={handleClick}>
          {blinking ? (
            <div className="flex items-center gap-2 relative group">
              <Mic className="size-4 text-primary z-10 group:text-primary" />
              <div className="size-8 bg-orange-100 animate-pulse rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            </div>
          ) : (
            <Mic className="size-4" />
          )}
        </Button>
      )}
    </div>
  );
}
