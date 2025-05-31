import { useRecorderStore } from "~/hooks/use-recorder-store/use-recorder-store";
import React from "react";
import { cn } from "~/lib/utils";

export default function HeaderRecorderTimer(
  props: React.HTMLAttributes<HTMLDivElement>
) {
  const { duration } = useRecorderStore();

  const seconds = String(duration % 60).padStart(2, "0");
  const minutes = String(Math.floor((duration / 60) % 60)).padStart(2, "0");
  const hours = String(Math.floor(duration / 3600)).padStart(2, "0");

  return (
    <div
      {...props}
      className={cn(props.className, "text-sm font-mono font-thin")}
    >
      {minutes}:{seconds}
    </div>
  );
}
