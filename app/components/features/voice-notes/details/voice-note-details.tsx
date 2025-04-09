// TODO

import { Calendar, Hourglass } from "lucide-react";
import { useVoiceNoteStore } from "~/stores/use-voice-note-store";
import ActionAccordionList from "./action-accordion-list";
import EditableTitle from "../editable-title";
import { useEffect, useState } from "react";
import { getCompactDatetime, secondsToMinutes } from "~/lib/utils";
import { getBackendURL } from "~/lib/dev";
// import { useAuth } from "@clerk/remix";

type VoiceNoteDetailsProps = {
  actions?: any;
};

export default function VoiceNoteDetails({}: VoiceNoteDetailsProps) {
  const { voiceNote, setVoiceNoteTitle } = useVoiceNoteStore();
  // const { getToken } = useAuth();
  const [title, setTitle] = useState(voiceNote?.title);

  useEffect(() => {
    setTitle(voiceNote?.title);
  }, [voiceNote]);

  if (!voiceNote) {
    return;
  }
  const handleTitleSave = async (newTitle: string) => {
    // const token = await getToken();
    // await fetch(`${getBackendURL()}/note/${voiceNote.id}/update_field`, {
    //   method: "PATCH",
    //   headers: {
    //     "Content-Type": "application/json",
    //     Authorization: `Bearer ${token}`,
    //   },
    //   body: JSON.stringify({ title: newTitle }),
    // });
    console.log("setVoiceNoteTitle:", newTitle);
    setVoiceNoteTitle(newTitle);
    return;
  };

  return (
    <div className="flex flex-col overflow-y-scroll h-full">
      <header className="w-full">
        <EditableTitle onSave={handleTitleSave}>
          <h1 className="text-2xl font-bold mb-2">{title}</h1>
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
