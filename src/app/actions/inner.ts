"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { venueById } from "@/lib/demo-data";
import { notify } from "@/lib/notify";
import { getUser } from "@/lib/session";
import { normalizePrefs } from "@/lib/types";

const TIME = /^\d{2}:\d{2}$/;

function newCode() {
  const abc = "abcdefghjkmnpqrstuvwxyz23456789";
  let s = "";
  for (let i = 0; i < 7; i++) s += abc[Math.floor(Math.random() * abc.length)];
  return s;
}

export async function createOuting(formData: FormData) {
  const user = await getUser();
  if (!user) redirect("/register?next=/inner");
  const title = String(formData.get("title") ?? "").trim().slice(0, 80) || "היציאה שלנו";
  const date = String(formData.get("date") ?? "");
  const from = String(formData.get("from") ?? "");
  const to = String(formData.get("to") ?? "");
  const duration = Math.min(600, Math.max(30, Number(formData.get("duration")) || 120));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !TIME.test(from) || !TIME.test(to) || from >= to) redirect("/inner?error=1");

  const code = newCode();
  await sql`
    insert into outings (code, title, creator_id, date, window_from, window_to, duration_min)
    values (${code}, ${title}, ${user.id}, ${date}, ${from}, ${to}, ${duration})`;
  // The creator answers the questionnaire too (prefilled from the profile)
  redirect(`/o/${code}/join?created=1`);
}

export async function joinOuting(formData: FormData) {
  const code = String(formData.get("code") ?? "");
  const user = await getUser();
  if (!user) redirect(`/register?next=/o/${code}/join`);
  const prefs = normalizePrefs(JSON.parse(String(formData.get("prefs") ?? "{}")), user.city);
  prefs.budgetMax = Math.max(0, Math.min(1000, Number(prefs.budgetMax) || 0));
  prefs.maxTravelMin = Math.max(10, Math.min(300, Number(prefs.maxTravelMin) || 45));

  const rows = await sql`select id, creator_id, title from outings where code = ${code}`;
  if (!rows[0]) redirect("/inner");
  const json = JSON.stringify(prefs);
  const already = await sql`select 1 from participants where outing_id = ${rows[0].id} and user_id = ${user.id}`;
  await sql`
    insert into participants (outing_id, user_id, prefs) values (${rows[0].id}, ${user.id}, ${json}::jsonb)
    on conflict (outing_id, user_id) do update set prefs = excluded.prefs`;
  if (!already.length && rows[0].creator_id !== user.id) await notify(rows[0].creator_id, `${user.name} הצטרף/ה ליציאה "${rows[0].title}" 🎉`, `/o/${code}`);
  if (formData.get("saveProfile")) await sql`update users set prefs = ${json}::jsonb, city = ${prefs.city} where id = ${user.id}`;
  revalidatePath(`/o/${code}`);
  redirect(`/o/${code}?joined=1`);
}

// When everyone has voted: a majority (more than half) closes the outing automatically.
// No majority (tie, or everyone chose differently): the first time, vote again ONLY between
// the venues that got votes. If it is still undecided, the person who opened the outing decides.
async function resolveVotes(code: string) {
  const rows = await sql`
    select o.id, o.title, o.creator_id, u.name as creator_name, o.chosen_venue, o.vote_round,
      (select count(*)::int from participants p where p.outing_id = o.id) as members,
      (select count(*)::int from votes v where v.outing_id = o.id) as votes
    from outings o join users u on u.id = o.creator_id where o.code = ${code}`;
  const t = rows[0];
  if (!t || t.chosen_venue || t.votes < t.members) return;
  const everyone = await sql`select user_id from participants where outing_id = ${t.id}`;
  const counts = await sql`select venue_id, count(*)::int as n from votes where outing_id = ${t.id} group by venue_id order by n desc`;
  const top = counts[0];

  if (top.n * 2 > t.members) {
    await sql`update outings set chosen_venue = ${top.venue_id} where id = ${t.id}`;
    const name = venueById(top.venue_id)?.name ?? "";
    for (const p of everyone) await notify(p.user_id, `🎉 רוב הקבוצה בחרה ב-${name}! היציאה "${t.title}" נסגרה`, `/o/${code}`);
    revalidatePath(`/o/${code}`);
    revalidatePath("/me");
  } else if (t.vote_round === 0) {
    const ids = counts.map((c) => c.venue_id as string);
    await sql`update outings set vote_round = 1, runoff = ${ids} where id = ${t.id}`;
    await sql`delete from votes where outing_id = ${t.id}`;
    for (const p of everyone) await notify(p.user_id, `אין רוב ב-"${t.title}". מצביעים שוב, רק על האפשרויות שקיבלו קולות 🔁`, `/o/${code}/match`);
  } else {
    for (const p of everyone)
      await notify(p.user_id, p.user_id === t.creator_id ? `עדיין תיקו ב-"${t.title}". ההחלטה בידייך, בחרי ופני את היציאה ✅` : `עדיין תיקו ב-"${t.title}". מחכים להחלטה של ${t.creator_name} ⏳`, `/o/${code}/match`);
  }
}

export async function vote(formData: FormData) {
  const code = String(formData.get("code") ?? "");
  const venue = String(formData.get("venue") ?? "");
  const user = await getUser();
  if (!user || !venueById(venue)) redirect(`/o/${code}/match`);
  const had = await sql`select 1 from votes v join outings o on o.id = v.outing_id where o.code = ${code} and v.user_id = ${user.id}`;
  // Only participants of this outing may vote
  await sql`
    insert into votes (outing_id, user_id, venue_id)
    select o.id, ${user.id}, ${venue} from outings o
    join participants p on p.outing_id = o.id and p.user_id = ${user.id}
    where o.code = ${code}
    on conflict (outing_id, user_id) do update set venue_id = excluded.venue_id`;
  const venueName = venueById(venue)!.name;
  const others = await sql`
    select p.user_id from participants p join outings o on o.id = p.outing_id
    where o.code = ${code} and p.user_id <> ${user.id}`;
  for (const o of others) await notify(o.user_id, `${user.name} הצביע/ה ל-${venueName} 👍`, `/o/${code}/match`);
  void had;
  await resolveVotes(code);
  revalidatePath(`/o/${code}/match`);
}

export async function chooseVenue(formData: FormData) {
  const code = String(formData.get("code") ?? "");
  const venue = String(formData.get("venue") ?? "");
  const user = await getUser();
  if (!user || !venueById(venue)) redirect(`/o/${code}/match`);
  const done = await sql`update outings set chosen_venue = ${venue} where code = ${code} and creator_id = ${user.id} returning id, title`;
  if (done[0]) {
    const all = await sql`select user_id from participants where outing_id = ${done[0].id} and user_id <> ${user.id}`;
    for (const o of all) await notify(o.user_id, `🎉 היציאה "${done[0].title}" נסגרה: ${venueById(venue)!.name}`, `/o/${code}`);
  }
  revalidatePath(`/o/${code}`);
  revalidatePath(`/o/${code}/match`);
  revalidatePath("/me");
}

export async function saveProfile(formData: FormData) {
  const user = await getUser();
  if (!user) redirect("/register?next=/profile");
  const prefs = normalizePrefs(JSON.parse(String(formData.get("prefs") ?? "{}")), user.city);
  await sql`update users set prefs = ${JSON.stringify(prefs)}::jsonb, city = ${prefs.city} where id = ${user.id}`;
  revalidatePath("/profile");
  redirect("/profile?saved=1");
}
