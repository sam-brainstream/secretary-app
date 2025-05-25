import {
  type RouteConfig,
  index,
  layout,
  route,
} from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  layout("./layout.tsx", [
    route("new", "./routes/new.tsx"),
    route("notes", "./routes/notes.tsx"),
    route("actions", "./routes/actions.tsx"),
    route("sign-in", "./routes/sign-in.$.tsx"),
    route("prompts", "./routes/prompts.tsx"),
    route("upgrade", "./routes/upgrade.tsx"),
    route("upgrade-splash", "./routes/upgrade-splash.tsx"),
    route("example-settings", "./routes/example-settings.tsx"),
    route("settings", "./routes/settings.tsx"),
  ]),
] satisfies RouteConfig;
