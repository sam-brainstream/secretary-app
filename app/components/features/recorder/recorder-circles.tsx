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
    <div className="relative top-1/2 rounded-full border border-2 border-secondary size-64 flex items-center justify-center">
      {isRecording && (
        <div className="absolute inset-0 rounded-full pointer-events-none animate-fade-in-recording">
          {/* First pulse wave with smooth transition */}
          <div className="absolute inset-0 rounded-full border-8 border-orange-500/60 animate-circle-pulse pointer-events-none"></div>
          {/* Second pulse wave with delay */}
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
              isRecording && "text-primary dark:text-red-500",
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
