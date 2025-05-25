import { useState } from "react";
import { Switch } from "~/components/ui/switch";
import SaveButton from "../save-button";

export default function NotificationsTab() {
  const [wantsSystemNotifications, setWantsSystemNotifications] =
    useState(false);
  const [wantsEmailNotifications, setWantsEmailNotifications] = useState(false);
  const [wantsPushNotifications, setWantsPushNotifications] = useState(false);
  const [wantsProductUpdates, setWantsProductUpdates] = useState(false);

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
          onCheckedChange={(checked: boolean) =>
            setWantsSystemNotifications(checked)
          }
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
          disabled
          checked={wantsEmailNotifications}
          onCheckedChange={(checked: boolean) =>
            setWantsEmailNotifications(checked)
          }
        />
      </div>
      <div className="flex items-center justify-between py-2">
        <div>
          <h3 className="font-medium">System Notifications</h3>
          <p className="text-sm text-gray-500">
            Receive push notifications in your browser
          </p>
        </div>
        <Switch
          checked={wantsPushNotifications}
          onCheckedChange={(checked: boolean) =>
            setWantsPushNotifications(checked)
          }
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
          onCheckedChange={(checked: boolean) =>
            setWantsProductUpdates(checked)
          }
        />
      </div>
      <div className="flex justify-end mt-4">
        <SaveButton saveMethod={() => {}} />
      </div>
    </div>
  );
}
