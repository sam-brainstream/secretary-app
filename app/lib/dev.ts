import env from "env";

export function isLocalDevelopment(): boolean {
  return env.VITE_BUILD_ENV === "local";
}

export function getEnvironment() {
  const buildEnv = env.VITE_BUILD_ENV;
  if (buildEnv === "local") {
    return "local";
  } else if (buildEnv === "prod") {
    return "prod";
  } else {
    throw new Error(
      "Backend URL is undefined in getEnvironment: VITE_BUILD_ENV is not set to a recognized environment of either 'local' or 'prod'"
    );
  }
}

export function getBackendURL() {
  if (isLocalDevelopment()) {
    return env.VITE_LOCAL_API_URL;
  } else if (env.VITE_BUILD_ENV === "prod") {
    return env.VITE_PROD_API_URL;
  } else {
    throw new Error(
      "Backend URL is undefined in getBackendURL: VITE_BUILD_ENV is not set to a recognized environment of either 'local' or 'prod'"
    );
  }
}
