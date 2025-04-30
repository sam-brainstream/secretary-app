import { Skeleton } from "~/components/ui/skeleton";

function VoiceNoteCardSkeleton() {
  return (
    <div className="flex items-center rounded-lg cursor-not-allowed">
      <div className="m-4">
        <Skeleton className="h-12 w-12 rounded-full" />
      </div>
      <div className="flex flex-col pr-4 py-3 w-full">
        <Skeleton className="h-6 w-3/4 mb-2" />
        <div className="flex items-center">
          <Skeleton className="h-4 w-1/4 mr-2" />
          <Skeleton className="h-4 w-1/4" />
        </div>
      </div>
    </div>
  );
}

export default function VoiceNoteListSkeleton({
  count = 3,
  hasTitle = true,
}: {
  count?: number;
  hasTitle?: boolean;
}) {
  return (
    <div className="flex shrink-0 flex-col">
      {[...Array(count)].map((_, index) => (
        <div key={index} className="w-full mb-4">
          {hasTitle && <Skeleton className="h-6 w-1/4 mb-2" />}
          <VoiceNoteCardSkeleton />
        </div>
      ))}
    </div>
  );
}
