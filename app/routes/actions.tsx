import { getAuth } from "@clerk/remix/ssr.server";
import { LoaderFunction } from "@remix-run/node";
import { redirect, useLoaderData } from "@remix-run/react";
import { useEffect } from "react";
import { z } from "zod";
import ActionItemsTable from "~/components/features/actions/action-items-table";
import { AppHeader } from "~/components/features/app/app-header";
import { getBackendURL } from "~/lib/dev";
import useActionItemsStore from "~/stores/use-action-items-store";
import { ActionItem } from "~/types/action-item-types";

export const loader: LoaderFunction = async (args) => {
  const { userId, getToken } = await getAuth(args);
  if (!userId) {
    return redirect("/sign-in");
  }
  const token = getToken();
  const response = await fetch(
    `${getBackendURL()}/action_item/user/${userId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
  if (!response.ok) {
    throw new Error(`Failed to fetch action items: ${response.statusText}`);
  }
  const data = await response.json();
  if (data.success === true) {
    const items = data.items;
    return items;
  } else {
    throw new Error("Failed to fetch action items: success flag is false");
  }
};

export default function ActionsPage() {
  const { actionItems, setActionItems } = useActionItemsStore();
  const rawActionItems = useLoaderData<z.infer<typeof ActionItem>[]>();

  useEffect(() => {
    setActionItems([...rawActionItems]);
  }, [rawActionItems, setActionItems]);

  return (
    <div>
      <AppHeader>Action Items</AppHeader>
      <ActionItemsTable items={actionItems} />
    </div>
  );
}
