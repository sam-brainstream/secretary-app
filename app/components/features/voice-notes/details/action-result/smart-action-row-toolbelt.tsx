import { Check, Copy, RefreshCcw, Send, Trash } from "lucide-react";
import { useState, type ButtonHTMLAttributes } from "react";
import { Button } from "~/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "~/components/ui/tooltip";
import { cn } from "~/lib/utils";

interface TestToolbeltProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  content: string;
  handleDelete: () => void;
  handleRegenerate: () => void;
}

export default function SmartActionRowToolbelt({
  content,
  handleDelete,
  handleRegenerate,
  ...props
}: TestToolbeltProps) {
  const [justClickedIndexes, setJustClickedIndexes] = useState<number[]>([]);

  const handleClick = (i: number, action: () => void) => {
    // execute the action
    action();
    // change the icon to a Checkmark for 1 second before resetting it
    setJustClickedIndexes((prev) => [...prev, i]);
    setTimeout(() => {
      setJustClickedIndexes((prev) => prev.filter((index) => index !== i));
    }, 1000);
  };

  const items = [
    {
      tooltip: "Copy",
      icon: Copy,
      action: () => navigator.clipboard.writeText(content),
    },
    {
      tooltip: "Delete",
      icon: Trash,
      action: () => handleDelete(),
    },
    {
      tooltip: "Send",
      icon: Send,
      action: () => {},
    },
    {
      tooltip: "Regenerate",
      icon: RefreshCcw,
      action: () => handleRegenerate(),
    },
  ];

  return (
    <TooltipProvider delayDuration={100}>
      <div className={cn("flex flex-row gap-2 justify-end", props.className)}>
        {items.map((item, index) => {
          return (
            <Tooltip key={item.tooltip}>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={props.disabled}
                  onClick={() => {
                    handleClick(index, item.action);
                  }}
                >
                  {justClickedIndexes.includes(index) ? (
                    <Check />
                  ) : (
                    <item.icon />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{item.tooltip}</p>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </TooltipProvider>
  );
}
