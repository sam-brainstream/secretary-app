import { useInfiniteQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { groupBy } from "lodash";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "~/lib/utils";
import { getAllUserNotes } from "~/services/backend/user-service";
import { useAuth } from "~/stores/use-auth";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import { VoiceNoteCard } from "./voice-note-card";
import { VoiceNoteContextMenu } from "./voice-note-context-menu";
import VoiceNoteListSkeleton from "./voice-note-list-skeleton";

export function VoiceNoteList() {
  const [isRefetching, setIsRefetching] = useState(false); // Local loading state
  const { userId, accessToken } = useAuth();
  const { voiceNote, isNoteUploading: isNoteLoading } = useVoiceNoteStore();
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isLoading,
  } = useInfiniteQuery({
    queryKey: ["notes", userId, accessToken],
    queryFn: ({ pageParam }: { pageParam: string | undefined }) => {
      return getAllUserNotes(userId, accessToken, pageParam);
    },
    getNextPageParam: (lastPage) => {
      const lastNote = lastPage.notes[lastPage.notes.length - 1];
      return lastNote ? lastNote.created_at : undefined;
    },
    initialPageParam: undefined,
    staleTime: 1000 * 60 * 5,
    enabled: !!accessToken,
  });

  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const target = entries[0];
      if (target.isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    },
    [fetchNextPage, hasNextPage, isFetchingNextPage]
  );

  useEffect(() => {
    const option = {
      root: null,
      rootMargin: "20px",
      threshold: 0.1,
    };
    const observer = new IntersectionObserver(handleObserver, option);
    if (loadMoreRef.current) observer.observe(loadMoreRef.current);
    return () => {
      if (loadMoreRef.current) observer.unobserve(loadMoreRef.current);
    };
  }, [handleObserver]);

  useEffect(() => {
    if (accessToken) {
      setIsRefetching(true);
      refetch().then(() => {
        setIsRefetching(false);
      });
    }
  }, [isNoteLoading]);

  // Used to ensure we only load the pagination visuals if there's actually more notes to load.
  let totalExceedsLimit =
    (data?.pages[0].totalCount || 0) > (data?.pages[0].notes.length || 0);

  if (!data?.pages || isLoading) {
    return <VoiceNoteListSkeleton count={3} />;
  }

  // Group notes by date using lodash
  const groupedNotes = groupBy(
    data.pages.flatMap((page) => page.notes),
    (note) => format(new Date(note.created_at), "MMMM do, yyyy")
  );

  return (
    <div className="flex shrink-0 flex-col overflow-y-scroll h-full pb-36">
      {(isRefetching || isNoteLoading) && (
        <VoiceNoteListSkeleton count={1} hasTitle={false} />
      )}
      {Object.entries(groupedNotes).map(([date, notes]) => (
        <div key={date}>
          <h2 className="text-lg font-medium text-amber-800 font-bold">
            {date}
          </h2>
          {notes.map((note) => (
            <div key={note.id} className="w-full">
              <VoiceNoteContextMenu note={note} key={note.id}>
                <VoiceNoteCard
                  note={note}
                  className={cn(
                    "my-4 hover:bg-neutral-50",
                    note?.id === voiceNote?.id &&
                      "bg-secondary hover:bg-secondary"
                  )}
                />
              </VoiceNoteContextMenu>
            </div>
          ))}
        </div>
      ))}
      <div ref={loadMoreRef}>
        {isFetchingNextPage && totalExceedsLimit && (
          <VoiceNoteListSkeleton count={10} hasTitle={false} />
        )}
      </div>
    </div>
  );
}
