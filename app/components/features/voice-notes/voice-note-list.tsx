import { cn } from "~/lib/utils";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import { VoiceNoteCard } from "./voice-note-card";
import { VoiceNoteContextMenu } from "./voice-note-context-menu";
import { useInfiniteQuery } from "@tanstack/react-query";
import { getAllUserNotes } from "~/services/backend/user-service";
import { useAuth } from "~/stores/use-auth";
import { useEffect, useRef, useCallback } from "react";
import VoiceNoteListSkeleton from "./voice-note-list-skeleton";

export function VoiceNoteList() {
  const { accessToken, userId } = useAuth();
  const { voiceNote } = useVoiceNoteStore();
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ["notes", userId, accessToken],
      queryFn: ({ pageParam }: { pageParam: string | undefined }) =>
        getAllUserNotes(userId, accessToken, pageParam),
      getNextPageParam: (lastPage) => {
        const lastNote = lastPage.notes[lastPage.notes.length - 1];
        return lastNote ? lastNote.id : undefined;
      },
      initialPageParam: undefined,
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

  // Used to ensure we only load the pagination visuals if there's actually more notes to load.
  let totalExceedsLimit =
    (data?.pages[0].totalCount || 0) > (data?.pages[0].notes.length || 0);

  return (
    <div className="flex shrink-0 flex-col overflow-y-scroll h-full pb-36">
      {data?.pages.map((page) =>
        page.notes.map((note) => (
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
        ))
      )}
      <div ref={loadMoreRef}>
        {isFetchingNextPage && totalExceedsLimit && (
          <VoiceNoteListSkeleton count={2} />
        )}
      </div>
    </div>
  );
}
