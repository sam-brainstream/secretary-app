import { useQueryClient } from "@tanstack/react-query";
import { Loader, Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { v4 as uuidv4 } from "uuid";
import type { z } from "zod";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion";
import { getLucideIconElement } from "~/lib/icon";
import { cn } from "~/lib/utils";
import {
  deleteActionResult,
  executeAction,
} from "~/services/backend/smart-action-service";
import { useAuth } from "~/stores/use-auth";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import {
  SmartActionResult,
  type SmartAction,
} from "~/types/smart-action-types";
import ActionResultContent from "./action-result-content";
import SmartActionSkeletonRow from "./smart-action-skeleton-row";
import TestToolbelt from "./test-toolbelt";

interface TestRowProps {
  actionId: string;
  content?: string;
  actionResultId?: string;
}

// we need to know...
// 1. if it's been generated before
//    a. if true, what is inside of the note
//

// we need to be able to...
// 0. if the content exists, provide it. otherwise, it's blank.
// 1. generate the action content - action id
// 2. regenerate the action content
// 3. delete the content
//    to delete, we need to remove the content on the UI and also remove the entry in the Firebase
//    a. if we delete it, we need to be able to click it again to generate it.

export default function TestRow({
  actionId,
  content,
  actionResultId,
}: TestRowProps) {
  const { userId, accessToken } = useAuth();
  const {
    voiceNote,
    deleteActionResult: localDeleteActionResult,
    addActionResult: localAddActionResult,
  } = useVoiceNoteStore();
  const [rowContent, setRowContent] = useState(content ? content : "");
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();
  const action = queryClient
    .getQueryData<z.infer<typeof SmartAction>[]>([
      "allSmartActions",
      userId,
      accessToken,
    ])
    ?.find((action) => action.id === actionId);
  const noteId = voiceNote?.id || "";

  const testWrite = () => {
    const newActionResult = SmartActionResult.parse({
      action_id: actionId,
      action_name: action?.name,
      content: rowContent,
      id: uuidv4(),
    });

    // Update React Query cache
    queryClient.setQueryData(["notes", userId, accessToken], (oldData: any) => {
      if (!oldData?.pages) return oldData;
      return {
        ...oldData,
        pages: oldData.pages.map((page: any) => ({
          ...page,
          notes: page.notes.map((note: any) => ({
            ...note,
            action_results: [...(note.action_results || []), newActionResult],
          })),
        })),
      };
    });

    // Also update Zustand store
    localAddActionResult(newActionResult);
  };

  const testDelete = () => {
    queryClient.setQueryData(["notes", userId, accessToken], (oldData: any) => {
      if (!oldData?.pages) return oldData;

      return {
        ...oldData,
        pages: oldData.pages.map((page: any) => ({
          ...page,
          notes: page.notes.map((note: any) => ({
            ...note,
            action_results:
              note.action_results?.filter(
                (result: any) => result.action_id !== actionId
              ) ?? [],
          })),
        })),
      };
    });
  };

  const executeMutation = executeAction(
    noteId,
    accessToken || "",
    setRowContent
  );

  const deleteMutation = deleteActionResult(noteId, accessToken || "");

  const handleGenerate = () => {
    setRowContent("");
    setLoading(true);
    executeMutation.mutate(action!, {
      onSuccess: () => {
        setLoading(false);
      },
      onError: () => {
        setLoading(false);
      },
    });
  };

  const handleRegenerate = () => {
    handleDelete();
    handleGenerate();
    testWrite();
  };

  const handleDelete = () => {
    setRowContent("");
    if (actionResultId) {
      localDeleteActionResult(actionResultId);
    }
    deleteMutation.mutate(actionId, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["notes"] });
      },
    });
  };

  const handleClick = () => {
    if (rowContent.length <= 0) {
      handleGenerate();
    }
  };

  if (!action?.name) {
    return <SmartActionSkeletonRow />;
  }

  return (
    <AccordionItem
      value={actionId}
      key={actionId}
      onClick={() => handleClick()}
    >
      <AccordionTrigger>
        <div className="flex items-center justify-center">
          {loading ? (
            <Loader className="mr-1 h-4.5 text-neutral-300 animate-spin" />
          ) : rowContent.length > 0 ? (
            getLucideIconElement(action?.icon || "", {
              className: cn("mr-1 h-4.5 text-neutral-300"),
            })
          ) : (
            <Plus className="mr-1 h-4.5 text-neutral-300" />
          )}
          <span className="text-neutral-600">{action?.name}</span>
        </div>
      </AccordionTrigger>

      <AccordionContent>
        <ActionResultContent content={rowContent} />
        <TestToolbelt
          content={rowContent}
          handleDelete={handleDelete}
          handleRegenerate={handleRegenerate}
        />
      </AccordionContent>
    </AccordionItem>
  );
}
