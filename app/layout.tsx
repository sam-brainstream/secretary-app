import { useAuth } from "@clerk/react-router";
import { Outlet } from "react-router";

export default function Layout() {
  const { isLoaded, isSignedIn, userId, sessionId, getToken } = useAuth();

  if (isSignedIn) {
    return <></>;
  }

  return (
    <div>
      <Outlet />
    </div>
  );
}
