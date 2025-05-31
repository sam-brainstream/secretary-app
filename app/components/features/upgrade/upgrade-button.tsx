import { open } from "@tauri-apps/plugin-shell";
import { Button } from "~/components/ui/button";
import { useAuth } from "~/stores/use-auth";
import { useQuery } from "@tanstack/react-query";
import { getUserSubscriptionPlan } from "~/services/backend/user-service";
import {
  getPersistentValue,
  setPersistentValue,
  PersistentKeys,
} from "~/lib/tauri/persistent-storage";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

export default function UpgradeButton() {
  const navigate = useNavigate();
  const { userId, user, accessToken } = useAuth();
  const [refetchInterval, setRefetchInterval] = useState(9999);

  const handleUpgrade = () => {
    console.log("Emit subscription plan changed to EXECUTIVE");
    navigate("/upgrade-splash");
  };

  const { data, refetch, isLoading } = useQuery({
    queryKey: ["userSubscription", accessToken],
    queryFn: () => getUserSubscriptionPlan(accessToken || ""),
    enabled: !!accessToken,
    refetchInterval: refetchInterval, // only start spamming refetching after the user clicks Buy Executive
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    refetchOnReconnect: true,
    refetchIntervalInBackground: true,
  });

  useEffect(() => {
    const checkSubscribed = async () => {
      const plan = await getPersistentValue(PersistentKeys.SubscriptionPlan);
      console.log("Stored Plan:", plan);
      if (plan === "ESSENTIAL" && data === "EXECUTIVE") {
        // if the user has just subscribed to Executive
        await setPersistentValue(PersistentKeys.SubscriptionPlan, "EXECUTIVE");
        handleUpgrade();
      }
    };
    checkSubscribed();
  }, [data]);

  const email = user?.email;

  const checkoutUrl = new URL(
    "https://store.secretary.so/buy/8bbf8924-e73c-4005-a82f-235c64974f89"
  );
  checkoutUrl.searchParams.set("embed", "1");
  checkoutUrl.searchParams.set("media", "0");
  checkoutUrl.searchParams.set("logo", "0");
  if (userId)
    checkoutUrl.searchParams.set("checkout[custom][user_defined_id]", userId);
  if (email) checkoutUrl.searchParams.set("checkout[email]", email);

  return (
    <div>
      <Button
        className="w-full py-3 text-white font-medium text-lg lemonsqueezy-button"
        onClick={async () => {
          setRefetchInterval(1000 * 15);
          await open(checkoutUrl.toString());
        }}
      >
        Buy Executive
      </Button>
    </div>
  );
}
