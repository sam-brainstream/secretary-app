import { useRecorder } from "~/hooks/use-recorder";
import React from "react";
import { cn } from "~/lib/utils";

export default function HeaderRecorderTimer(
  props: React.HTMLAttributes<HTMLDivElement>
) {
  const { duration } = useRecorder();

  const seconds = String(Math.floor((duration % 60) / 10)).padStart(2, "0");
  const minutes = String(Math.floor(duration / 60)).padStart(2, "0");

  return (
    <div
      {...props}
      className={cn(props.className, "text-sm font-mono font-thin")}
    >
      {minutes}:{seconds}
    </div>
  );
}
