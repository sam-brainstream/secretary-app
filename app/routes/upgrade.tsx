import { getAuth } from "@clerk/remix/ssr.server";
import { LoaderFunction } from "@remix-run/node";
import { redirect } from "@remix-run/react";
import { AppHeader } from "~/components/features/app/app-header";
import UpgradeCard from "~/components/features/upgrade/upgrade-card";

export const loader: LoaderFunction = async (args) => {
  const { userId } = await getAuth(args);
  if (!userId) {
    return redirect("/sign-in");
  }
  return {};
};

export default function UpgradePage({}) {
  return (
    <div>
      <div className="flex flex-col justify-center items-center">
        <AppHeader>Upgrade</AppHeader>

        <div className="h-full flex items-center justify-center gap-16">
          <UpgradeCard />
          <UpgradeCard />
        </div>
      </div>
    </div>
  );
}
