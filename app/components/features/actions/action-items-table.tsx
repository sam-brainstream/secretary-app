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

import { useQuery } from "@tanstack/react-query";
import { getUserActionItems } from "~/services/backend/action-item-service";
import { useAuth } from "~/stores/use-auth";
import { ActionItem } from "~/types/action-item-types";
import ActionItemRow from "../voice-notes/details/action-items/action-item-row";
import { useEffect } from "react";

interface ActionItemsTableProps {
  items?: z.infer<typeof ActionItem>[];
  compact?: boolean;
  setRowContent: React.Dispatch<React.SetStateAction<string>>;
}

export default function ActionItemsTable({
  items: propItems = [],
  compact = false,
  setRowContent,
}: ActionItemsTableProps) {
  const { userId, accessToken } = useAuth();

  const {
    data: fetchedItems = [] as z.infer<typeof ActionItem>[],
    error,
    isLoading,
    refetch,
  } = useQuery({
    queryFn: async () => getUserActionItems(userId || "", accessToken),
    queryKey: ["actionItems", userId, accessToken],
    enabled: !!accessToken && !!userId,
    refetchOnWindowFocus: true,
  });

  const items = compact ? propItems : fetchedItems;

  const headers = compact
    ? ["Task", "Due", "Assigned", "Status"]
    : ["Task", "Due", "Assigned", "Status", "Note", "Date"];

  useEffect(() => {
    refetch();
  }, []);

  return (
    <div>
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
          {items.length > 0 ? (
            items.map((item) => (
              <ActionItemRow
                key={item.id}
                actionItem={item}
                compact={compact || false}
                setRowContent={setRowContent}
              />
            ))
          ) : (
            <TableRow>
              <TableHead colSpan={headers.length + 1} className="text-center">
                No action items.
              </TableHead>
            </TableRow>
          )}
        </TableBody>
        <TableFooter></TableFooter>
      </Table>
    </div>
  );
}
