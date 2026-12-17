import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sql } from "./db";
import { normalizePrefs, type Prefs } from "./types";

// Demo login: the user id is stored in an httpOnly cookie after sign-up.
// (Google login needs OAuth keys from the organizers; see the README note.)
export const COOKIE = "triple_uid";

export type User = { id: string; name: string; age: number; city: string; prefs: Prefs; hasPrefs: boolean; is_demo: boolean };

export async function getUser(): Promise<User | null> {
  const id = (await cookies()).get(COOKIE)?.value;
  if (!id) return null;
  const rows = await sql`select id, name, age, city, prefs, is_demo from users where id = ${id}`;
  const r = rows[0];
  if (!r) return null;
  return {
    id: r.id,
    name: r.name,
    age: r.age,
    city: r.city,
    prefs: normalizePrefs(r.prefs, r.city),
    hasPrefs: !!r.prefs,
    is_demo: r.is_demo,
  };
}

export async function requireUser(next: string): Promise<User> {
  const user = await getUser();
  if (!user) redirect(`/register?next=${encodeURIComponent(next)}`);
  return user;
}
