import { supabase } from "./supabase";

const rawAdmins = (process.env.EXPO_PUBLIC_ADMIN_EMAILS ?? "")
  .split(",")
  .map((value) => value.trim().toLowerCase())
  .filter(Boolean);

const fallbackAdmins = ["chipcookiem@gmail.com"];

export const adminEmails = Array.from(
  new Set([...rawAdmins, ...fallbackAdmins].map((email) => email.toLowerCase())),
);

export function isAdminEmail(email?: string | null) {
  const normalized = (email ?? "").trim().toLowerCase();
  if (!normalized) {
    return false;
  }
  return adminEmails.includes(normalized);
}

export async function userIsDatabaseAdmin(userId?: string | null) {
  if (!userId) return false;
  const { data, error } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) return false;
  return !!data?.user_id;
}

/** If this email is on the admin list, try to add the auth user to public.admins. */
export async function ensureAllowlistedAdmin(
  userId?: string | null,
  email?: string | null,
) {
  if (!userId || !isAdminEmail(email)) return false;
  if (await userIsDatabaseAdmin(userId)) return true;
  const { error } = await supabase.from("admins").insert({ user_id: userId });
  if (error) return userIsDatabaseAdmin(userId);
  return true;
}
