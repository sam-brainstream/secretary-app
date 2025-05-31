import { useState, useEffect } from "react";
import { Switch } from "~/components/ui/switch";
import {
  getPersistentValue,
  setPersistentValue,
  SettingsKeys,
} from "~/lib/tauri/persistent-storage";
import { toast } from "sonner";

export default function NotificationsTab() {
  const [wantsSystemNotifications, setWantsSystemNotifications] =
    useState(false);
  const [wantsEmailNotifications, setWantsEmailNotifications] = useState(true); // Default to true
  const [wantsProductUpdates, setWantsProductUpdates] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Save setting when changed
  const saveSetting = async (key: SettingsKeys, value: boolean) => {
    try {
      await setPersistentValue(key, value);
    } catch (error) {
      console.error(`Error saving ${key}:`, error);
      toast.error("Error saving setting. Please try again.");
    }
  };

  // Load saved settings from persistent storage
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const systemNotifications = await getPersistentValue(
          SettingsKeys.SystemNotifications
        );
        const productUpdates = await getPersistentValue(
          SettingsKeys.ProductUpdates
        );

        if (systemNotifications !== undefined)
          setWantsSystemNotifications(systemNotifications);
        if (productUpdates !== undefined)
          setWantsProductUpdates(productUpdates);

        // Email notifications are loaded from persistent storage
        const emailNotifications = await getPersistentValue(
          SettingsKeys.EmailNotifications
        );
        if (emailNotifications !== undefined)
          setWantsEmailNotifications(emailNotifications);
      } catch (error) {
        console.error("Error loading notification settings:", error);
      } finally {
        setIsLoading(false);
      }
    };

    loadSettings();
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between py-2">
        <div>
          <h3 className="font-medium">System Notifications</h3>
          <p className="text-sm text-gray-500">
            Receive system pop-ups and alerts, including when notes are ready to
            view.
          </p>
        </div>
        <Switch
          checked={wantsSystemNotifications}
          onCheckedChange={(checked: boolean) => {
            setWantsSystemNotifications(checked);
            saveSetting(SettingsKeys.SystemNotifications, checked);
          }}
          disabled={isLoading}
        />
      </div>
      <div className="flex items-center justify-between py-2">
        <div>
          <h3 className="font-medium">Email Notifications</h3>
          <p className="text-sm text-gray-500">
            Receive email updates about your account.
          </p>
        </div>
        <Switch
          checked={wantsEmailNotifications}
          onCheckedChange={(checked: boolean) => {
            setWantsEmailNotifications(checked);
            saveSetting(SettingsKeys.EmailNotifications, checked);
          }}
          disabled={isLoading}
        />
      </div>

      <div className="flex items-center justify-between py-2">
        <div>
          <h3 className="font-medium">Product Updates</h3>
          <p className="text-sm text-gray-500">
            Receive detailed changelog updates when new releases are available.
          </p>
        </div>
        <Switch
          checked={wantsProductUpdates}
          onCheckedChange={(checked: boolean) => {
            setWantsProductUpdates(checked);
            saveSetting(SettingsKeys.ProductUpdates, checked);
          }}
          disabled={isLoading}
        />
      </div>
      {/* Email notifications are always saved as true in the useEffect */}
    </div>
  );
}
