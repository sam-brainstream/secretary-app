import { useAuth } from "~/stores/use-auth";
import logoDark from "./logo-dark.svg";
import logoLight from "./logo-light.svg";
import { useNavigate } from "react-router";
import logo from "public/logo.webp";
import { getBackendURL, getEnvironment } from "~/lib/dev";
import { Button } from "~/components/ui/button";
import { Command } from "@tauri-apps/plugin-shell";
import { useEffect } from "react";
import { checkUserExists, createUser } from "~/services/backend/user-service";
import { Loader, Loader2 } from "lucide-react";

export function Welcome() {
  const navigate = useNavigate();

  const { isSignedIn, user, accessToken } = useAuth();

  function runAudioTapManager() {
    Command.sidecar("bin/audiotapmanager")
      .spawn()
      .then(() => {
        // Code to execute after the process starts
      })
      .catch((error) => {
        console.error("Failed to start audiotapmanager:", error);
      });
  }

  useEffect(() => {
    if (getEnvironment() === "prod") {
      runAudioTapManager();
    }
  }, []);
  // Call runAudioTapManagerOnce instead of runAudioTapManager

  if (!isSignedIn) {
    return (
      <main className="flex flex-col items-center justify-center h-screen">
        <Loader2 className="animate-spin size-16" />
      </main>
    );
  }

  return (
    <main className="flex items-center justify-center pt-16 pb-4">
      <div className="flex-1 flex flex-col items-center gap-16 min-h-0">
        <header className="flex flex-col items-center gap-9">
          <div className="w-[500px] max-w-[100vw] p-4">
            <div className="w-full flex flex-row items-center justify-center">
              <img src={logo} alt="React Router" className="block w-36 mr-2" />
              <span className="flex text-6xl font-bold items-center">
                Secretary
              </span>
            </div>
            <div className="w-full text-center text-sm text-gray-300">
              pre-release 1.0.0
            </div>
          </div>
        </header>
        <div className="max-w-[300px] w-full space-y-6 px-4">
          <nav className="rounded-3xl border border-gray-200 p-6 dark:border-gray-700 space-y-4">
            <p className="leading-6 text-gray-700 dark:text-gray-200 text-center">
              What&apos;s up, {user?.email}?
            </p>
            <ul>
              <li>
                {!isSignedIn && (
                  <div
                    onClick={() => navigate("/sign-in")}
                    className="group flex items-center gap-3 self-stretch p-3 leading-normal text-blue-700 hover:underline dark:text-blue-500"
                  >
                    Login
                  </div>
                )}
              </li>
            </ul>
          </nav>
        </div>
        <Button
          onClick={async () => {
            const exists = await checkUserExists(accessToken || "");
            console.log("User exists:", exists);
          }}
        >
          Check Exists
        </Button>
      </div>
    </main>
  );
}
