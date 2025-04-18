import { useState, useEffect } from "react";
import { supabase } from "~/lib/auth/supabaseClient";
import type { User as SupabaseUser } from "@supabase/auth-js";
import type { Session as SupabaseSession } from "@supabase/auth-js";

export function useAuth() {
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [userId, setUserId] = useState<string | undefined>(undefined);
  const [session, setSession] = useState<SupabaseSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [accessToken, setAccessToken] = useState<string | undefined>(undefined);

  useEffect(() => {
    const setUserAndSession = async () => {
      try {
        const session = await supabase.auth.getSession();
        const user = await supabase.auth.getUser();
        setUser(user.data.user ?? null);
        setSession(session.data.session ?? null);
        setIsSignedIn(!!user.data.user);
        setAccessToken(session.data.session?.access_token);
        setUserId(user.data.user?.id);
      } catch (error) {
        console.error("Error fetching session or user:", error);
      } finally {
        setLoading(false);
      }
    };

    setUserAndSession();
    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setUser(session?.user ?? null);
        setIsSignedIn(!!session?.user);
        setAccessToken(session?.access_token);
        setUserId(session?.user.id);
        setLoading(false);
      }
    );

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signOut();
    setUser(null);
    setIsSignedIn(false);
    setLoading(false);
    setAccessToken(undefined);
    setUserId(undefined);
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
