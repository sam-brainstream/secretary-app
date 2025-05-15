import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { z } from "zod";
import ActionItemsTable from "~/components/features/actions/action-items-table";
import { Button } from "~/components/ui/button";
import { cn, parseTable } from "~/lib/utils";
import {
  getActionItemIdsByNoteId,
  getUserActionItems,
} from "~/services/backend/action-item-service";
import { useAuth } from "~/stores/use-auth";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import { ActionItem } from "~/types/action-item-types";
import {
  SmartActionCategory,
  type SmartAction,
} from "~/types/smart-action-types";

interface SmartActionResultContentProps {
  content?: string; // The markdown content to be rendered.
  action: z.infer<typeof SmartAction>;
}
/**
 * ActionContent component renders markdown content with custom styles.
 * It uses ReactMarkdown to parse and display markdown content, and applies
 * additional styles for tables using a style tag.
 *
 * @param {ActionContentProps} props - The props for the component.
 * @returns {JSX.Element} The rendered component.
 */
export default function SmartActionResultContent({
  action,
  content,
  ...props
}: SmartActionResultContentProps & React.HTMLAttributes<HTMLDivElement>) {
  // Define custom styles for table elements in markdown content.
  const styles = `
    <style>
    table {
      border-collapse: collapse;
      width: 100%;
    }

    th, td {
      border: 1px solid #ddd;
      padding: 8px;
      text-align: left;
    }

    th {
      background-color: #f2f2f2;
    }
    </style>
  `;
  const { userId, accessToken } = useAuth();
  const { voiceNote } = useVoiceNoteStore();

  const queryClient = useQueryClient();
  const isActionItems = action.name === SmartActionCategory.ActionItems;
  // if there are pre-existing action items, load them here.

  const {
    data: noteActionItems = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["actionItems", userId, accessToken],
    queryFn: () => getUserActionItems(userId || "", accessToken),
    enabled: !!userId && !!accessToken,
    refetchOnWindowFocus: false, // optional, depending on your needs
  });

  return (
    <div className={cn("ml-5 max-h-96 overflow-y-scroll")}>
      {/* Inject custom styles into the component */}
      <div
        dangerouslySetInnerHTML={{ __html: styles }}
        className={cn("ml-6 mr-10 text-left")}
      />
      {/* Render markdown content with ReactMarkdown and apply remarkGfm plugin */}
      <Button
        onClick={() =>
          queryClient.invalidateQueries({
            queryKey: ["actionItems", userId, accessToken],
          })
        }
      >
        Refresh
      </Button>
      {!isActionItems || noteActionItems.length <= 0 ? (
        <>
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
        </>
      ) : (
        <>
          <ActionItemsTable compact items={noteActionItems} />
        </>
      )}
    </div>
  );
}
