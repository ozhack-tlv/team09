import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { sql } from "@/lib/db";
import { venueById } from "@/lib/demo-data";
import { hebDate } from "@/lib/outings";
import { requireUser } from "@/lib/session";
import { cityLabel, interestById } from "@/lib/types";

export default function MyOutings() {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-10">
      <h1 className="font-round text-4xl text-forest">היציאות שלי</h1>
      <Suspense fallback={<div className="mt-6 h-96 animate-pulse rounded-[2rem] bg-mist" />}>
        <Lists />
      </Suspense>
    </main>
  );
}

const STATUS: Record<string, string> = { pending: "⏳ ממתין לאישור", approved: "✓ אושר", rejected: "לא אושר" };

async function Lists() {
  await connection();
  const user = await requireUser("/me");
  const [inner, openMine, openJoined, toApprove] = await Promise.all([
    sql`
      select o.code, o.title, to_char(o.date, 'YYYY-MM-DD') as date, o.chosen_venue, o.creator_id = ${user.id} as mine,
        (select count(*)::int from participants x where x.outing_id = o.id) as n
      from outings o
      where o.creator_id = ${user.id} or exists (select 1 from participants p where p.outing_id = o.id and p.user_id = ${user.id})
      order by o.date desc`,
    sql`
      select o.id, o.title, o.category, o.city, to_char(o.date, 'YYYY-MM-DD') as date, o.capacity,
        (select count(*)::int from join_requests r where r.open_id = o.id and r.status = 'approved') as approved
      from open_outings o where o.creator_id = ${user.id} order by o.date`,
    sql`
      select o.id, o.title, o.category, o.city, to_char(o.date, 'YYYY-MM-DD') as date, r.status
      from join_requests r join open_outings o on o.id = r.open_id where r.user_id = ${user.id} order by o.date`,
    sql`
      select count(*)::int as n from join_requests r join open_outings o on o.id = r.open_id
      where o.creator_id = ${user.id} and r.status = 'pending'`,
  ]);

  return (
    <div className="mt-6 flex flex-col gap-10">
      {toApprove[0].n > 0 && (
        <p className="rise rounded-2xl bg-blush p-4 font-semibold">🔔 יש {toApprove[0].n} בקשות הצטרפות שמחכות לאישור שלך ביציאות הפתוחות למטה.</p>
      )}

      <section>
        <div className="flex items-center justify-between">
          <h2 dir="ltr" className="font-round text-right text-2xl text-forest">inner circle</h2>
          <Link href="/inner" className="btn btn-primary !py-1.5 text-sm">
            + יציאה חדשה
          </Link>
        </div>
        <ul className="mt-4 grid gap-4 sm:grid-cols-2">
          {inner.map((o) => {
            const chosen = venueById(o.chosen_venue);
            return (
              <li key={o.code}>
                <Link href={`/o/${o.code}`} className="card flex flex-col gap-1 p-5 transition hover:-translate-y-1">
                  <span className="text-sm text-soft">
                    {hebDate(o.date)} · {o.n} משתתפים {o.mine && "· פתחת את היציאה"}
                  </span>
                  <b className="font-round text-xl text-forest">{o.title}</b>
                  <span className={`mt-1 w-fit rounded-full px-3 py-1 text-sm ${chosen ? "bg-forest text-cream" : "bg-mist text-forest"}`}>
                    {chosen ? `🎉 נבחר: ${chosen.name}` : "עוד לא נבחר מקום"}
                  </span>
                </Link>
              </li>
            );
          })}
          {!inner.length && <Empty text="עוד לא פתחת או הצטרפת ליציאה עם חברים." />}
        </ul>
      </section>

      <section>
        <div className="flex items-center justify-between">
          <h2 dir="ltr" className="font-round text-right text-2xl text-forest">open circle</h2>
          <Link href="/open/new" className="btn btn-primary !py-1.5 text-sm">
            + יציאה פתוחה
          </Link>
        </div>
        <h3 className="mt-4 font-bold">שפתחתי</h3>
        <ul className="mt-2 grid gap-3 sm:grid-cols-2">
          {openMine.map((o) => (
            <Row key={o.id} id={o.id} title={o.title} cat={o.category} sub={`${hebDate(o.date)} · ${cityLabel(o.city)}`} badge={`${o.approved}/${o.capacity} אושרו`} />
          ))}
          {!openMine.length && <Empty text="לא פתחת יציאות פתוחות." />}
        </ul>
        <h3 className="mt-6 font-bold">שביקשתי להצטרף</h3>
        <ul className="mt-2 grid gap-3 sm:grid-cols-2">
          {openJoined.map((o) => (
            <Row key={o.id} id={o.id} title={o.title} cat={o.category} sub={`${hebDate(o.date)} · ${cityLabel(o.city)}`} badge={STATUS[o.status]} />
          ))}
          {!openJoined.length && <Empty text="עוד לא ביקשת להצטרף. יש יציאות שמחכות לך ב-open circle." />}
        </ul>
      </section>
    </div>
  );
}

function Row({ id, title, cat, sub, badge }: { id: number; title: string; cat: string; sub: string; badge: string }) {
  return (
    <li>
      <Link href={`/open/${id}`} className="card flex items-center gap-3 p-4 transition hover:-translate-y-0.5">
        <span className="text-3xl">{interestById(cat).icon}</span>
        <span className="flex-1">
          <b className="text-forest">{title}</b>
          <span className="block text-sm text-soft">{sub}</span>
        </span>
        <span className="rounded-full bg-mist px-3 py-1 text-xs font-semibold text-forest">{badge}</span>
      </Link>
    </li>
  );
}

function Empty({ text }: { text: string }) {
  return <li className="rounded-[1.5rem] bg-mist p-5 text-sm text-soft sm:col-span-2">{text}</li>;
}
