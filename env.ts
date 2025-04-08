import { z } from "zod";

// Helper function to determine if running in a Node.js environment
const isNode =
  typeof process !== "undefined" &&
  process.versions != null &&
  process.versions.node != null;

// Function to get environment variables based on the environment
const getEnvVar = (key: string, defaultValue: string) => {
  if (isNode) {
    return process.env[key] || defaultValue;
  } else {
    return import.meta.env[key] || defaultValue;
  }
};

const schema = z.object({
  // Build Environment
  VITE_BUILD_ENV: z.string().default(getEnvVar("VITE_BUILD_ENV", "prod")),

  // Clerk Keys
  CLERK_PUBLISHABLE_KEY: z
    .string()
    .default(getEnvVar("VITE_CLERK_PUBLISHABLE_KEY", "")),
  CLERK_SECRET_KEY: z.string().default(getEnvVar("VITE_CLERK_SECRET_KEY", "")),
  CLERK_SIGN_IN_URL: z
    .string()
    .default(getEnvVar("VITE_CLERK_SIGN_IN_URL", "/sign-in")),
  CLERK_SIGN_UP_URL: z
    .string()
    .default(getEnvVar("VITE_CLERK_SIGN_UP_URL", "/sign-up")),
  CLERK_SIGN_IN_FALLBACK_URL: z
    .string()
    .default(getEnvVar("VITE_CLERK_SIGN_IN_FALLBACK_URL", "/")),
  CLERK_SIGN_UP_FALLBACK_URL: z
    .string()
    .default(getEnvVar("VITE_CLERK_SIGN_UP_FALLBACK_URL", "/")),

  // Google Cloud
  PROJECT_ID: z.string().default(getEnvVar("VITE_PROJECT_ID", "")),
  CLIENT_EMAIL: z.string().default(getEnvVar("VITE_CLIENT_EMAIL", "")),
  PRIVATE_KEY: z.string().default(getEnvVar("VITE_PRIVATE_KEY", "")),

  // Sentry
  SENTRY_PROJECT: z.string().default(getEnvVar("VITE_SENTRY_PROJECT", "")),
  NEXT_PUBLIC_SENTRY_DSN: z
    .string()
    .default(getEnvVar("VITE_NEXT_PUBLIC_SENTRY_DSN", "")),
  SENTRY_AUTH_TOKEN: z
    .string()
    .default(getEnvVar("VITE_SENTRY_AUTH_TOKEN", "")),
  SENTRY_ORG: z.string().default(getEnvVar("VITE_SENTRY_ORG", "")),

  // (public) Backend URLs
  VITE_STAGING_API_URL: z
    .string()
    .default(getEnvVar("VITE_STAGING_API_URL", "")),
  VITE_PROD_API_URL: z.string().default(getEnvVar("VITE_PROD_API_URL", "")),
  VITE_LOCAL_API_URL: z.string().default(getEnvVar("VITE_LOCAL_API_URL", "")),
});

export default schema.parse(isNode ? process.env : import.meta.env);
