import "server-only";
import { travel } from "./demo-data";
import { sql } from "./db";
import type { User } from "./session";
import { accessById, interestById } from "./types";

export type OpenOuting = {
  id: number;
  creator_id: string;
  creator_name: string;
  title: string;
  category: string;
  date: string;
  time: string;
  city: string;
  price: number;
  capacity: number;
  age_min: number;
  age_max: number;
  access: string[];
  description: string;
  approved: number;
  pending: number;
};

export async function listOpen(): Promise<OpenOuting[]> {
  const rows = await sql`
    select o.id, o.creator_id, u.name as creator_name, o.title, o.category, to_char(o.date, 'YYYY-MM-DD') as date, o.time,
      o.city, o.price, o.capacity, o.age_min, o.age_max, o.access, o.description,
      (select count(*)::int from join_requests r where r.open_id = o.id and r.status = 'approved') as approved,
      (select count(*)::int from join_requests r where r.open_id = o.id and r.status = 'pending') as pending
    from open_outings o join users u on u.id = o.creator_id
    where o.status = 'open' and o.date >= current_date
    order by o.date, o.time`;
  return rows as OpenOuting[];
}

export async function getOpen(id: number): Promise<OpenOuting | null> {
  if (!Number.isInteger(id)) return null;
  const rows = await sql`
    select o.id, o.creator_id, u.name as creator_name, o.title, o.category, to_char(o.date, 'YYYY-MM-DD') as date, o.time,
      o.city, o.price, o.capacity, o.age_min, o.age_max, o.access, o.description,
      (select count(*)::int from join_requests r where r.open_id = o.id and r.status = 'approved') as approved,
      (select count(*)::int from join_requests r where r.open_id = o.id and r.status = 'pending') as pending
    from open_outings o join users u on u.id = o.creator_id where o.id = ${id}`;
  return (rows[0] as OpenOuting) ?? null;
}

export type Fit = { score: number; ok: boolean; good: string[]; bad: string[] };

// How well an open outing fits one user (transparent, out of 100).
export function fitFor(o: OpenOuting, user: User): Fit {
  const p = user.prefs;
  const good: string[] = [];
  const bad: string[] = [];
  let ok = true;
  let score = 0;

  if (user.age < o.age_min || user.age > o.age_max) {
    ok = false;
    bad.push(`מיועד לגילאי ${o.age_min} עד ${o.age_max}`);
  } else good.push("מתאים לגיל שלך");

  if (p.interests.includes(o.category)) {
    score += 40;
    good.push(`אוהב/ת ${interestById(o.category).label}`);
  } else bad.push(`${interestById(o.category).label} לא ברשימת תחומי העניין שלך`);

  const leg = travel(p.city, o.city, p.transport);
  if (leg && leg.minutes <= p.maxTravelMin) {
    score += Math.round(25 * Math.min(1, (120 - leg.minutes) / 100));
    good.push(`כ-${leg.minutes} דק' הגעה`);
  } else {
    bad.push(leg ? `${leg.minutes} דק' הגעה, יותר מהמקסימום שלך` : "קשה להגיע באמצעי ההגעה שלך");
  }

  if (o.price <= p.budgetMax) {
    score += 20;
    good.push(o.price ? "בתוך התקציב שלך" : "בחינם");
  } else bad.push(`${o.price} ₪, מעל התקציב שלך`);

  const missing = p.access.filter((a) => !o.access.includes(a));
  if (!missing.length) score += 15;
  else if (p.accessRequired) {
    ok = false;
    bad.push(`לא צוין: ${missing.map((m) => accessById(m).label).join(", ")}`);
  } else {
    score += 5;
    bad.push(`לא צוין: ${missing.map((m) => accessById(m).label).join(", ")}`);
  }
  return { score: ok ? score : 0, ok, good, bad };
}
