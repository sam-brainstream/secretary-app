import { getUserActionItems } from "~/services/backend/action-item-service";
import {
  getPersistentValue,
  PersistentKeys,
  setPersistentValue,
} from "./tauri/persistent-storage";
import { queryClient } from "./query-client";
import {
  getAllUserNotes,
  getUserPromptIds,
  getUserUsage,
  getUserSubscriptionPlan,
} from "~/services/backend/user-service";
import { getAllSmartActions } from "~/services/backend/smart-action-service";
import { Command } from "@tauri-apps/plugin-shell";

const binaries = ["ffmpeg", "ffprobe", "wiretap"];

export const spawnSidecar = (binaryName: string) => {
  Command.sidecar(`bin/${binaryName}`)
    .spawn()
    .then(() => {
      console.log(`${binaryName} spawned.`);
    })
    .catch((error) => {
      console.error(`Failed to start ${binaryName}:`, error);
    });
};

export const spawnAllSidecars = () => {
  binaries.forEach((binary) => {
    spawnSidecar(binary);
  });
};

export const prefetchNotes = async (userId: string, accessToken: string) => {
  const data = await queryClient.prefetchInfiniteQuery({
    queryKey: ["notes", userId, accessToken],
    queryFn: ({ pageParam }: { pageParam: string | undefined }) => {
      return getAllUserNotes(userId, accessToken, pageParam);
    },
    getNextPageParam: (lastPage: any) => {
      const lastNote = lastPage.notes[lastPage.notes.length - 1];
      return lastNote ? lastNote.created_at : undefined;
    },
    initialPageParam: undefined,
    staleTime: 1000 * 60 * 5,
  });
};

export const prefetchUserPromptIds = async (
  userId: string,
  accessToken: string
) => {
  await queryClient.prefetchQuery({
    queryKey: ["userPromptIds", userId, accessToken],
    queryFn: () => getUserPromptIds(userId, accessToken),
  });
};

export const prefetchAllSmartActions = async (
  userId: string,
  accessToken: string
) => {
  await queryClient.prefetchQuery({
    queryKey: ["allSmartActions", userId, accessToken],
    queryFn: () => getAllSmartActions(accessToken),
    staleTime: Infinity,
  });
};

export const prefetchActionItems = async (
  userId: string,
  accessToken: string
) => {
  await queryClient.prefetchQuery({
    queryKey: ["actionItems", userId, accessToken],
    queryFn: () => getUserActionItems(userId || "", accessToken),
    staleTime: 1000 * 60 * 5,
  });
};

export const prefetchUserUsage = async (
  userId: string,
  accessToken: string
) => {
  await queryClient.prefetchQuery({
    queryKey: ["userUsage", userId, accessToken],
    queryFn: () => getUserUsage(userId || "", accessToken || ""),
  });
};

export const prefetchUserSubscription = async (
  userId: string,
  accessToken: string
) => {
  await queryClient.prefetchQuery({
    queryKey: ["userSubscription", userId, accessToken],
    queryFn: () => getUserSubscriptionPlan(accessToken || ""),
  });
  const subscriptionPlan = await getUserSubscriptionPlan(accessToken || "");
  const curPlan = await getPersistentValue(PersistentKeys.SubscriptionPlan);
  if (curPlan !== subscriptionPlan) {
    console.log("Subscription plan has changed, updating...");
  }
  setPersistentValue(PersistentKeys.SubscriptionPlan, subscriptionPlan);
};

export const preloadAllData = async (
  userId: string | undefined,
  accessToken: string | undefined
) => {
  if (!userId || !accessToken) {
    throw new Error("User ID and access token not found on pre-load.");
  }
  await prefetchNotes(userId, accessToken);
  await prefetchUserPromptIds(userId, accessToken);
  await prefetchAllSmartActions(userId, accessToken);
  await prefetchActionItems(userId, accessToken);
  await prefetchUserUsage(userId, accessToken);
  await prefetchUserSubscription(userId, accessToken);
};
