"use client";

import { useState } from "react";
import { z } from "zod";
import { Button } from "~/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { cn } from "~/lib/utils";
import { ActionItemStatus } from "~/types/action-item-types";

interface StatusBadgeProps {
  value?: z.infer<typeof ActionItemStatus> | string;
  onChange?: (val: string | z.infer<typeof ActionItemStatus>) => void;
  disabled?: boolean;
  className?: string; // Added className prop
}

export default function StatusBadge({
  value,
  onChange,
  disabled,
  className, // Destructure className
}: StatusBadgeProps) {
  const [position, setPosition] = useState("bottom");
  const [status, setStatus] = useState<z.infer<typeof ActionItemStatus>>(
    (value as z.infer<typeof ActionItemStatus>) || "no_status"
  );

  const items = [
    {
      title: "Not Started",
      value: "not_started",
      bgColor: "bg-stone-100 dark:bg-stone-900",
      textColor: "text-stone-800 dark:text-stone-200",
    },
    {
      title: "Blocked",
      value: "blocked",
      bgColor: "bg-red-100 dark:bg-red-900",
      textColor: "text-red-800 dark:text-red-200",
    },
    {
      title: "Completed",
      value: "completed",
      bgColor: "bg-green-100 dark:bg-green-900",
      textColor: "text-green-800 dark:text-green-200",
    },
    {
      title: "In Progress",
      value: "in_progress",
      bgColor: "bg-yellow-100 dark:bg-yellow-900",
      textColor: "text-yellow-800 dark:text-yellow-200",
    },
  ];

  const currentItem =
    items.find((item) => item.value === status) ||
    items.find((item) => item.value === "not_started");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          disabled={disabled}
          variant="ghost"
          className={cn(
            "w-24 hover:text-primary",
            currentItem?.bgColor,
            currentItem?.textColor,
            className // Apply the className prop
          )}
        >
          {currentItem && currentItem.title}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className={cn("w-24 bg-background", className)}>
        <DropdownMenuRadioGroup value={position} onValueChange={setPosition}>
          {items.map((item) => {
            return (
              <DropdownMenuRadioItem
                key={item.value}
                value={item.value}
                className={cn(item.textColor)}
                onClick={() => {
                  setStatus(item.value as z.infer<typeof ActionItemStatus>);
                  onChange &&
                    onChange(item.value as z.infer<typeof ActionItemStatus>);
                }}
              >
                {item.title}
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
