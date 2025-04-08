import { Lock, Mic } from "lucide-react";
import { cn } from "~/lib/utils";

type RecorderCircleProps = {
  mode?: "default" | "scribe";
  onClick?: () => void;
  isRecording: boolean;
};

export default function RecorderCircles({
  mode,
  isRecording,
  onClick: handleClick,
}: RecorderCircleProps) {
  return (
    <div className="top-1/2 rounded-full border border-2 border-secondary size-64 flex items-center justify-center">
      <div className="rounded-full border border-2 bg-secondary border-secondary size-48 flex items-center justify-center">
        <div
          onClick={handleClick}
          className="hover:scale-105 active:shadow-inner shadow-md transition cursor-pointer rounded-full bg-primary-foreground border-secondary size-32 items-center flex justify-center"
        >
          <div
            className={cn(
              isRecording && "text-destructive dark:text-red-500",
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
