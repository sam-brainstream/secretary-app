import { useRecorderStore } from "~/hooks/use-recorder-store/use-recorder-store";
import { useState, useEffect } from "react";
import { Check, Mic, Send, StopCircle, Trash2 } from "lucide-react";
import { Button } from "~/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "~/components/ui/tooltip";
import HeaderRecorderTimer from "./header-recorder-timer";

export default function HeaderRecorder() {
  const {
    isRecording,
    muted,
    startRecording,
    stopRecording,
    duration,
    discardRecording,
    unmute,
    mute,
    hasRecorded,
  } = useRecorderStore();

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

  const RecorderControls = () => {
    return (
      <div className="flex items-center items-center justify-center align-middle ">
        <HeaderRecorderTimer className="ml-2" />
        <Button variant={"ghost"} size={"icon"} className="group">
          <Check className="size-4 transition-colors duration-100 group-hover:text-green-500" />
        </Button>
        <Button
          variant={"ghost"}
          size={"icon"}
          className="group"
          onClick={discardRecording}
        >
          <Trash2 className="size-4 transition-colors duration-100 group-hover:text-red-500" />
        </Button>
      </div>
    );
  };

  return (
    <div className="rounded-sm border border-border/40 flex items-center">
      {hasRecorded && <RecorderControls />}
      <Button variant={"ghost"} size={"icon"} onClick={handleClick}>
        {blinking ? (
          <div className="flex items-center gap-2 relative group">
            <Mic className="size-4 text-primary z-10 group:text-primary" />
            <div className="size-8 bg-orange-50 rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
          </div>
        ) : (
          <Mic className="size-4" />
        )}
      </Button>
    </div>
  );
}
