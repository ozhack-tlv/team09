import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { sql } from "@/lib/db";
import { requireUser } from "@/lib/session";

export default function NotificationsPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-10">
      <h1 className="font-round text-4xl text-forest">🔔 עדכונים</h1>
      <Suspense fallback={<div className="mt-6 h-64 animate-pulse rounded-[2rem] bg-mist" />}>
        <List />
      </Suspense>
    </main>
  );
}

async function List() {
  await connection();
  const user = await requireUser("/notifications");
  const rows = await sql`select id, text, href, read, created_at from notifications where user_id = ${user.id} order by created_at desc limit 50`;
  const fmt = new Intl.DateTimeFormat("he-IL", { timeZone: "Asia/Jerusalem", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  return (
    <ul className="mt-6 flex flex-col gap-3">
      {rows.map((n) => (
        <li key={n.id}>
          <Link href={`/notifications/open?id=${n.id}`} className={`card flex items-center gap-3 p-4 transition hover:-translate-y-0.5 ${n.read ? "opacity-70" : ""}`}>
            {!n.read && <span className="h-3 w-3 shrink-0 rounded-full bg-clay" aria-label="חדש" />}
            <span className="flex-1">
              {n.text}
              <span className="block text-xs text-soft">{fmt.format(new Date(n.created_at))}</span>
            </span>
          </Link>
        </li>
      ))}
      {!rows.length && <li className="rounded-[1.5rem] bg-mist p-6 text-soft">אין עדיין עדכונים. כשמישהו יצטרף ליציאה שלך, תראי את זה כאן.</li>}
    </ul>
  );
}
