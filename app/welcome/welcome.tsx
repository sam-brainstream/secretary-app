import { getVersion } from "@tauri-apps/api/app";
import { invoke } from "@tauri-apps/api/core";
import { getCurrentWebviewWindow } from "@tauri-apps/api/webviewWindow";
import { check } from "@tauri-apps/plugin-updater";
import { Loader2 } from "lucide-react";
import logo from "public/logo.webp";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import DashboardStatistics from "~/components/features/dashboard/dashboard-statistics";
import UpdateDialog from "~/components/features/welcome/update-dialog";
import { Button } from "~/components/ui/button";
import { supabase } from "~/lib/auth/supabaseClient";
import { preloadAllData } from "~/lib/boot";
import { getEnvironment, getWebsocketURL } from "~/lib/dev";
import { unmute } from "~/lib/ipc";
import { useAuth } from "~/stores/use-auth";


export function Welcome() {
  const navigate = useNavigate();

  const { isSignedIn, userId, accessToken } = useAuth();
  const [loading, setLoading] = useState(false);
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [version, setVersion] = useState("");

  const appWebview = getCurrentWebviewWindow();

  appWebview.listen<string>('transcript-received', (event) => {
    console.log("Received live transcription:", event.payload);
  });

  const setCurrentVersion = async () => {
    const version = await getVersion();
    setVersion(version);
  };

  const checkForUpdates = async () => {
    console.log("Checking for updates...");
    const update = await check();
    // if there's an update and we aren't in local development
    if (update) {
      console.log(
        `Found update ${update.version} from ${update.date} with notes ${update.body}`
      );
      setUpdateAvailable(true);
    }
  };

  useEffect(() => {
    console.log("Loading...");

    const init = async () => {
      if (isSignedIn) {
        setLoading(true);
        await supabase.auth.refreshSession();
        try {
          await preloadAllData(userId, accessToken);
        } catch (error) {
          console.error(error);
        } finally {
          setLoading(false);
        }
      } else {
        navigate("/sign-in");
      }

      if (getEnvironment() === "prod") {
        // spawnAllSidecars();
      }

      checkForUpdates();
      setCurrentVersion();
      unmute();
      localStorage.setItem("finishedLoading", "true");
    };

    init();
  }, []);

  if (loading) {
    return (
      <main className="flex flex-col items-center justify-center h-screen">
        <Loader2 className="animate-spin size-14" />
      </main>
    );
  }

  const transcriptionUrl = `${getWebsocketURL()}/audio/stream`;
  console.log("🤖 Transcription URL:", transcriptionUrl);

  return (
    <main className="flex items-center justify-center pt-8 pb-4">
      <UpdateDialog updateAvailable={updateAvailable} />
      <div className="flex-1 flex flex-col items-center min-h-0">
        <header className="flex flex-col items-center gap-9">
          <div className="w-[200px] max-w-[100vw] p-4">
            <div className="w-full flex flex-row items-center justify-center">
              {/* <Button onClick={async () => invoke("start_transcription_stream", {url: transcriptionUrl, accessToken})} variant="default">
                <span className="text-sm">Start Server</span>
              </Button> */}
              <img
                src={logo}
                alt="Secretary"
                className="block w-24 mr-2 select-none pointer-events-none"
              />
              <span className="flex text-6xl font-bold items-center select-none">
                Secretary
              </span>
            </div>
            <div className="w-full text-center text-sm text-gray-300 select-none">
              {version}
            </div>
          </div>
        </header>
        <div>
          {!isSignedIn && (
            <div className="flex justify-center items-center align-center content-center translate-y-[10rem]">
              <Button
                size={"lg"}
                className="px-16 py-8 text-md"
                onClick={() => navigate("/sign-in")}
              >
                Login
              </Button>
            </div>
          )}
        </div>
        {isSignedIn && <DashboardStatistics />}
      </div>
    </main>
  );
}
