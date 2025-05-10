// TODO

import { Calendar, Hourglass } from "lucide-react";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import ActionAccordionList from "./action-result/action-accordion-list";
import EditableTitle from "../editable-title";
import { useEffect, useState } from "react";
import { getCompactDatetime, secondsToMinutes } from "~/lib/utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "~/stores/use-auth";
import { saveNoteTitle } from "~/services/backend/note-service";
import VoiceNoteHeader from "./voice-note-header";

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
      <VoiceNoteHeader handleSave={handleTitleSave} />
      <ActionAccordionList
        actionResults={voiceNote.action_results}
        noteId={voiceNote.id}
      />
    </div>
  );
}
