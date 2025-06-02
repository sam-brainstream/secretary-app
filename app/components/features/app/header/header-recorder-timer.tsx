import { useRecorder } from "~/hooks/use-recorder";
import React from "react";
import { cn } from "~/lib/utils";

export default function HeaderRecorderTimer(
  props: React.HTMLAttributes<HTMLDivElement>
) {
  const { duration } = useRecorder();

  const totalSeconds = Math.floor(duration / 1000);
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const seconds = String(totalSeconds % 60).padStart(2, "0");

  return (
    <div
      {...props}
      className={cn(props.className, "text-sm font-mono font-thin")}
    >
      {minutes}:{seconds}
    </div>
  );
}
