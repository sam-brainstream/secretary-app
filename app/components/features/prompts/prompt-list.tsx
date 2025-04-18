// PromptList.tsx
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "~/components/ui/collapsible";
import { Button } from "~/components/ui/button";
import { ChevronUp, Plus, X } from "lucide-react";
import { ScrollArea } from "~/components/ui/scroll-area";

interface Prompt {
  name: string;
  description: string;
  category: string;
}

interface PromptListProps {
  prompts: Prompt[];
  expandedPrompts: string[];
  selectedPrompts: string[];
  onTogglePrompt: (promptTitle: string) => void;
  onToggleExpanded: (promptTitle: string) => void;
}

export function PromptList({
  prompts,
  expandedPrompts,
  selectedPrompts,
  onTogglePrompt,
  onToggleExpanded,
}: PromptListProps) {
  return (
    <div className="w-full md:w-2/3 space-y-2">
      <h3 className="text-lg font-semibold mb-2">Available Prompts</h3>
      <ScrollArea className="h-[400px] rounded-md border p-4 overflow-scroll-x">
        {prompts.map((action) => (
          <div key={action.name}>
            <Collapsible
              open={true}
              onOpenChange={() => onToggleExpanded(action.name)}
            >
              <div className="flex items-center justify-between space-x-2 mb-2">
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    className="w-full justify-start p-2 text-left font-medium"
                  >
                    {expandedPrompts.includes(action.name) ? (
                      <ChevronUp className="h-4 w-4 mr-2" />
                    ) : (
                      <></>
                    )}
                    {action.name}
                  </Button>
                </CollapsibleTrigger>
                {!expandedPrompts.includes(action.name) && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onTogglePrompt(action.name)}
                  >
                    <span className="sr-only">
                      {selectedPrompts.includes(action.name)
                        ? "Quick remove"
                        : "Quick add"}
                    </span>
                  </Button>
                )}
              </div>
              <CollapsibleContent className="mb-4">
                <p className="text-sm text-muted-foreground mb-2">
                  {action.description}
                </p>

                <Button
                  variant={
                    selectedPrompts.includes(action.name)
                      ? "secondary"
                      : "outline"
                  }
                  className="w-full justify-center"
                  onClick={() => onTogglePrompt(action.name)}
                >
                  {selectedPrompts.includes(action.name)
                    ? "Deselect"
                    : "Select"}
                </Button>
              </CollapsibleContent>
            </Collapsible>
          </div>
        ))}
      </ScrollArea>
    </div>
  );
}
