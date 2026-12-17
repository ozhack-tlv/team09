import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Confetti } from "@/components/Confetti";
import { TaxiCard } from "@/components/TaxiCard";
import { InviteLink } from "@/components/InviteLink";
import { LiveRefresh } from "@/components/LiveRefresh";
import { venueById } from "@/lib/demo-data";
import { getOuting, hebDate } from "@/lib/outings";
import { getUser } from "@/lib/session";

export default function OutingPage({ params, searchParams }: PageProps<"/o/[code]">) {
  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-10">
      <Suspense fallback={<div className="card h-96 animate-pulse" />}>
        <Lobby params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Lobby({ params, searchParams }: Pick<PageProps<"/o/[code]">, "params" | "searchParams">) {
  await connection();
  const [{ code }, sp, user] = await Promise.all([params, searchParams, getUser()]);
  const data = await getOuting(code);
  if (!data) notFound();
  const { outing, members } = data;
  const joined = !!user && members.some((m) => m.userId === user.id);
  const chosen = venueById(outing.chosen_venue);

  return (
    <div className="flex flex-col gap-6">
      <LiveRefresh seconds={4} />
      {outing.chosen_venue && <Confetti code={code} venue={outing.chosen_venue} />}
      {sp.joined && (
        <p className="rise rounded-2xl bg-mist p-4 font-semibold text-forest">✓ התשובות שלך נשמרו. עכשיו נשאר לחכות לשאר החברים, או לפתוח את Smart Match.</p>
      )}
      <header className="rise">
        <div className="flex flex-wrap items-center gap-2">
          <span dir="ltr" className="font-round text-clay">inner circle</span>
          {outing.is_demo && <span className="demo-badge">קבוצת הדגמה</span>}
        </div>
        <h1 className="font-round mt-1 text-3xl text-forest sm:text-4xl">{outing.title}</h1>
        <p className="mt-2 text-soft">
          📅 {hebDate(outing.date)} · 🕓 בין {outing.window_from} ל-{outing.window_to} · ⏱️ {outing.duration_min / 60} שעות · נפתח על ידי {outing.creator_name}
        </p>
      </header>

      {chosen && (
        <Link href={`/o/${code}/match`} className="rise card flex items-center gap-4 bg-forest p-5 text-cream">
          <span className="text-4xl">🎉</span>
          <span>
            <b className="font-round text-xl">היציאה נסגרה: {chosen.name}</b>
            <span className="block text-cream/80">לפרטים ולהצבעות ←</span>
          </span>
        </Link>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rise rise-2 card p-6">
          <h2 className="font-round text-xl text-forest">מי כבר בפנים? ({members.length})</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {members.map((m) => (
              <li key={m.userId} className="flex items-center gap-2 rounded-full bg-mist py-1 ps-1 pe-3">
                <span className="font-round grid h-8 w-8 place-items-center rounded-full bg-forest text-cream">{m.name.slice(0, 1)}</span>
                {m.name} <span className="text-forest">✓</span>
              </li>
            ))}
            {!members.length && <li className="text-soft">עוד אף אחד לא מילא. תהיו הראשונים!</li>}
          </ul>
          <p className="mt-4 text-xs text-soft">🔒 התשובות של כל אחד פרטיות. רואים רק מי מילא, לא מה.</p>
        </section>

        <section className="rise rise-3 card p-6">
          <h2 className="font-round text-xl text-forest">הזמנת חברים</h2>
          <p className="mb-3 mt-1 text-sm text-soft">כל מי שיש לו את הקישור יכול להצטרף ולמלא שאלון.</p>
          <InviteLink path={`/o/${code}/join`} title={outing.title} />
        </section>
      </div>

      {outing.chosen_venue && (
        <TaxiCard code={code} outing={{ ...outing, chosen_venue: outing.chosen_venue }} members={members} userId={user?.id ?? null} error={typeof sp.taxi === "string" ? sp.taxi : undefined} />
      )}

      <div className="rise rise-4 flex flex-wrap gap-3">
        <Link href={`/o/${code}/join`} className="btn btn-ghost">
          {joined ? "עריכת התשובות שלי" : "למילוי השאלון שלי"} ←
        </Link>
        {members.length >= 2 ? (
          <Link href={`/o/${code}/match`} className="btn btn-clay text-lg">
            ✨ לפתוח את Smart Match
          </Link>
        ) : (
          <span className="btn btn-clay opacity-50" aria-disabled>
            ✨ Smart Match נפתח כשיש לפחות 2 משתתפים
          </span>
        )}
      </div>
    </div>
  );
}
