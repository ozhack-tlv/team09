"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { COOKIE } from "@/lib/session";
import { CITIES } from "@/lib/types";

const safeNext = (next: unknown) => {
  const s = String(next ?? "");
  return s.startsWith("/") && !s.startsWith("//") ? s : "/";
};

async function setUserCookie(id: string) {
  (await cookies()).set(COOKIE, id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 180 });
}

export async function register(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim().slice(0, 40);
  const age = Number(formData.get("age"));
  const city = String(formData.get("city") ?? "");
  const next = safeNext(formData.get("next"));
  if (!name || !Number.isInteger(age) || age < 10 || age > 99 || !CITIES.some((c) => c.id === city)) {
    redirect(`/register?error=1&next=${encodeURIComponent(next)}`);
  }
  const rows = await sql`insert into users (name, age, city) values (${name}, ${age}, ${city}) returning id`;
  await setUserCookie(rows[0].id);
  redirect(next === "/" ? "/profile?welcome=1" : next);
}

export async function loginDemo(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const next = safeNext(formData.get("next"));
  const rows = await sql`select id from users where id = ${id} and is_demo = true`;
  if (rows[0]) await setUserCookie(rows[0].id);
  redirect(next);
}

export async function logout() {
  (await cookies()).delete(COOKIE);
  redirect("/");
}
