// TODO

import { Calendar, Hourglass } from "lucide-react";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import ActionAccordionList from "./action-result/action-accordion-list";
import EditableTitle from "../editable-title";
import { useEffect, useState } from "react";
import { getCompactDatetime, secondsToMinutes } from "~/lib/utils";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "~/stores/use-auth";
import { saveNoteTitle } from "~/services/backend/note-service";

type VoiceNoteDetailsProps = {
  actions?: any;
};

export default function VoiceNoteDetails({}: VoiceNoteDetailsProps) {
  const { accessToken } = useAuth();
  const { voiceNote, setVoiceNoteTitle } = useVoiceNoteStore();

  const queryClient = useQueryClient();

  const [title, setTitle] = useState(voiceNote?.title);
  useEffect(() => {
    setTitle(voiceNote?.title);
  }, [voiceNote]);

  const mutation = useMutation({
    mutationFn: async (newTitle: string) => {
      const noteId = voiceNote?.id;
      if (accessToken && noteId) {
        await saveNoteTitle(newTitle, noteId, accessToken);
      }
      return newTitle;
    },
    onSuccess: (newTitle: string) => {
      setVoiceNoteTitle(newTitle);
      queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });

  const handleTitleSave = (newTitle: string) => {
    mutation.mutate(newTitle);
  };

  if (!voiceNote) {
    return;
  }

  return (
    <div className="flex flex-col overflow-y-scroll h-full">
      <header className="w-full">
        <EditableTitle onSave={handleTitleSave}>
          <h1 className="text-2xl font-medium mb-2">{title}</h1>
        </EditableTitle>
        <div className="flex flex-row text-sm gap-4">
          <div className="flex items-center justify-center text-center">
            <Calendar className="h-5 w-5 mr-1" />
            <span>{getCompactDatetime(voiceNote.created_at)}</span>
          </div>
          <div className="flex items-center justify-center text-center">
            <Hourglass className="h-5 w-5 mr-1" />
            <span>
              {secondsToMinutes(voiceNote.audio_file.duration)} minutes
            </span>
          </div>{" "}
          {/* // TODO */}
        </div>
        <div className="ml-1 mt-2 mb-2 text-sm text-neutral-800 p-4 shadow-xs rounded-lg border border-neutral-100">
          {voiceNote.about}
        </div>
      </header>
      {/* <Accordion type="single"></Accordion> */}
      <ActionAccordionList
        actionResults={voiceNote.action_results}
        noteId={voiceNote.id}
      />
      {/* <ActionAccordionList /> */}
    </div>
  );
}
