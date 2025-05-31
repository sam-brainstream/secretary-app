import type { Route } from "./+types/home";

import { AppHeader } from "~/components/features/app/header/app-header";
import RecorderModeTabs from "~/components/features/recorder/recorder-mode-tabs";
import { useNavigate } from "react-router";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "New Recording" },
    { name: "description", content: "Record a meeting." },
  ];
}

export default function NewPage() {
  return (
    <div className="w-full">
      <AppHeader>New Recording</AppHeader>
      <div className="flex justify-center items-center pt-24">
        <RecorderModeTabs />
      </div>
    </div>
  );
}
