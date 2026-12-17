"use server";

import { ageRuleOk, validBirth } from "@/lib/age";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { notify } from "@/lib/notify";
import { getUser } from "@/lib/session";
import { ACCESS, CITIES, INTERESTS } from "@/lib/types";

const str = (f: FormData, k: string, max = 200) => String(f.get(k) ?? "").trim().slice(0, max);

export async function createOpen(formData: FormData) {
  const user = await getUser();
  if (!user) redirect("/register?next=/open/new");
  const title = str(formData, "title", 80);
  const category = str(formData, "category");
  const city = str(formData, "city");
  const date = str(formData, "date");
  const time = str(formData, "time");
  const price = Math.max(0, Math.round(Number(formData.get("price")) || 0));
  const capacity = Math.min(30, Math.max(1, Math.round(Number(formData.get("capacity")) || 1)));
  const ageMin = Math.max(10, Math.round(Number(formData.get("ageMin")) || 14));
  const ageMax = Math.max(ageMin, Math.min(99, Math.round(Number(formData.get("ageMax")) || 19)));
  const access = formData.getAll("access").map(String).filter((a) => ACCESS.some((x) => x.id === a));
  const description = str(formData, "description", 400);
  const publicPlace = formData.get("publicPlace") === "on";

  const valid =
    title &&
    INTERESTS.some((i) => i.id === category) &&
    CITIES.some((c) => c.id === city) &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    /^\d{2}:\d{2}$/.test(time) &&
    publicPlace;
  if (!valid) redirect("/open/new?error=1");

  const rows = await sql`
    insert into open_outings (creator_id, title, category, date, time, city, price, capacity, age_min, age_max, access, description, public_place)
    values (${user.id}, ${title}, ${category}, ${date}, ${time}, ${city}, ${price}, ${capacity}, ${ageMin}, ${ageMax}, ${access}, ${description}, true)
    returning id`;
  revalidatePath("/open");
  redirect(`/open/${rows[0].id}?created=1`);
}

export async function requestJoin(formData: FormData) {
  const id = Number(formData.get("id"));
  const user = await getUser();
  if (!user) redirect(`/register?next=/open/${id}`);
  const message = str(formData, "message", 200);
  const guardian = formData.get("guardian") === "on";
  const rows = await sql`
    select o.creator_id, o.title, o.age_min, o.age_max, c.age as creator_age, c.birth_month as creator_birth
    from open_outings o join users c on c.id = o.creator_id where o.id = ${id} and o.status = 'open'`;
  const o = rows[0];
  if (!o || o.creator_id === user.id) redirect(`/open/${id}`);
  if (user.age < o.age_min || user.age > o.age_max) redirect(`/open/${id}?error=age`);
  // Simulated ID check: nothing is uploaded or stored, we only keep a "verified (demo)" flag and the birth month.
  const me = (await sql`select birth_month, id_verified from users where id = ${user.id}`)[0];
  const birth = me?.birth_month ?? String(formData.get("birth") ?? "");
  if (!validBirth(birth)) redirect(`/open/${id}?error=birth`);
  if (!me?.id_verified && formData.get("idDemo") !== "on") redirect(`/open/${id}?error=id`);
  if (!ageRuleOk(o.creator_age, o.creator_birth, birth)) redirect(`/open/${id}?error=agerule`);
  await sql`update users set birth_month = ${birth}, id_verified = true where id = ${user.id}`;
  if (user.age < 18 && !guardian) redirect(`/open/${id}?error=guardian`);
  const blocked = await sql`select 1 from blocks where blocker_id = ${o.creator_id} and blocked_id = ${user.id}`;
  if (blocked.length) redirect(`/open/${id}?error=blocked`);
  await sql`
    insert into join_requests (open_id, user_id, message, guardian_ok) values (${id}, ${user.id}, ${message}, ${guardian})
    on conflict (open_id, user_id) do nothing`;
  await notify(o.creator_id, `${user.name} ביקש/ה להצטרף ל"${o.title}"`, `/open/${id}`);
  revalidatePath(`/open/${id}`);
  revalidatePath("/me");
}

export async function cancelRequest(formData: FormData) {
  const id = Number(formData.get("id"));
  const user = await getUser();
  if (!user) return;
  await sql`delete from join_requests where open_id = ${id} and user_id = ${user.id}`;
  revalidatePath(`/open/${id}`);
  revalidatePath("/open");
  revalidatePath("/me");
}

export async function decideRequest(formData: FormData) {
  const requestId = Number(formData.get("request"));
  const decision = formData.get("decision") === "approved" ? "approved" : "rejected";
  const user = await getUser();
  if (!user) return;
  const rows = await sql`
    select r.open_id, r.user_id, o.title, o.capacity,
      (select count(*)::int from join_requests x where x.open_id = o.id and x.status = 'approved') as approved
    from join_requests r join open_outings o on o.id = r.open_id
    where r.id = ${requestId} and o.creator_id = ${user.id}`;
  const r = rows[0];
  if (!r) return;
  if (decision === "approved" && r.approved >= r.capacity) redirect(`/open/${r.open_id}?error=full`);
  await sql`update join_requests set status = ${decision} where id = ${requestId}`;
  await notify(r.user_id, decision === "approved" ? `הבקשה שלך להצטרף ל"${r.title}" אושרה! 🎉` : `הבקשה שלך להצטרף ל"${r.title}" לא אושרה הפעם`, `/open/${r.open_id}`);
  revalidatePath(`/open/${r.open_id}`);
  revalidatePath("/open");
  revalidatePath("/me");
}

export async function report(formData: FormData) {
  const user = await getUser();
  const type = formData.get("type") === "user" ? "user" : "outing";
  const target = str(formData, "target", 60);
  const reason = str(formData, "reason", 300) || "לא צוינה סיבה";
  const back = str(formData, "back") || "/open";
  await sql`insert into reports (reporter_id, target_type, target_id, reason) values (${user?.id ?? null}, ${type}, ${target}, ${reason})`;
  redirect(`${back.startsWith("/") ? back : "/open"}?reported=1`);
}

export async function blockUser(formData: FormData) {
  const user = await getUser();
  const target = str(formData, "target", 60);
  const openId = Number(formData.get("id"));
  if (!user || !target || target === user.id) return;
  await sql`insert into blocks (blocker_id, blocked_id) values (${user.id}, ${target}) on conflict do nothing`;
  // A blocked user is removed from the creator's outings
  await sql`
    update join_requests set status = 'rejected'
    where user_id = ${target} and open_id in (select id from open_outings where creator_id = ${user.id})`;
  revalidatePath(`/open/${openId}`);
  revalidatePath("/open");
}
