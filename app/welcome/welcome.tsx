import { useQueryClient } from "@tanstack/react-query";
import { Command } from "@tauri-apps/plugin-shell";
import {
  Calendar,
  Check,
  Download,
  Loader2,
  RefreshCw,
  User2,
} from "lucide-react";
import logo from "public/logo.webp";
import { useEffect, useState } from "react";
import { useRef } from "react";
import { useNavigate } from "react-router";
import DashboardStatistics from "~/components/features/dashboard/dashboard-statistics";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Progress } from "~/components/ui/progress";
import { getEnvironment } from "~/lib/dev";
import {
  getPersistentValue,
  PersistentKeys,
  setPersistentValue,
} from "~/lib/persistent-storage";

import { getUserActionItems } from "~/services/backend/action-item-service";
import { getAllSmartActions } from "~/services/backend/smart-action-service";
import {
  getAllUserNotes,
  getUserPromptIds,
  getUserSubscriptionPlan,
  getUserUsage,
} from "~/services/backend/user-service";
import { useAuth } from "~/stores/use-auth";
import { check } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";
import env from "env";

export function Welcome() {
  // unTapAll(); // 🧹 clean-up to make sure no lingering processes are left over on startup
  // TODOD: unTapAll clean up needs to be safely executed
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { isSignedIn, user, userId, accessToken } = useAuth();
  const [loading, setLoading] = useState(false);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [updateProgress, setUpdateProgress] = useState(0);
  const [updateDialogOpen, setUpdateDialogOpen] = useState(false);
  const [updateStatus, setUpdateStatus] = useState<
    "downloading" | "installing" | "restarting" | null
  >(null);

  const cardItems = [
    {
      title: "12",
      description: "items due this week",
      icon: <Calendar />,
    },
    {
      title: "5",
      description: "items due today",
      icon: <Check />,
    },
    {
      title: "10",
      description: "meetings today",
      icon: <User2 />,
    },
  ];

  const binaries = ["ffmpeg", "ffprobe", "wiretap"];

  const checkForUpdates = async () => {
    const update = await check();
    // if there's an update and we aren't in local development
    if (update && env.VITE_BUILD_ENV !== "local") {
      console.log(
        `found update ${update.version} from ${update.date} with notes ${update.body}`
      );
      setUpdateAvailable(true);
      setUpdateDialogOpen(true);
      setUpdateStatus("downloading");

      let downloaded = 0;
      let contentLength = 0;

      // Start the update process
      try {
        // alternatively we could also call update.download() and update.install() separately
        await update.downloadAndInstall((event) => {
          switch (event.event) {
            case "Started":
              contentLength = event.data.contentLength || 0;
              console.log(
                `started downloading ${event.data.contentLength} bytes`
              );
              break;
            case "Progress":
              downloaded += event.data.chunkLength;
              const progressPercentage =
                contentLength > 0 ? (downloaded / contentLength) * 100 : 0;
              setUpdateProgress(progressPercentage);
              console.log(`downloaded ${downloaded} from ${contentLength}`);
              break;
            case "Finished":
              setUpdateProgress(100);
              setUpdateStatus("installing");
              console.log("download finished");
              break;
          }
        });

        console.log("update installed");
        setUpdateStatus("restarting");
        // Brief delay to show the 'restarting' message before actual relaunch
        await new Promise((resolve) => setTimeout(resolve, 1000));
        await relaunch();
      } catch (error) {
        console.error("Update failed:", error);
        // Even if there's an error, we keep the dialog open since it's non-cancellable
        // Just update the status to show there was an issue
        setUpdateStatus(null);
        setUpdateProgress(0);
      }
    }
  };

  const preloadData = async () => {
    setLoading(true);
    const prefetchNotes = async () => {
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
    const prefetchUserPromptIds = async () => {
      await queryClient.prefetchQuery({
        queryKey: ["userPromptIds", userId, accessToken],
        queryFn: () => getUserPromptIds(userId, accessToken),
      });
    };

    const prefetchAllSmartActions = async () => {
      await queryClient.prefetchQuery({
        queryKey: ["allSmartActions", userId, accessToken],
        queryFn: () => getAllSmartActions(accessToken),
        staleTime: Infinity,
      });
    };

    const prefetchActionItems = async () => {
      await queryClient.prefetchQuery({
        queryKey: ["actionItems", userId, accessToken],
        queryFn: () => getUserActionItems(userId || "", accessToken),
        staleTime: 1000 * 60 * 5,
      });
    };

    const prefetchUserUsage = async () => {
      await queryClient.prefetchQuery({
        queryKey: ["userUsage", userId, accessToken],
        queryFn: () => getUserUsage(userId || "", accessToken || ""),
      });
    };

    const prefetchUserSubscription = async () => {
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

    await prefetchActionItems();
    await prefetchUserPromptIds();
    await prefetchAllSmartActions();
    await prefetchNotes();
    await prefetchUserUsage();
    await prefetchUserSubscription();

    setLoading(false);
  };

  function spawnSidecar(binaryName: string) {
    Command.sidecar(`bin/${binaryName}`)
      .spawn()
      .then(() => {
        console.log(`${binaryName} spawned.`);
      })
      .catch((error) => {
        console.error(`Failed to start ${binaryName}:`, error);
      });
  }

  useEffect(() => {
    if (isSignedIn) {
      preloadData();
    }
    checkForUpdates();
  }, []);

  // Use a static variable to track if sidecars have been spawned in this app session
  const sidecarsSpawnedRef = useRef(false);

  useEffect(() => {
    if (getEnvironment() === "prod" && !sidecarsSpawnedRef.current) {
      console.log("Spawning sidecars for this app session...");
      for (const binary of binaries) {
        spawnSidecar(binary);
      }
      // Mark sidecars as spawned for this session only
      sidecarsSpawnedRef.current = true;
    }
  }, []);

  if (loading) {
    return (
      <main className="flex flex-col items-center justify-center h-screen">
        <Loader2 className="animate-spin size-14" />
      </main>
    );
  }

  return (
    <main className="flex items-center justify-center pt-8 pb-4">
      <Dialog open={updateDialogOpen} onOpenChange={() => {}} modal={true}>
        <DialogContent className="sm:max-w-md update-dialog">
          {/* Custom CSS class to style the non-cancellable dialog */}
          <style
            dangerouslySetInnerHTML={{
              __html: `
            .update-dialog [data-radix-collection-item] {
              display: none !important;
            }
          `,
            }}
          />
          <DialogHeader>
            <DialogTitle>Updating Secretary</DialogTitle>
            <DialogDescription>
              {updateStatus === "downloading" &&
                "Downloading update... Please wait."}
              {updateStatus === "installing" &&
                "Installing update... Almost done."}
              {updateStatus === "restarting" && "Restarting application..."}
              {updateStatus === null &&
                "Update process interrupted. The app will try again later."}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center py-4 space-y-4">
            {updateStatus === "downloading" && (
              <>
                <Download className="h-10 w-10 text-primary animate-pulse" />
                <Progress value={updateProgress} className="w-full" />
                <p className="text-sm text-muted-foreground">
                  {Math.round(updateProgress)}% complete
                </p>
              </>
            )}
            {updateStatus === "installing" && (
              <RefreshCw className="h-10 w-10 text-primary animate-spin" />
            )}
            {updateStatus === "restarting" && (
              <Loader2 className="h-10 w-10 text-primary animate-spin" />
            )}
          </div>
        </DialogContent>
      </Dialog>

      <div className="flex-1 flex flex-col items-center min-h-0">
        <header className="flex flex-col items-center gap-9">
          <div className="w-[200px] max-w-[100vw] p-4">
            <div className="w-full flex flex-row items-center justify-center">
              <img
                src={logo}
                alt="React Router"
                className="block w-24 mr-2 select-none pointer-events-none"
              />
              <span className="flex text-6xl font-bold items-center select-none">
                Secretary
              </span>
            </div>
            <div className="w-full text-center text-sm text-gray-300 select-none">
              latest updated version
            </div>
          </div>
        </header>
        <div>
          {!isSignedIn && (
            <div className="flex justify-center items-center align-center content-center">
              <Button
                size={"lg"}
                className=""
                onClick={() => navigate("/sign-in")}
              >
                Login
              </Button>
            </div>
          )}
        </div>
        <DashboardStatistics />
        {env.VITE_BUILD_ENV === "local" && (
          <Button size={"lg"} className="" onClick={() => checkForUpdates()}>
            Update
          </Button>
        )}
      </div>
    </main>
  );
}
