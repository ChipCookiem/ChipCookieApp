import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import "react-native-url-polyfill/auto";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL as string;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY as string;

if (!supabaseUrl) throw new Error("EXPO_PUBLIC_SUPABASE_URL is required.");
if (!supabaseAnonKey)
  throw new Error("EXPO_PUBLIC_SUPABASE_ANON_KEY is required.");

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});

export async function getSessionSafe() {
  try {
    return await supabase.auth.getSession();
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    if (
      msg.includes("refresh token not found") ||
      msg.includes("Invalid Refresh Token")
    ) {
      await supabase.auth.signOut();
      return { data: { session: null } };
    }
    throw e;
  }
}
