import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, sessionUser } from "./session";
import { adminConfig } from "./config";

export type AdminUser = (typeof adminConfig.users)[number];

// Call at the start of every admin page and action: the proxy only redirects,
// this is the check that actually protects the data.
// Returns the person who is logged in.
export async function requireAdmin(): Promise<AdminUser> {
  const id = await sessionUser((await cookies()).get(SESSION_COOKIE)?.value);
  const user = adminConfig.users.find((u) => u.id === id);
  if (!user) redirect("/admin/login");
  return user;
}
