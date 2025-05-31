import { useState, useEffect } from "react";
import { Switch } from "~/components/ui/switch";
import {
  getPersistentValue,
  setPersistentValue,
  SettingsKeys,
} from "~/lib/tauri/persistent-storage";
import { toast } from "sonner";

export default function PrivacyTab() {
  const [wantsUsageData, setWantsUsageData] = useState(false);
  const [wantsMeetingRecording, setWantsMeetingRecording] = useState(true); // Default to true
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
        const usageData = await getPersistentValue(
          SettingsKeys.CollectUsageData
        );
        const meetingRecording = await getPersistentValue(
          SettingsKeys.AutomaticMeetingRecording
        );

        if (usageData !== undefined) setWantsUsageData(usageData);
        if (meetingRecording !== undefined)
          setWantsMeetingRecording(meetingRecording);
      } catch (error) {
        console.error("Error loading privacy settings:", error);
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
          <h3 className="font-medium">Collect Usage Data</h3>
          <p className="text-sm text-gray-500">
            Allow Secretary to collect your usage data to improve the app.
          </p>
        </div>
        <Switch
          checked={wantsUsageData}
          onCheckedChange={(checked: boolean) => {
            setWantsUsageData(checked);
            saveSetting(SettingsKeys.CollectUsageData, checked);
          }}
          disabled={isLoading}
        />
      </div>
      <div className="flex items-center justify-between py-2">
        <div>
          <h3 className="font-medium">Automatic Meeting Recording</h3>
          <p className="text-sm text-gray-500">
            Allow Secretary to automatically record your meetings.
          </p>
        </div>
        <Switch
          checked={wantsMeetingRecording}
          onCheckedChange={(checked: boolean) => {
            setWantsMeetingRecording(checked);
            saveSetting(SettingsKeys.AutomaticMeetingRecording, checked);
          }}
          disabled={isLoading}
        />
      </div>
      {/* Settings are saved individually when toggled */}
    </div>
  );
}
