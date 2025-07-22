import { z } from "zod";

// Function to get environment variables from client-side environment
const getEnvVar = (key: string, defaultValue: string) => {
  return import.meta.env[key] || defaultValue;
};

const schema = z.object({
  // Build Environment
  VITE_BUILD_ENV: z.string().default(getEnvVar("VITE_BUILD_ENV", "local")),

  // Google Cloud
  PROJECT_ID: z.string().default(getEnvVar("PROJECT_ID", "")),

  // Sentry
  SENTRY_PROJECT: z.string().default(getEnvVar("SENTRY_PROJECT", "")),
  NEXT_PUBLIC_SENTRY_DSN: z
    .string()
    .default(getEnvVar("NEXT_PUBLIC_SENTRY_DSN", "")),
  SENTRY_ORG: z.string().default(getEnvVar("SENTRY_ORG", "")),

  // (public) Backend URLs
  VITE_API_URL: z
    .string()
    .default(getEnvVar("VITE_API_URL", "http://localhost:8000")),
  
  VITE_WEBSOCKET_URL: z
    .string()
    .default(getEnvVar("VITE_WEBSOCKET_URL", "ws://localhost:8000/audio/stream")),

  // Supabase
  VITE_SUPABASE_ANON_KEY: z
    .string()
    .default(getEnvVar("VITE_SUPABASE_ANON_KEY", "")),
  VITE_SUPABASE_URL: z.string().default(getEnvVar("VITE_SUPABASE_URL", "")),
});

export default schema.parse(import.meta.env);
