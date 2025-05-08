import { Badge } from "~/components/ui/badge";
import { Trash } from "lucide-react";
import { cn } from "~/lib/utils";
import React from "react";

interface ClearPromptsButtonProps {
  selectedPrompts: string[];
  setSelectedPrompts: React.Dispatch<React.SetStateAction<string[]>>;
  className?: string;
}

/**
 * A button component that clears all selected prompts when clicked.
 *
 * @param {ClearPromptsButtonProps} props - The props for the ClearPromptsButton component.
 * @param {string[]} props.selectedPrompts - An array of currently selected prompt titles.
 * @param {React.Dispatch<React.SetStateAction<string[]>>} props.setSelectedPrompts - A function to update the selected prompts state.
 * @param {string} [props.className] - Additional class names to apply to the badge.
 * @returns {JSX.Element} A badge component styled as a button to clear all selected prompts.
 */
const ClearPromptsButton: React.FC<ClearPromptsButtonProps> = ({
  selectedPrompts,
  setSelectedPrompts,
  className,
}) => {
  return (
    <Badge
      onClick={() => setSelectedPrompts([])}
      variant={"outline"}
      className={cn(
        "text-sm select-none group pr-5 flex justify-center",
        {
          "hover:bg-neutral-50 cursor-pointer": selectedPrompts.length > 0,
          "cursor-default bg-neutral-100": selectedPrompts.length === 0,
        },
        className
      )}
    >
      <div className="flex flex-row items-center justify-center ">
        <Trash className="w-4 mx-1" />
        Clear Selected Prompts
      </div>
    </Badge>
  );
};

export default ClearPromptsButton;
