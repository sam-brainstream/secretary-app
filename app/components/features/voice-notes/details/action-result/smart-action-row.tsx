import { useQueryClient } from "@tanstack/react-query";
import { Loader, Plus } from "lucide-react";
import { useState } from "react";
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
  type SmartAction,
  SmartActionResult,
} from "~/types/smart-action-types";
import SmartActionResultContent from "./smart-action-result-content";
import SmartActionRowToolbelt from "./smart-action-row-toolbelt";
import SmartActionSkeletonRow from "./smart-action-skeleton-row";

interface TestRowProps {
  actionId: string;
  content?: string;
  actionResultId?: string;
  value: string;
  handleToggleRow: (value: string) => void;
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

export default function SmartActionRow({
  actionId,
  content,
  actionResultId,
  value,
  handleToggleRow,
}: TestRowProps) {
  const { userId, accessToken } = useAuth();
  const {
    voiceNote,
    deleteActionResult: localDeleteActionResult,
    addActionResult: localAddActionResult,
  } = useVoiceNoteStore();
  const [rowContent, setRowContent] = useState(content ? content : "");
  const [hasGenerated, setHasGenerated] = useState(rowContent.length > 0);
  const [loading, setLoading] = useState(false);
  const [newResultId, setNewResultId] = useState("");
  const queryClient = useQueryClient();
  const action = queryClient
    .getQueryData<z.infer<typeof SmartAction>[]>([
      "allSmartActions",
      userId,
      accessToken,
    ])
    ?.find((action) => action.id === actionId);
  const noteId = voiceNote?.id || "";

  const executeMutation = executeAction(
    noteId,
    accessToken || "",
    setRowContent,
    setNewResultId
  );

  const deleteMutation = deleteActionResult(noteId, accessToken || "");

  const logNoteResults = () => {
    const queryKey = ["notes", userId, accessToken];
    const data: any = queryClient.getQueryData(queryKey);

    if (!data) {
      console.log("No cached data found for notes.");
      return;
    }

    const targetNote: any = data.pages
      .flatMap((page: any) => page.notes)
      .find((note: any) => note.id === noteId);

    if (!targetNote) {
      console.log(`No note found with ID: ${noteId}`);
      return;
    }

    console.log(
      "Current action_results for note:",
      JSON.parse(JSON.stringify(targetNote.action_results))
    );
  };

  const handleGenerate = () => {
    setRowContent("");
    setLoading(true);

    executeMutation.mutate(action!, {
      onSuccess: ({ content: finalContent, id: finalId }) => {
        // Invalidate related cache (if needed)
        queryClient.invalidateQueries({
          queryKey: ["actionItems", userId, accessToken],
        });

        // Directly inject the dummy action result into the first page of notes
        console.log("Before injection:");
        logNoteResults();
        const dummyActionResult = SmartActionResult.parse({
          action_id: actionId,
          action_name: action?.name,
          content: finalContent,
          id: finalId,
        });
        queryClient.setQueryData(
          ["notes", userId, accessToken],
          (oldData: any) => {
            if (!oldData) return oldData;

            const newData = { ...oldData };
            const targetNote = newData.pages
              .flatMap((page: any) => page.notes)
              .find((note: any) => note.id === noteId);

            if (targetNote) {
              targetNote.action_results = [
                ...targetNote.action_results,
                dummyActionResult,
              ];
            }
            return newData;
          }
        );
        console.log("After Injection:");
        logNoteResults();
        setLoading(false);
        setHasGenerated(true);
      },
      onError: () => {
        setLoading(false);
      },
    });
  };

  const handleRegenerate = () => {
    handleDelete();
    handleToggleRow(value);
    handleGenerate();
  };

  const handleDelete = () => {
    setRowContent("");
    if (actionResultId) {
      localDeleteActionResult(actionResultId);
    }
    deleteMutation.mutate(actionId, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["notes"] });
        handleToggleRow(value);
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
    <AccordionItem value={value} key={actionId} onClick={() => handleClick()}>
      <AccordionTrigger onClick={() => handleToggleRow(value)}>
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
        <SmartActionResultContent
          content={rowContent}
          action={action}
          className={cn(loading && "text-neutral-300")}
        />
        <SmartActionRowToolbelt
          disabled={loading}
          content={rowContent}
          handleDelete={handleDelete}
          handleRegenerate={handleRegenerate}
        />
      </AccordionContent>
    </AccordionItem>
  );
}
