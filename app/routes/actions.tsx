import ActionItemsTable from "~/components/features/actions/action-items-table";
import { AppHeader } from "~/components/features/app/app-header";

export default function ActionsPage() {
  return (
    <div>
      <AppHeader>Action Items</AppHeader>
      <ActionItemsTable setRowContent={() => {}} />
    </div>
  );
}
