import { useState, useEffect } from "react";
import { supabase } from "~/lib/auth/supabaseClient";
import type { User as SupabaseUser } from "@supabase/auth-js";
import type { Session as SupabaseSession } from "@supabase/auth-js";
import { jwtDecode } from "jwt-decode";

export function useAuth() {
  const [user, setUser] = useState<SupabaseUser | null>(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [userId, setUserId] = useState<string | undefined>(() => {
    const storedUserId = localStorage.getItem("userId");
    return storedUserId || undefined;
  });
  const [session, setSession] = useState<SupabaseSession | null>(() => {
    const storedSession = localStorage.getItem("session");
    return storedSession ? JSON.parse(storedSession) : null;
  });
  const [loading, setLoading] = useState(true);
  const [isSignedIn, setIsSignedIn] = useState(() => {
    const storedIsSignedIn = localStorage.getItem("isSignedIn");
    return storedIsSignedIn === "true";
  });
  const [accessToken, setAccessToken] = useState<string | undefined>(() => {
    const storedAccessToken = localStorage.getItem("accessToken");
    return storedAccessToken || undefined;
  });

  useEffect(() => {
    const setUserAndSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        setSession(session);
        setUser(user);
        setIsSignedIn(!!user);
        setAccessToken(session?.access_token);
        setUserId(user?.id);

        // Persist to local storage
        localStorage.setItem("user", JSON.stringify(user));
        localStorage.setItem("userId", user?.id || "");
        localStorage.setItem("session", JSON.stringify(session));
        localStorage.setItem("isSignedIn", (!!user).toString());
        localStorage.setItem("accessToken", session?.access_token || "");
      } catch (error) {
        console.error("Error fetching session or user:", error);
      } finally {
        setLoading(false);
      }
    };

    setUserAndSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setIsSignedIn(!!session?.user);
      setAccessToken(session?.access_token);
      setUserId(session?.user.id);
      setLoading(false);

      // Persist to local storage
      localStorage.setItem("user", JSON.stringify(session?.user));
      localStorage.setItem("userId", session?.user.id || "");
      localStorage.setItem("session", JSON.stringify(session));
      localStorage.setItem("isSignedIn", (!!session?.user).toString());
      localStorage.setItem("accessToken", session?.access_token || "");
    });

    // Check token expiration
    const checkTokenExpiration = () => {
      if (accessToken) {
        const decodedToken: any = jwtDecode(accessToken);
        const currentTime = Date.now() / 1000;
        if (decodedToken.exp < currentTime) {
          // Token is expired
          signOut();
        }
      }
    };

    const intervalId = setInterval(checkTokenExpiration, 60000); // Check every minute

    return () => {
      subscription.unsubscribe();
      clearInterval(intervalId);
    };
  }, [accessToken]);

  const signOut = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signOut();
    setUser(null);
    setIsSignedIn(false);
    setLoading(false);
    setAccessToken(undefined);
    setUserId(undefined);

    // Clear local storage
    localStorage.removeItem("user");
    localStorage.removeItem("userId");
    localStorage.removeItem("session");
    localStorage.removeItem("isSignedIn");
    localStorage.removeItem("accessToken");

    return { error };
  };

  return {
    user,
    session,
    loading,
    isSignedIn,
    userId,
    accessToken,
    signOut,
  };
}
