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

import { ActionItem } from "~/types/action-item-types";
import ActionItemRow from "../voice-notes/details/action-items/action-item-row";

interface ActionItemsTableProps {
  items: z.infer<typeof ActionItem>[];
  compact?: boolean;
}

export default function ActionItemsTable({
  items,
  compact = false,
}: ActionItemsTableProps) {
  const headers = compact
    ? ["Task", "Due", "Assigned", "Status"]
    : ["Task", "Due", "Assigned", "Status", "Note", "Date"];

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
        {items
          .slice()
          .sort((a, b) => {
            if (a.completed === b.completed) {
              return (
                new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
              );
            }
            return a.completed ? 1 : -1;
          })
          .map((item) => (
            <ActionItemRow
              key={item.id}
              actionItem={item}
              compact={compact || false}
            />
          ))}
      </TableBody>
      <TableFooter></TableFooter>
    </Table>
  );
}
