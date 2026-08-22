import { supabase } from "@/lib/supabase/client";

export async function signOutAdmin() {
  await supabase.auth.signOut();
  window.location.href = "/admin/login";
}
