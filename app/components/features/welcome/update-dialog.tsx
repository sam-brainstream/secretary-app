import { Download, Loader2, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Progress } from "~/components/ui/progress";
import { relaunch } from "@tauri-apps/plugin-process";
import { check } from "@tauri-apps/plugin-updater";

interface Props {
  updateAvailable: boolean;
}

export default function UpdateDialog({ updateAvailable }: Props) {
  const [updateProgress, setUpdateProgress] = useState(0);
  const [updateDialogOpen, setUpdateDialogOpen] = useState(updateAvailable);
  const [updateStatus, setUpdateStatus] = useState<
    "downloading" | "installing" | "restarting" | null
  >(null);

  useEffect(() => {
    if (!updateAvailable) return;

    const runUpdate = async () => {
      setUpdateDialogOpen(true);
      setUpdateStatus("downloading");
      let downloaded = 0;
      let contentLength = 0;
      const update = await check();

      try {
        await update?.downloadAndInstall((event: any) => {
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
        await new Promise((resolve) => setTimeout(resolve, 1000));
        await relaunch();
      } catch (error) {
        console.error("Update failed:", error);
        setUpdateStatus(null);
        setUpdateProgress(0);
      }
    };

    runUpdate();
  }, [updateAvailable]);

  return (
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
  );
}
