import { z } from "zod";
import { ActionItem } from "~/types/action-item-types";

interface ActionItemTableProps {
  actionItems: z.infer<typeof ActionItem>[];
}

export default function ActionItemTable({}: ActionItemTableProps) {
  return <div></div>;
}
