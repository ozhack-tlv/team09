import "server-only";
import { sql } from "./db";
import type { Member } from "./match";
import { normalizePrefs } from "./types";

export type Outing = {
  id: number;
  code: string;
  title: string;
  creator_id: string;
  creator_name: string;
  date: string;
  window_from: string;
  window_to: string;
  duration_min: number;
  chosen_venue: string | null;
  vote_round: number;
  runoff: string[];
  is_demo: boolean;
};

export async function getOuting(code: string) {
  const rows = await sql`
    select o.id, o.code, o.title, o.creator_id, u.name as creator_name, to_char(o.date, 'YYYY-MM-DD') as date,
           o.window_from, o.window_to, o.duration_min, o.chosen_venue, o.vote_round, o.runoff, o.is_demo
    from outings o join users u on u.id = o.creator_id where o.code = ${code}`;
  if (!rows[0]) return null;
  const outing = rows[0] as Outing;
  const prows = await sql`
    select p.user_id, u.name, p.prefs from participants p join users u on u.id = p.user_id
    where p.outing_id = ${outing.id} order by p.created_at`;
  const members: Member[] = prows.map((r) => ({ userId: r.user_id, name: r.name, prefs: normalizePrefs(r.prefs) }));
  return { outing, members };
}

export const hebDate = (d: string) =>
  new Intl.DateTimeFormat("he-IL", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`));
