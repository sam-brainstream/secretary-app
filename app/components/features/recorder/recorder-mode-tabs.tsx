import { useState } from "react";

import Recorder from "./recorder";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { useDialogStore } from "~/hooks/use-dialog";
import { useRecorderStore } from "~/hooks/use-recorder-store/use-recorder-store";
import { supabase } from "~/lib/auth/supabaseClient";

type RecorderModeTabsProps = {};

export default function RecorderModeTabs({}: RecorderModeTabsProps) {
  const { isRecording, clearRecording, stopRecording } = useRecorderStore();
  const [tab, setTab] = useState("record");
  const openDialog = useDialogStore((state) => state.openDialog);
  const closeDialog = useDialogStore((state) => state.closeDialog);

  // const x = supabase.auth.getUser();
  // console.log("x:", x);

  const items = [
    {
      title: "Record",
      value: "record",
      tooltip: "Record your audio.",
      component: <Recorder mode="default" />,
    },
    {
      title: "Secure Scribe",
      value: "scribe",
      tooltip: "Zero data retention recording.",
      component: <Recorder mode="scribe" />,
    },
    {
      title: "Upload",
      value: "upload",
      tooltip: "Upload a file.",
    },
  ];

  function handleTabClick(value: string) {
    if (isRecording) {
      openDialog(
        () => {
          setTab(value);
          clearRecording();
          closeDialog();
        },
        () => {}
      );
    } else {
      setTab(value);
    }
  }
  return (
    <Tabs
      activationMode="automatic"
      defaultValue="record"
      value={tab}
      className="flex flex-col text-center inline-flex gap-4 flex-none"
    >
      <TabsList className="flex-none">
        {items.map((item) => (
          <TabsTrigger
            key={item.value}
            value={item.value}
            onClick={() => handleTabClick(item.value)}
          >
            {item.title}
          </TabsTrigger>
        ))}
      </TabsList>
      {items.map((item) => (
        <TabsContent key={item.value} value={item.value}>
          <div className="flex justify-center items-center flex-col gap-4 pt-2 text-center">
            <div className="w-64 h-12 text-center overflow-hidden text-ellipsis flex-shrink-0">
              {item.tooltip}
            </div>
            {item.component}
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
