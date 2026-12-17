"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { sql } from "@/lib/db";
import { notify } from "@/lib/notify";
import { getUser } from "@/lib/session";

async function ctx(code: string) {
  const user = await getUser();
  if (!user) redirect(`/register?next=/o/${code}`);
  const rows = await sql`
    select o.id, o.title from outings o join participants p on p.outing_id = o.id and p.user_id = ${user.id}
    where o.code = ${code} and o.chosen_venue is not null`;
  if (!rows[0]) redirect(`/o/${code}`);
  return { user, outing: rows[0] };
}

export async function openTaxi(formData: FormData) {
  const code = String(formData.get("code") ?? "");
  const seats = Math.min(6, Math.max(2, Math.round(Number(formData.get("seats")) || 4)));
  const { user, outing } = await ctx(code);
  const made = await sql`insert into taxi_rides (outing_id, seats, created_by) values (${outing.id}, ${seats}, ${user.id}) on conflict do nothing returning outing_id`;
  if (made[0]) {
    const others = await sql`select user_id from participants where outing_id = ${outing.id} and user_id <> ${user.id}`;
    for (const o of others) await notify(o.user_id, `${user.name} פתח/ה מונית משותפת ל-"${outing.title}" 🚕`, `/o/${code}`);
  }
  revalidatePath(`/o/${code}`);
}

export async function joinTaxi(formData: FormData) {
  const code = String(formData.get("code") ?? "");
  const address = String(formData.get("address") ?? "").trim().slice(0, 120);
  const { user, outing } = await ctx(code);
  if (address.length < 4) redirect(`/o/${code}?taxi=address`);
  const ride = (await sql`select seats, (select count(*)::int from taxi_riders r where r.outing_id = t.outing_id) as taken from taxi_rides t where outing_id = ${outing.id}`)[0];
  const already = await sql`select 1 from taxi_riders where outing_id = ${outing.id} and user_id = ${user.id}`;
  if (!ride) redirect(`/o/${code}`);
  if (!already[0] && ride.taken >= ride.seats) redirect(`/o/${code}?taxi=full`);
  await sql`
    insert into taxi_riders (outing_id, user_id, pickup_address) values (${outing.id}, ${user.id}, ${address})
    on conflict (outing_id, user_id) do update set pickup_address = excluded.pickup_address`;
  revalidatePath(`/o/${code}`);
}

export async function leaveTaxi(formData: FormData) {
  const code = String(formData.get("code") ?? "");
  const { user, outing } = await ctx(code);
  await sql`delete from taxi_riders where outing_id = ${outing.id} and user_id = ${user.id}`;
  revalidatePath(`/o/${code}`);
}
