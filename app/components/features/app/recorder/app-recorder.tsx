import { Check, Loader2, Mic, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "~/components/ui/button";
import { SidebarMenuButton } from "~/components/ui/sidebar";
import { useRecorder } from "~/hooks/use-recorder";
import { useUpload } from "~/hooks/use-upload";
import HeaderRecorderTimer from "./app-recorder-timer";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";

export default function AppRecorder() {
  const { isNoteUploading } = useVoiceNoteStore();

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
    <div>
      {hasRecorded && (
        <div className="cursor-default peer/menu-button w-full overflow-hidden rounded-md p-2 text-left outline-hidden ring-sidebar-ring transition-[width,height,padding] focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 group-has-data-[sidebar=menu-action]/menu-item:pr-8 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground data-[state=open]:hover:bg-sidebar-accent data-[state=open]:hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0 h-8 text-sm border-1 border-neutral-200 gap-0 py-2 bg-neutral-50 text-neutral-800 items-center flex justify-between">
          <div className="flex items-center justify-start">
            <HeaderRecorderTimer />
          </div>
          <div className="flex items-center justify-end gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="group size-7 hover:text-green-500"
              onClick={handleSubmit}
            >
              <Check className="size-4 " />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="group size-7 hover:text-red-500"
              onClick={discardRecording}
            >
              <Trash2 className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClick}
              className="group size-7"
            >
              {blinking ? (
                <div className="flex items-center gap-2 relative group">
                  <Mic className="size-4 text-primary z-10 group:text-primary" />
                  <div className="size-4 animate-ping bg-orange-300 rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                </div>
              ) : (
                <Mic className="size-4" />
              )}
            </Button>
          </div>
        </div>
      )}
      {!hasRecorded && !isRecording && (
        <div>
          <SidebarMenuButton
            onClick={handleClick}
            className="border-1 hover:cursor-pointer border-neutral-200 gap-0 py-2 bg-neutral-50 text-neutral-800 hover:bg-neutral-100 active:bg-neutral-200 items-center justify-center flex"
          >
            {isNoteUploading ? (
              <Loader2 className="animate-spin size-4" />
            ) : (
              <>
                <Mic className="mr-1" />
                <span>Record note</span>
              </>
            )}
          </SidebarMenuButton>
        </div>
      )}
    </div>
  );
}
