import { useEffect, useRef, useState, useCallback } from "react";
import { z } from "zod";
import { VoiceNote } from "~/types/voice-note-types";
import { VoiceNoteCard } from "./voice-note-card";
import VoiceNoteListSkeleton from "./voice-note-list-skeleton";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import { cn } from "~/lib/utils";
import { VoiceNoteContextMenu } from "./voice-note-context-menu";
// import VoiceNoteListPagination from "./voice-note-list-pagination";
import { getBackendURL } from "~/lib/dev";

const NOTES_PER_PAGE = 20;

export function VoiceNoteList() {
  // const { userNotes, userNoteCount } = useLoaderData() as {
  //   userNotes: z.infer<typeof VoiceNote>[];
  //   userNoteCount: number;
  // };

  const userNotes: z.infer<typeof VoiceNote>[] = [];
  const userNoteCount = 0;

  const { voiceNote, setNotes } = useVoiceNoteStore();

  // const [currentPage, setCurrentPage] = useState(1);
  // const [notes, setLocalNotes] = useState(userNotes);
  // const pageCursors = useRef<Map<number, string | null>>(new Map());
  // const notesCache = useRef<Map<number, z.infer<typeof VoiceNote>[]>>(
  //   new Map()
  // );
  // const { userId, getToken } = useAuth();
  // todo

  // const initializePageCursors = useCallback(() => {
  //   const lastNote = userNotes[userNotes.length - 1];
  //   if (lastNote) {
  //     pageCursors.current.set(2, lastNote.created_at);
  //   }
  //   pageCursors.current.set(1, null);
  // }, [userNotes]);

  // useEffect(() => {
  //   setNotes(userNotes);
  //   setLocalNotes(userNotes);
  //   initializePageCursors();
  //   notesCache.current.set(1, userNotes); // Cache the initial notes
  // }, [userNotes, setNotes, initializePageCursors]);

  // const fetchNotesForPage = useCallback(async () => {
  //   if (notesCache.current.has(currentPage)) {
  //     // Use cached notes if available
  //     const cachedNotes = notesCache.current.get(currentPage);
  //     setLocalNotes(cachedNotes || []);
  //     setNotes(cachedNotes || []);
  //     return;
  //   }

  //   const backendUrl = getBackendURL();
  //   const cursor = pageCursors.current.get(currentPage);
  //   const params = new URLSearchParams({ limit: NOTES_PER_PAGE.toString() });
  //   if (cursor) params.append("start_after", cursor);

  // const token = await getToken();

  // const response = await fetch(
  //   `${backendUrl}/user/${userId}/notes/?${params.toString()},`,
  //   {
  //     headers: {
  //       Authorization: `Bearer ${token}`,
  //     },
  //   }
  // );
  // const data = await response.json();
  // const newNotes = data.notes;
  // setLocalNotes(newNotes);
  // setNotes(newNotes);

  // Cache the new notes
  // notesCache.current.set(currentPage, newNotes);

  //   const lastNote = newNotes[newNotes.length - 1];
  //   if (lastNote) {
  //     pageCursors.current.set(currentPage + 1, lastNote.created_at);
  //   }
  // }, [currentPage, userId, setNotes]);

  // useEffect(() => {
  //   if (currentPage !== 1) {
  //     // fetchNotesForPage();
  //   } else {
  //     setLocalNotes(userNotes);
  //     setNotes(userNotes);
  //   }
  // }, [currentPage, fetchNotesForPage, userNotes, setNotes]);

  // const updatedNotes = notes.map((note) =>
  //   note.id === voiceNote?.id ? voiceNote : note
  // );

  // const groupedNotes = updatedNotes.reduce((acc, note) => {
  //   const date = new Date(note.created_at || "").toLocaleDateString();
  //   if (!acc[date]) acc[date] = [];
  //   acc[date].push(note);
  //   return acc;
  // }, {} as Record<string, z.infer<typeof VoiceNote>[]>);

  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);

  const groupedNotes: z.infer<typeof VoiceNote>[] = [];
  const notesForDate: z.infer<typeof VoiceNote>[] = [];
  const currentPage = 1;
  const setCurrentPage = () => {};

  if (!hasMounted) return <VoiceNoteListSkeleton />;
  if (!groupedNotes || Object.keys(groupedNotes).length === 0)
    return <h3>No current notes.</h3>;

  const totalPages = Math.ceil(userNoteCount / NOTES_PER_PAGE);

  // const NotesPagination = () => (
  //   <VoiceNoteListPagination
  //     totalPages={totalPages}
  //     currentPage={currentPage}
  //     setCurrentPage={setCurrentPage}
  //   />
  // );

  return (
    <div className="flex shrink-0 flex-col overflow-y-scroll h-full pb-36">
      {/* <NotesPagination /> */}
      {/* {Object.entries(groupedNotes)
        .sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime())
        .map(([date, notesForDate]) => (
          <div key={date} className="w-full">
            <h3 className="text-primary">{date}</h3>
            {notesForDate.map((note) => (
              <VoiceNoteContextMenu note={note} key={note.id}>
                <VoiceNoteCard
                  note={note}
                  className={cn(
                    "my-4 hover:bg-neutral-50",
                    voiceNote?.id === note.id &&
                      "bg-secondary hover:bg-secondary"
                  )}
                />
              </VoiceNoteContextMenu>
            ))}
          </div>
        ))} */}
      {/* <NotesPagination /> */}
    </div>
  );
}
