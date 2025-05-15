"use client";

import { z } from "zod";
import {
  Table,
  TableBody,
  TableCaption,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getUserActionItems } from "~/services/backend/action-item-service";
import { useAuth } from "~/stores/use-auth";
import { ActionItem } from "~/types/action-item-types";
import ActionItemRow from "../voice-notes/details/action-items/action-item-row";

interface ActionItemsTableProps {
  items?: z.infer<typeof ActionItem>[];
  compact?: boolean;
}

export default function ActionItemsTable({
  items: propItems = [],
  compact = false,
}: ActionItemsTableProps) {
  const { userId, accessToken } = useAuth();
  const queryClient = useQueryClient();

  const {
    data: fetchedItems = [] as z.infer<typeof ActionItem>[],
    error,
    isLoading,
  } = useQuery({
    queryFn: async () => getUserActionItems(userId || "", accessToken),
    queryKey: ["actionItems"],
    enabled: !!accessToken && !!userId,
    refetchOnWindowFocus: false,
  });

  const items = compact ? propItems : fetchedItems;

  const headers = compact
    ? ["Task", "Due", "Assigned", "Status"]
    : ["Task", "Due", "Assigned", "Status", "Note", "Date"];

  const handleDeleteItem = async (itemId: string) => {
    queryClient.setQueryData(
      ["actionItems"],
      (oldItems: z.infer<typeof ActionItem>[] | undefined) => {
        return oldItems ? oldItems.filter((item) => item.id !== itemId) : [];
      }
    );
    await queryClient.refetchQueries({
      queryKey: ["actionItems", userId, accessToken],
    });
  };

  return (
    <Table>
      <TableCaption></TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[75px]"></TableHead>
          {headers.map((elm) => {
            return (
              <TableHead key={elm} className="mx-0 px-0">
                {elm}
              </TableHead>
            );
          })}
        </TableRow>
      </TableHeader>
      <TableBody>
        {(items || []).map((item) => (
          <ActionItemRow
            key={item.id}
            actionItem={item}
            compact={compact || false}
            onDelete={() => handleDeleteItem(item.id)}
          />
        ))}
      </TableBody>
      <TableFooter></TableFooter>
    </Table>
  );
}
