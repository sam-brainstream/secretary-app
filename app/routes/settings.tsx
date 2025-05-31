import { AppHeader } from "~/components/features/app/header/app-header";
import SettingsTabs from "~/components/features/settings/settings-tabs";

export default function Settings() {
  return (
    <div className="w-full flex flex-col">
      <AppHeader>Settings</AppHeader>
      <div className="flex flex-col mx-auto mt-2">
        <SettingsTabs />
      </div>
    </div>
  );
}
