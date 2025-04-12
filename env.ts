import { z } from "zod";

// Function to get environment variables from client-side environment
const getEnvVar = (key: string, defaultValue: string) => {
  return import.meta.env[key] || defaultValue;
};

const schema = z.object({
  // Build Environment
  VITE_BUILD_ENV: z.string().default(getEnvVar("VITE_BUILD_ENV", "local")),

  // Clerk Keys
  VITE_CLERK_PUBLISHABLE_KEY: z
    .string()
    .default(getEnvVar("VITE_CLERK_PUBLISHABLE_KEY", "")),
  CLERK_SECRET_KEY: z.string().default(getEnvVar("CLERK_SECRET_KEY", "")),
  CLERK_SIGN_IN_URL: z
    .string()
    .default(getEnvVar("CLERK_SIGN_IN_URL", "/sign-in")),
  CLERK_SIGN_UP_URL: z
    .string()
    .default(getEnvVar("CLERK_SIGN_UP_URL", "/sign-up")),
  CLERK_SIGN_IN_FALLBACK_URL: z
    .string()
    .default(getEnvVar("CLERK_SIGN_IN_FALLBACK_URL", "/")),
  CLERK_SIGN_UP_FALLBACK_URL: z
    .string()
    .default(getEnvVar("CLERK_SIGN_UP_FALLBACK_URL", "/")),

  // Google Cloud
  PROJECT_ID: z.string().default(getEnvVar("PROJECT_ID", "")),
  CLIENT_EMAIL: z.string().default(getEnvVar("CLIENT_EMAIL", "")),
  PRIVATE_KEY: z.string().default(getEnvVar("PRIVATE_KEY", "")),

  // Sentry
  SENTRY_PROJECT: z.string().default(getEnvVar("SENTRY_PROJECT", "")),
  NEXT_PUBLIC_SENTRY_DSN: z
    .string()
    .default(getEnvVar("NEXT_PUBLIC_SENTRY_DSN", "")),
  SENTRY_AUTH_TOKEN: z.string().default(getEnvVar("SENTRY_AUTH_TOKEN", "")),
  SENTRY_ORG: z.string().default(getEnvVar("SENTRY_ORG", "")),

  // (public) Backend URLs
  VITE_STAGING_API_URL: z
    .string()
    .default(getEnvVar("VITE_STAGING_API_URL", "")),
  VITE_PROD_API_URL: z.string().default(getEnvVar("VITE_PROD_API_URL", "")),
  VITE_LOCAL_API_URL: z.string().default(getEnvVar("VITE_LOCAL_API_URL", "")),

  // Supabase
  VITE_SUPABASE_ANON_KEY: z
    .string()
    .default(getEnvVar("VITE_SUPABASE_ANON_KEY", "")),
  VITE_SUPABASE_URL: z.string().default(getEnvVar("VITE_SUPABASE_URL", "")),
});

export default schema.parse(import.meta.env);
