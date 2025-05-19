import { useQueryClient } from "@tanstack/react-query";
import { Command } from "@tauri-apps/plugin-shell";
import { Loader2 } from "lucide-react";
import logo from "public/logo.webp";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Button } from "~/components/ui/button";
import { getEnvironment } from "~/lib/dev";

import { getUserActionItems } from "~/services/backend/action-item-service";
import { getAllSmartActions } from "~/services/backend/smart-action-service";
import {
  getAllUserNotes,
  getUserPromptIds,
} from "~/services/backend/user-service";
import { useAuth } from "~/stores/use-auth";

export function Welcome() {
  // unTapAll(); // 🧹 clean-up to make sure no lingering processes are left over on startup
  // TODOD: unTapAll clean up needs to be safely executed
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { isSignedIn, user, userId, accessToken } = useAuth();
  const [loading, setLoading] = useState(false);

  const binaries = ["ffmpeg", "ffprobe", "wiretap"];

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

    await prefetchActionItems();
    await prefetchUserPromptIds();
    await prefetchAllSmartActions();
    await prefetchNotes();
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
  }, []);

  useEffect(() => {
    if (getEnvironment() === "prod") {
      for (const binary of binaries) {
        spawnSidecar(binary);
      }
    }
  }, []);
  // Call runAudioTapManagerOnce instead of runAudioTapManager

  if (loading) {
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
              alpha v0.1.3
            </div>
          </div>
        </header>
        <div className="max-w-[300px] w-full space-y-6 px-4">
          <nav className="space-y-4">
            <p className="leading-6 text-gray-700 dark:text-gray-200 text-center">
              {user?.email && `What's up, ${user?.email}?`}
            </p>
            <ul>
              <li>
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
              </li>
            </ul>
          </nav>
        </div>
        {/* <div className="flex flex-row gap-4">
          <Button
            onClick={async () => {
              let output = await resampleAudioFile(
                "/Users/sam.kirby/Downloads/sped_up.caf",
                "/Users/sam.kirby/Downloads/sped_up_output.wav",
                16000
              );
              console.log(output);
            }}
          >
            🏎️ Resample Audio
          </Button>
          <Button
            onClick={async () => {
              let output = await getSampleRate(
                "/Users/sam.kirby/Documents/audio_1.caf"
              );
              console.log(output);
            }}
          >
            📈 Get Sample Rate
          </Button>
          <Button
            onClick={async () => {
              let output = await convertCafToOgg(
                "/Users/sam.kirby/Documents/audio_1.caf",
                "/Users/sam.kirby/Documents/audio_1.ogg"
              );
              console.log(output.stderr);
            }}
          >
            🔄 Convert to .ogg
          </Button>
          <Button
            onClick={async () => {
              let output = await getRecordingUrls();
              let something = await processRecordingUrls(output);
              console.log(something);
            }}
          >
            ✅ Process
          </Button>
          <Button
            onClick={async () =>
              await mkdir("com.secretary.dev", {
                baseDir: BaseDirectory.Temp,
              })
            }
          >
            🗂️ Make Dir
          </Button>
        </div> */}
      </div>
    </main>
  );
}
