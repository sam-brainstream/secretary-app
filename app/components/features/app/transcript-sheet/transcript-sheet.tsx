import { Users } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "~/components/ui/sheet";
import TranscriptLine from "./transcript-line";
import TranscriptLog from "./transcript-log";
import AppRecorder from "../recorder/app-recorder";

interface TranscriptSheetProps {
  children: React.ReactNode;
}

export default function TranscriptSheet({ children }: TranscriptSheetProps) {
  return (
    <div>
      <Sheet>
        <SheetTrigger>{children}</SheetTrigger>
        <SheetContent side="left" className="w-[400px] sm:w-[540px]">
          <SheetHeader className="flex flex-row">
            <div className="flex flex-end gap-1 justify-between items-center align-middle">
              <div>
                <AppRecorder />
              </div>
            </div>
          </SheetHeader>
          <TranscriptLog />
        </SheetContent>
      </Sheet>
    </div>
  );
}
