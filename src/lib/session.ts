import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth/server";
import { sql } from "./db";
import { normalizePrefs, type Prefs } from "./types";

// Who is using the site:
// 1. A demo user picked on the sign-in page (for judges) is stored in the DEMO cookie.
// 2. Otherwise, the real login account (Neon Auth), linked to a row in `users` by auth_id.
// 3. Older profiles from before real login are still found by the LEGACY cookie, and get
//    linked to the account the first time that person signs in.
export const DEMO_COOKIE = "triple_demo";
export const LEGACY_COOKIE = "triple_uid";

export type User = { id: string; name: string; age: number; city: string; prefs: Prefs; hasPrefs: boolean; is_demo: boolean };

type Row = { id: string; name: string; age: number; city: string; prefs: unknown; is_demo: boolean };

const toUser = (r: Row): User => ({
  id: r.id,
  name: r.name,
  age: r.age,
  city: r.city,
  prefs: normalizePrefs(r.prefs, r.city),
  hasPrefs: !!r.prefs,
  is_demo: r.is_demo,
});

export async function getAuthAccount(): Promise<{ id: string; name: string; email: string } | null> {
  try {
    const { data } = await auth.getSession();
    const u = data?.user;
    return u ? { id: u.id, name: u.name ?? "", email: u.email ?? "" } : null;
  } catch {
    return null;
  }
}

export async function getUser(): Promise<User | null> {
  const jar = await cookies();
  const demoId = jar.get(DEMO_COOKIE)?.value;
  if (demoId) {
    const rows = await sql`select id, name, age, city, prefs, is_demo from users where id = ${demoId} and is_demo`;
    if (rows[0]) return toUser(rows[0] as Row);
  }
  const account = await getAuthAccount();
  if (account) {
    const rows = await sql`select id, name, age, city, prefs, is_demo from users where auth_id = ${account.id}`;
    return rows[0] ? toUser(rows[0] as Row) : null;
  }
  const legacy = jar.get(LEGACY_COOKIE)?.value;
  if (legacy) {
    const rows = await sql`select id, name, age, city, prefs, is_demo from users where id = ${legacy} and auth_id is null and not is_demo`;
    if (rows[0]) return toUser(rows[0] as Row);
  }
  return null;
}

// Pages that need a user: signed out -> sign-in page; signed in but no profile yet -> finish profile.
export async function requireUser(next: string): Promise<User> {
  const user = await getUser();
  if (user) return user;
  const account = await getAuthAccount();
  redirect(`${account ? "/welcome" : "/register"}?next=${encodeURIComponent(next)}`);
}
