import { Button } from "~/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "~/components/ui/tabs";
import AccountTab from "./tabs/account-tab";
import SettingsTabContent from "./tabs/settings-tab-content";
import { Separator } from "~/components/ui/separator";
import SubscriptionTab from "./tabs/subscription-tab";
import NotificationsTab from "./tabs/notifications-tab";
import PrivacyTab from "./tabs/privacy-tab";
import SaveButton from "./save-button";

export default function SettingsTabs() {
  const items = [
    {
      description:
        "Make changes to your account here. Click save when you're done.",
      component: AccountTab,
      title: "Account",
      value: "account",
    },
    {
      description: "View, modify, or cancel your subscription.",
      component: SubscriptionTab,
      title: "Subscription",
      value: "subscription",
    },
    {
      description:
        "Adjust how you would like to receive communication from Secretary.",
      component: NotificationsTab,

      title: "Notifications",
      value: "notifications",
    },
    {
      description:
        "Adjust your privacy settings here. Click save when you're done.",
      component: PrivacyTab,
      title: "Privacy",
      value: "privacy",
    },
  ];

  return (
    <Tabs defaultValue="account" className="w-[75vw] p-6 mx-auto">
      <TabsList className="grid w-full grid-cols-4">
        {items.map((item) => (
          <TabsTrigger key={item.value} value={item.value}>
            {item.title}
          </TabsTrigger>
        ))}
      </TabsList>
      {items.map((item) => {
        return (
          <SettingsTabContent
            title={item.title}
            value={item.value}
            description={item.description}
          >
            <Separator />
            <item.component />
          </SettingsTabContent>
        );
      })}
    </Tabs>
  );
}
