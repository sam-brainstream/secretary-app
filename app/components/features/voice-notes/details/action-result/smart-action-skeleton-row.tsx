import { Skeleton } from "~/components/ui/skeleton";
import { AccordionItem } from "~/components/ui/accordion";

export default function SmartActionSkeletonRow() {
  return (
    <AccordionItem value={""} disabled>
      <div className="flex items-center space-x-2 h-13 ml-1">
        <Skeleton className="mr-1 h-5 w-5 rounded-sm" />
        <Skeleton className="h-6 w-28 rounded" />
      </div>
    </AccordionItem>
  );
}
