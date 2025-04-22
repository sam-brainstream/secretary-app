import { cn } from "~/lib/utils";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import { VoiceNoteCard } from "./voice-note-card";
import { VoiceNoteContextMenu } from "./voice-note-context-menu";
// import VoiceNoteListPagination from "./voice-note-list-pagination";
import { useQuery } from "@tanstack/react-query";
import { getAllUserNotes } from "~/services/backend/user-service";
import { useAuth } from "~/stores/use-auth";

export function VoiceNoteList() {
  const { accessToken, userId } = useAuth();
  const { voiceNote } = useVoiceNoteStore();

  const { data } = useQuery({
    queryKey: ["notes", userId, accessToken],
    queryFn: () => getAllUserNotes(userId, accessToken),
    enabled: !!accessToken,
  }); //   return <h3>No current notes.</h3>;

  // const totalPages = Math.ceil(userNoteCount / NOTES_PER_PAGE);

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
      {data?.notes.map((note) => (
        <div key={note.id} className="w-full">
          {/* <h3 className="text-primary">{note.}</h3> */}
          <VoiceNoteContextMenu note={note} key={note.id}>
            <VoiceNoteCard
              note={note}
              className={cn(
                "my-4 hover:bg-neutral-50",
                note?.id === voiceNote?.id && "bg-secondary hover:bg-secondary"
              )}
            />
          </VoiceNoteContextMenu>
        </div>
      ))}

      {/* <NotesPagination /> */}
    </div>
  );
}
