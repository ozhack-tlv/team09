"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";
import { sql } from "@/lib/db";
import { DEMO_COOKIE, LEGACY_COOKIE, getAuthAccount } from "@/lib/session";
import { CITIES } from "@/lib/types";

const safeNext = (next: unknown) => {
  const s = String(next ?? "");
  return s.startsWith("/") && !s.startsWith("//") ? s : "/";
};
const q = (next: string) => `next=${encodeURIComponent(next)}`;

type Profile = { name: string; age: number; city: string };

function readProfile(formData: FormData): Profile | null {
  const name = String(formData.get("name") ?? "").trim().slice(0, 40);
  const age = Number(formData.get("age"));
  const city = String(formData.get("city") ?? "");
  if (!name || !Number.isInteger(age) || age < 10 || age > 99 || !CITIES.some((c) => c.id === city)) return null;
  return { name, age, city };
}

// Connect a login account to a Triple profile. If this browser already has an older
// profile (from before real login), keep it, so outings and answers are not lost.
async function linkProfile(authId: string, profile: Profile | null): Promise<boolean> {
  const existing = await sql`select id from users where auth_id = ${authId}`;
  if (existing[0]) return true;
  const jar = await cookies();
  const legacy = jar.get(LEGACY_COOKIE)?.value;
  if (legacy) {
    const linked = await sql`update users set auth_id = ${authId} where id = ${legacy} and auth_id is null and not is_demo returning id`;
    if (linked[0]) {
      if (profile) await sql`update users set name = ${profile.name}, age = ${profile.age}, city = ${profile.city} where id = ${legacy}`;
      return true;
    }
  }
  if (!profile) return false;
  await sql`insert into users (name, age, city, auth_id) values (${profile.name}, ${profile.age}, ${profile.city}, ${authId})`;
  return true;
}

async function leaveDemo() {
  (await cookies()).delete(DEMO_COOKIE);
}

export async function signUp(formData: FormData) {
  const next = safeNext(formData.get("next"));
  const profile = readProfile(formData);
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!profile) redirect(`/register?mode=signup&error=profile&${q(next)}`);
  if (password.length < 8) redirect(`/register?mode=signup&error=short&${q(next)}`);

  const { data, error } = await auth.signUp.email({ email, password, name: profile.name });
  if (error || !data?.user) {
    const exists = /exist/i.test(error?.message ?? "");
    redirect(`/register?mode=${exists ? "signin" : "signup"}&error=${exists ? "exists" : "signup"}&detail=${encodeURIComponent((error?.message ?? "").slice(0, 120))}&${q(next)}`);
  }
  await leaveDemo();
  await linkProfile(data.user.id, profile);
  redirect(next === "/" ? "/profile?welcome=1" : next);
}

export async function signIn(formData: FormData) {
  const next = safeNext(formData.get("next"));
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const { data, error } = await auth.signIn.email({ email, password });
  if (error || !data?.user) redirect(`/register?mode=signin&error=signin&${q(next)}`);
  await leaveDemo();
  const ok = await linkProfile(data.user.id, null);
  redirect(ok ? next : `/welcome?${q(next)}`);
}

// After Google sign-in (first time): ask for the details Google doesn't give us.
export async function completeProfile(formData: FormData) {
  const next = safeNext(formData.get("next"));
  const account = await getAuthAccount();
  if (!account) redirect(`/register?${q(next)}`);
  const profile = readProfile(formData);
  if (!profile) redirect(`/welcome?error=1&${q(next)}`);
  await linkProfile(account.id, profile);
  redirect(next === "/" ? "/profile?welcome=1" : next);
}

export async function loginDemo(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const next = safeNext(formData.get("next"));
  const rows = await sql`select id from users where id = ${id} and is_demo = true`;
  if (rows[0]) (await cookies()).set(DEMO_COOKIE, rows[0].id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 6 });
  redirect(next);
}

// Leaving a demo user returns you to your own account. Otherwise this signs you out.
export async function logout() {
  const jar = await cookies();
  if (jar.get(DEMO_COOKIE)) {
    jar.delete(DEMO_COOKIE);
    redirect("/profile");
  }
  await auth.signOut().catch(() => null);
  jar.delete(LEGACY_COOKIE);
  redirect("/");
}
