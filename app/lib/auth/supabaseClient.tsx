import { createClient } from "@supabase/supabase-js";
import env from "env";
import type { SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = env.VITE_SUPABASE_URL;
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY;

let supabase: SupabaseClient;

function initializeSupabase() {
  supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      storageKey: "sbauth",
      storage: window.localStorage,
      flowType: "pkce",
    },
  });

  supabase.auth;
}

if (typeof window !== "undefined") {
  // If window is already available, initialize immediately
  initializeSupabase();
} else if (typeof document !== "undefined") {
  // Otherwise, wait for the DOM to be fully loaded if document exists
  document.addEventListener("DOMContentLoaded", initializeSupabase);
}

export { supabase };
