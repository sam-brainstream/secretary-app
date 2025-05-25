import { useState } from "react";
import { Switch } from "~/components/ui/switch";
import SaveButton from "../save-button";

export default function PrivacyTab() {
  const [wantsUsageData, setWantsUsageData] = useState(false);
  const [wantsMeetingRecording, setWantsMeetingRecording] = useState(false);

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
          onCheckedChange={(checked: boolean) => setWantsUsageData(checked)}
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
          onCheckedChange={(checked: boolean) =>
            setWantsMeetingRecording(checked)
          }
        />
      </div>
      <div className="flex justify-end mt-4">
        <SaveButton saveMethod={() => {}} />
      </div>
    </div>
  );
}
