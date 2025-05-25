import { useQuery } from "@tanstack/react-query";
import { CreditCard, Crown } from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "~/components/ui/button";
import {
  getUser,
  getUserSubscriptionPlan,
} from "~/services/backend/user-service";
import { useAuth } from "~/stores/use-auth";

export default function SubscriptionTab() {
  const { accessToken, user } = useAuth();
  // Fetch user subscription data
  const { data: subscriptionPlan, isLoading } = useQuery({
    queryKey: ["userSubscription", accessToken],
    queryFn: () => getUserSubscriptionPlan(accessToken || ""),
    enabled: !!accessToken,
  });

  const { data: userProfile, isLoading: isLoadingProfile } = useQuery({
    queryKey: ["userProfile", accessToken],
    queryFn: async () => {
      // This would typically call an API to get the user profile
      // For now, we'll mock this with the auth user data
      return {
        firstName: user?.user_metadata?.first_name || "",
        lastName: user?.user_metadata?.last_name || "",
        email: user?.email || "",
        // Mock payment details for demo purposes
        paymentDetails: {
          brand: "Visa",
          last_four: "4242",
          name: `${user?.user_metadata?.first_name || ""} ${
            user?.user_metadata?.last_name || ""
          }`,
        },
        // Mock subscription details for demo purposes
        subscriptionDetails:
          subscriptionPlan === "EXECUTIVE"
            ? {
                status: "active",
                status_formatted: "Active",
                renews_at: new Date(
                  Date.now() + 30 * 24 * 60 * 60 * 1000
                ).toISOString(),
                product_name: "Executive Plan",
              }
            : null,
      };
    },
    enabled: !!accessToken && !!user,
  });

  const { data: userObject } = useQuery({
    queryKey: ["userObject", accessToken],
    queryFn: () => getUser(user?.id || "", accessToken || ""),
    enabled: !!accessToken && !!user,
  });

  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      <div className="bg-amber-50 rounded-lg p-4 border border-amber-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-amber-800">
              Current Plan: {userObject?.plan || "Loading..."}
            </h3>
            {userObject?.plan === "EXECUTIVE" && (
              <div className="flex items-center gap-1">
                <Crown className="h-4 w-4 text-amber-500" />
                <p className="text-sm text-gray-600 mt-1">
                  You have access to all premium features.
                </p>
              </div>
            )}
            {userObject?.plan === "ESSENTIAL" && (
              <p className="text-sm text-gray-600 mt-1">
                Essential plan with core features.
              </p>
            )}
          </div>
          {subscriptionPlan !== "EXECUTIVE" && (
            <Button
              onClick={() => navigate("/upgrade")}
              className="bg-amber-400 hover:bg-amber-300 active:bg-amber-500 text-white"
            >
              Upgrade
            </Button>
          )}
        </div>
      </div>
      {userObject?.card_details &&
        userObject.subscription_details?.is_active && (
          <div className="mt-4">
            <h3 className="font-medium text-gray-700 mb-2">Payment Method</h3>
            <div className="flex items-center p-3 border rounded-md bg-gray-50">
              <div className="mr-4">
                <CreditCard className="h-8 w-8 text-gray-400" />
              </div>
              <div>
                <p className="font-medium">
                  {userObject?.card_details?.brand.toUpperCase()}
                </p>
                <p className="text-sm text-gray-500">
                  •••• •••• •••• {userObject?.card_details?.last_four}
                </p>
                <p className="text-sm text-gray-500">
                  {userObject?.card_details?.name}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="ml-auto"
                onClick={() => navigate("/billing")}
              >
                Update
              </Button>
            </div>
          </div>
        )}
      {userProfile?.subscriptionDetails && (
        <div className="mt-4">
          <h3 className="font-medium text-gray-700 mb-2">
            Subscription Details
          </h3>
          <div className="text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Status:</span>
              <span className="font-medium">
                {userObject?.subscription_details?.is_active
                  ? "Active"
                  : "Inactive"}
              </span>
            </div>
            {userObject?.subscription_details?.is_active && (
              <>
                <div className="flex justify-between">
                  <span className="text-gray-600">Renews on:</span>
                  <span className="font-medium">
                    {userObject?.subscription_details?.renewal_date && (
                      <>
                        {new Date(
                          userObject?.subscription_details?.renewal_date
                        ).toLocaleDateString()}
                      </>
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Product ID:</span>
                  <span className="font-medium">
                    {userObject?.subscription_details?.product_id}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Order ID:</span>
                  <span className="font-medium">
                    {userObject?.subscription_details?.order_id}
                  </span>
                </div>
                <div className="flex justify-end mt-2">
                  <Button
                    variant="secondary"
                    onClick={() => navigate("/billing")}
                  >
                    Cancel Subscription
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
