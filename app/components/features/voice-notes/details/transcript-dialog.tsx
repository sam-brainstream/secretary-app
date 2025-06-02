import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { VoiceNote } from "~/types/voice-note-types";
import { z } from "zod";
import { Copy } from "lucide-react";
import { Button } from "~/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "~/components/ui/tooltip";

interface TranscriptDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  voiceNote: z.infer<typeof VoiceNote>;
}

export default function TranscriptDialog({
  isOpen,
  onOpenChange,
  voiceNote,
}: TranscriptDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange} modal={true}>
      <DialogContent className="sm:max-w-md max-h-[calc(100vh-10rem)] flex flex-col p-0">
        {/* Fixed Header */}
        <div className="p-4 pb-0 sticky top-0 z-10 flex items-center justify-start">
          <DialogHeader>
            <DialogTitle>Transcript</DialogTitle>
          </DialogHeader>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                className="active:bg-neutral-200 mr-8 ml-1"
                variant="ghost"
                size="icon"
                onClick={() =>
                  navigator.clipboard.writeText(voiceNote.transcript)
                }
              >
                <Copy className="h-4 w-4 text-neutral-500" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">Copy</TooltipContent>
          </Tooltip>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-4 pt-0">
          <DialogDescription>{voiceNote.transcript}</DialogDescription>
        </div>
        <DialogFooter className="rounded-none "></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
