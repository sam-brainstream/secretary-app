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
  if (env.VITE_BUILD_ENV === "local" || env.VITE_BUILD_ENV === "prod") {
    return env.VITE_API_URL;
  } else {
    throw new Error(
      "Backend URL is undefined in getBackendURL: VITE_BUILD_ENV is not set to a recognized environment of either 'local' or 'prod'"
    );
  }
}

export function getWebsocketURL() {
  if (env.VITE_BUILD_ENV === "local" || env.VITE_BUILD_ENV === "prod") {
    return env.VITE_WEBSOCKET_URL;
  } else {
    throw new Error(
      "Websocket URL is undefined in getWebsocketURL: VITE_BUILD_ENV is not set to a recognized environment of either 'local' or 'prod'"
    );
  }
}

export function getTranscriptionServerURL() {
  const base = getWebsocketURL();
  return `${base}/audio/stream`;
}
