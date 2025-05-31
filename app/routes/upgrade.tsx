import { AppHeader } from "~/components/features/app/header/app-header";
import UpgradeCard from "~/components/features/upgrade/upgrade-card";

export default function UpgradePage({}) {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex-1 w-full flex items-center justify-center py-8">
        <UpgradeCard />
      </div>
    </div>
  );
}
