import type { Route } from "./+types/home";

import { AppHeader } from "~/components/features/app/app-header";
import RecorderModeTabs from "~/components/features/recorder/recorder-mode-tabs";

// export const loader: LoaderFunction = async (args) => {
//   const { userId } = await getAuth(args);
//   if (!userId) {
//     return redirect("/sign-in");
//   }
//   return {};
// };
// todo
export function meta({}: Route.MetaArgs) {
  return [
    { title: "New Recording" },
    { name: "description", content: "Record a meeting." },
  ];
}

export default function NewPage() {
  return (
    <div>
      <AppHeader>New Recording</AppHeader>
      <div className="flex justify-center pt-24 inline-block">
        <RecorderModeTabs />
      </div>
    </div>
  );
}
