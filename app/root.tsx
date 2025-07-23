import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";

// import * as Sentry from "@sentry/browser";

import { useEffect } from "react";
import type { Route } from "./+types/root";
import "./app.css";
import { AppSidebar } from "./components/features/app/app-sidebar";
import Providers from "./components/features/providers";
import { Toaster } from "./components/ui/sonner";
import { supabase } from "./lib/auth/supabaseClient";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import type z from "zod";
import type { LiveTranscriptionResult } from "./types/transcription-types";
import useTranscriptStore from "./stores/use-transcript-store";
// import { defaultOptions } from "tauri-plugin-sentry-api";

// Sentry.init({
//   ...defaultOptions,
//   // Add your own config overrides if needed
//   tracesSampleRate: 1.0, // or 0.1 for production
//   beforeSend(event) {
//     // Optional: filter or modify events before sending
//     return event;
//   },
// });

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script src="https://app.lemonsqueezy.com/js/lemon.js" defer></script>
        <script src="https://assets.lemonsqueezy.com/lemon.js" defer></script>
        <Meta />
        <Links />
      </head>
      <body>
        <Providers>
          {children}
          <ScrollRestoration />
          <Scripts />
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}

export default function App({}: Route.ComponentProps) {
  const { transcripts, addTranscript } = useTranscriptStore();

  useEffect(() => {
    const intervalId = setInterval(() => {
      supabase.auth.refreshSession();
    }, 10 * 60 * 500);

    return () => clearInterval(intervalId);
  });

  const appWebView = getCurrentWebview();

  useEffect(() => {
    if (appWebView) {
      const unlisten = appWebView.listen<string>(
        "transcript-received",
        (event) => {
          const rawData = event.payload;
          try {
            const transcriptionData = JSON.parse(rawData);
            const ltResult: z.infer<typeof LiveTranscriptionResult> = {
              text: transcriptionData.text,
              channel: transcriptionData.channel,
              final: transcriptionData.final,
            };
            addTranscript(ltResult);
            console.log("All transcript results:", transcripts);
          } catch (error) {
            console.error("Error parsing transcription data:", error);
          }
        }
      );

      return () => {
        unlisten.then((unlistenFn) => unlistenFn());
      };
    }
  }, [appWebView]);

  return (
    <div className="flex w-screen overflow-y-hidden">
      <AppSidebar />
      <div className="flex-grow">
        <Outlet />
      </div>
    </div>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "Oops!";
  let details = "An unexpected error occurred.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "Error";
    details =
      error.status === 404
        ? "The requested page could not be found."
        : error.statusText || details;
  } else if (import.meta.env.DEV && error && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="pt-16 p-4 container mx-auto">
      <h1>{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full p-4 overflow-x-auto">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
