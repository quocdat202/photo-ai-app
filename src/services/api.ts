import { supabase } from "./supabase";
import { SUPABASE_URL } from "../constants/config";

/**
 * Authenticated fetch to Supabase Edge Functions.
 */
export async function apiFetch<T>(
  functionName: string,
  body: Record<string, unknown>
): Promise<T> {
  const { data: { session } } = await supabase.auth.getSession();

  const response = await fetch(`${SUPABASE_URL}/functions/v1/${functionName}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session?.access_token}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || `API call to ${functionName} failed`);
  }

  return response.json();
}
