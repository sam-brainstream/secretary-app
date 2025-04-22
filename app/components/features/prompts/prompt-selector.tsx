// prompt-selector.tsx
import { useMutation, useQueries, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Badge } from "~/components/ui/badge";
import { Card, CardContent, CardFooter } from "~/components/ui/card";
import { saveUserPrompts } from "~/services/backend/prompts-service";
import { getAllSmartActions } from "~/services/backend/smart-action-service";
import { getUserPromptIds } from "~/services/backend/user-service";
import { useAuth } from "~/stores/use-auth";
import { CategoryList } from "./category-list";
import { PromptList } from "./prompt-list";
import { Trash, X } from "lucide-react";
import { cn } from "~/lib/utils";
import ClearPromptsButton from "./clear-prompts-button";

export default function PromptSelector() {
  const { userId, accessToken } = useAuth();

  const queryClient = useQueryClient();

  const [{ data: userPromptIdsData }, { data: allActionsData }] = useQueries({
    queries: [
      {
        queryKey: ["userPromptIds", userId, accessToken],
        queryFn: () => getUserPromptIds(userId, accessToken),
        enabled: !!accessToken && !!userId,
        staleTime: Infinity,
        refetchOnWindowFocus: false,
      },
      {
        queryKey: ["allSmartActions", userId, accessToken],
        queryFn: () => getAllSmartActions(accessToken),
        enabled: !!accessToken && !!userId,
        staleTime: Infinity,
        refetchOnWindowFocus: false,
      },
    ],
  });

  const promptCategories = [
    ...new Set(
      (allActionsData || []).map(
        (action: { category: string }) =>
          action.category.charAt(0).toUpperCase() + action.category.slice(1)
      )
    ),
  ];

  const [selectedCategoryIndex, setSelectedCategoryIndex] = useState<number>(0);
  const [selectedPrompts, setSelectedPrompts] = useState<string[]>([]);

  useEffect(() => {
    const filteredActions = (allActionsData || []).filter((action) => {
      const isSelected = (userPromptIdsData || []).includes(action.id);
      console.log(
        `Action ${action.name} with ID ${action.id} is selected:`,
        isSelected
      );
      return isSelected;
    });

    const promptNames = filteredActions.map((action) => action.name);
    console.log("Final selectedPrompts:", promptNames);

    setSelectedPrompts(promptNames);
  }, [allActionsData, userPromptIdsData]);

  const [expandedPrompts, setExpandedPrompts] = useState<string[]>(
    (allActionsData || []).map((action) => action.name)
  );

  const handleSavePromptsMutation = useMutation({
    mutationFn: async (userId: string) =>
      saveUserPrompts(
        userId,
        accessToken || "",
        selectedPrompts,
        allActionsData || []
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["prompts"] });
    },
  });

  const handleCategoryChange = (index: number) => {
    setSelectedCategoryIndex(index);
    setExpandedPrompts([]);
  };

  const togglePrompt = (promptTitle: string) => {
    setSelectedPrompts((prev) =>
      prev.includes(promptTitle)
        ? prev.filter((p) => p !== promptTitle)
        : [...prev, promptTitle]
    );
    handleSavePromptsMutation.mutate(userId || "");
  };

  const toggleExpanded = (promptTitle: string) => {
    setExpandedPrompts((prev) =>
      prev.includes(promptTitle)
        ? prev.filter((p) => p !== promptTitle)
        : [...prev, promptTitle]
    );
  };

  return (
    <div className="p-16 py-8 flex items-center justify-center">
      <Card className="w-full max-w-6xl shadow-none border-none mt-16">
        <CardContent className="flex flex-col md:flex-row gap-6">
          <CategoryList
            categories={promptCategories}
            selectedCategoryIndex={selectedCategoryIndex}
            onCategoryChange={handleCategoryChange}
          />
          <PromptList
            prompts={(allActionsData || []).filter(
              (action) =>
                action.category.toLowerCase() ===
                (promptCategories[selectedCategoryIndex] || "").toLowerCase()
            )}
            expandedPrompts={expandedPrompts}
            selectedPrompts={selectedPrompts}
            onTogglePrompt={togglePrompt}
            onToggleExpanded={toggleExpanded}
          />
        </CardContent>
        <CardFooter className="flex flex-col items-stretch gap-4">
          <div className="flex flex-wrap gap-2 h-4">
            {(selectedPrompts || []).map((prompt) => (
              <Badge
                variant="secondary"
                key={prompt}
                className="text-sm cursor-pointer select-none hover:bg-neutral-200 group pr-7"
                onClick={() => togglePrompt(prompt)}
              >
                <X className="w-4 mr-1 group-hover:visible invisible" />
                {prompt.length > 30 ? prompt.substring(0, 30) + "..." : prompt}
              </Badge>
            ))}
          </div>
        </CardFooter>
        <div className="w-full justify-center flex mt-6">
          <ClearPromptsButton
            className="w-108"
            selectedPrompts={selectedPrompts}
            setSelectedPrompts={setSelectedPrompts}
          />
        </div>
      </Card>
    </div>
  );
}
