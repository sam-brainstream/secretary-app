"use client";

import { useAuth } from "@clerk/remix";
import { getAuth } from "@clerk/remix/ssr.server";
import { LoaderFunction } from "@remix-run/node";
import { redirect, useLoaderData } from "@remix-run/react";
import {
  ChevronRight,
  ChevronUp,
  ListChecks,
  ListTodo,
  NotepadText,
  Plus,
  Speaker,
  Text,
  X,
} from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "~/components/ui/collapsible";
import { ScrollArea } from "~/components/ui/scroll-area";
import { getBackendURL } from "~/lib/dev";
import { SmartAction } from "~/types/smart-action-types";

// const promptCategories = [
//   {
//     name: "Meetings",
//     prompts: [
//       {
//         title: "Details",
//         description:
//           "Describe a world where gravity randomly changes direction. How does this affect daily life, architecture, and society?",
//         icon: Text,
//       },
//       {
//         title: "Open Questions",
//         description:
//           "Write a story from the perspective of a sentient houseplant. What does it observe? How does it interact with its environment?",
//         icon: Speaker,
//       },
//       {
//         title: "Summary",
//         description:
//           "Create a dialogue between the sun and the moon. What would they discuss? What conflicts or agreements might they have?",
//         icon: NotepadText,
//       },
//       {
//         title: "Action Items",
//         description: "Retrieve all next steps and actions.",
//         icon: ListTodo,
//       },
//     ],
//   },
// ];

export default function PromptSelector() {
  const { allActions, userPromptIds } = useLoaderData<{
    allActions: z.infer<typeof SmartAction>[];
    userPromptIds: string[];
  }>();
  const { userId, getToken } = useAuth();

  const promptCategories: string[] = [
    ...new Set(
      allActions.map(
        (action) =>
          action.category.charAt(0).toUpperCase() + action.category.slice(1)
      )
    ),
  ];

  const [selectedCategory, setSelectedCategory] = useState(promptCategories[0]);
  const [selectedPrompts, setSelectedPrompts] = useState<string[]>(
    allActions
      .filter((action) => userPromptIds.includes(action.id))
      .map((action) => action.name)
  );
  const [expandedPrompts, setExpandedPrompts] = useState<string[]>(
    allActions.map((action) => action.name)
  );

  const handleCategoryChange = (value: string) => {
    setSelectedCategory(value);
    setExpandedPrompts([]);
  };

  const togglePrompt = (promptTitle: string) => {
    setSelectedPrompts((prev) =>
      prev.includes(promptTitle)
        ? prev.filter((p) => p !== promptTitle)
        : [...prev, promptTitle]
    );
  };

  const toggleExpanded = (promptTitle: string) => {
    setExpandedPrompts((prev) =>
      prev.includes(promptTitle)
        ? prev.filter((p) => p !== promptTitle)
        : [...prev, promptTitle]
    );
  };

  const handleSavePrompts = async (userId: string) => {
    const token = await getToken();
    const response = await fetch(`${getBackendURL()}/user/${userId}/prompts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        prompts: allActions
          .filter((action) => selectedPrompts.includes(action.name))
          .map((action) => action.id),
      }),
    });
  };

  return (
    <div className="dark:from-blue-900 dark:to-indigo-950 p-8 flex items-center justify-center">
      <Card className="w-full max-w-6xl shadow-none border-none mt-16">
        <CardContent className="flex flex-col md:flex-row gap-6">
          <div className="w-full md:w-1/3 space-y-2">
            <h3 className="text-lg font-semibold mb-2">Categories</h3>
            <ScrollArea className="h-[400px] rounded-md border">
              {promptCategories.map((category) => (
                <Button
                  key={category}
                  variant={
                    selectedCategory === category ? "secondary" : "ghost"
                  }
                  className="w-full justify-start"
                  onClick={() => handleCategoryChange(category)}
                >
                  {category}
                </Button>
              ))}
            </ScrollArea>
          </div>
          <div className="w-full md:w-2/3 space-y-2">
            <h3 className="text-lg font-semibold mb-2">Available Prompts</h3>
            <ScrollArea className="h-[400px] rounded-md border p-4">
              {allActions
                .filter(
                  (action) =>
                    action.category.toLowerCase() ===
                    selectedCategory.toLowerCase()
                )
                .map((action) => (
                  <div>
                    <Collapsible
                      key={action.name}
                      open={expandedPrompts.includes(action.name)}
                      onOpenChange={() => toggleExpanded(action.name)}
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
                              // <prompt.icon className="h-4 w-4 mr-2" />
                              <></>
                            )}
                            {action.name}
                          </Button>
                        </CollapsibleTrigger>
                        {!expandedPrompts.includes(action.name) && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => togglePrompt(action.name)}
                          >
                            {selectedPrompts.includes(action.name) ? (
                              <X className="h-4 w-4" />
                            ) : (
                              <Plus className="h-4 w-4" />
                            )}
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
                          onClick={() => togglePrompt(action.name)}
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
        </CardContent>
        <CardFooter className="flex flex-col items-stretch gap-4">
          <div className="flex flex-wrap gap-2 h-4">
            {selectedPrompts.map((prompt) => (
              <Badge variant="secondary" key={prompt} className="text-xs">
                {prompt.length > 30 ? prompt.substring(0, 30) + "..." : prompt}
              </Badge>
            ))}
          </div>
          <Button
            onClick={() => handleSavePrompts(userId || "")}
            className="w-full text-lg"
            size="lg"
          >
            Save Selected Prompts
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
