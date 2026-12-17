import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { chooseVenue, vote } from "@/app/actions/inner";
import { Confetti } from "@/components/Confetti";
import { LiveRefresh } from "@/components/LiveRefresh";
import { VenueArt } from "@/components/VenueArt";
import { sql } from "@/lib/db";
import { smartMatch, type Result } from "@/lib/match";
import { getOuting, hebDate } from "@/lib/outings";
import { getUser } from "@/lib/session";
import { ACCESS, cityLabel, interestById } from "@/lib/types";

const MODE: Record<string, string> = { transit: "🚌", train: "🚆", car: "🚗", walk: "🚶" };

export default function MatchPage({ params }: PageProps<"/o/[code]/match">) {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10">
      <Suspense fallback={<Loading />}>
        <Match params={params} />
      </Suspense>
    </main>
  );
}

function Loading() {
  return (
    <div className="flex flex-col items-center gap-3 py-24 text-forest">
      <span className="step text-5xl">✨</span>
      <p className="font-round text-xl">Smart Match מחשב...</p>
    </div>
  );
}

async function Match({ params }: Pick<PageProps<"/o/[code]/match">, "params">) {
  await connection();
  const [{ code }, user] = await Promise.all([params, getUser()]);
  const data = await getOuting(code);
  if (!data) notFound();
  const { outing, members } = data;
  const out = smartMatch(members, outing);
  const votes = await sql`
    select v.venue_id, v.user_id, u.name from votes v join users u on u.id = v.user_id where v.outing_id = ${outing.id}`;
  const myVote = votes.find((v) => v.user_id === user?.id)?.venue_id as string | undefined;
  const isMember = !!user && members.some((m) => m.userId === user.id);
  const isCreator = user?.id === outing.creator_id;
  const runoff = outing.runoff.length > 0 && !outing.chosen_venue;
  const shown = runoff ? out.all.filter((r) => outing.runoff.includes(r.venue.id)) : out.results;
  const multiCity = new Set(members.map((m) => m.prefs.city)).size > 1;

  return (
    <div className="flex flex-col gap-8">
      <LiveRefresh />
      {outing.chosen_venue && <Confetti code={code} venue={outing.chosen_venue} />}
      <header className="rise flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href={`/o/${code}`} className="text-sm text-soft hover:underline">
            → חזרה ליציאה
          </Link>
          <h1 className="font-round mt-1 text-4xl text-forest">✨ Smart Match</h1>
          <p className="mt-1 text-soft">
            {outing.title} · {hebDate(outing.date)} · {members.length} משתתפים: {members.map((m) => m.name).join(", ")}
          </p>
        </div>
        <span className="demo-badge !text-sm">מקומות אמיתיים עם מקור · זמני נסיעה הם הערכה</span>
      </header>

      {/* Summary strip */}
      <section className="rise rise-2 grid gap-4 sm:grid-cols-3">
        <Stat label="מקומות שנבדקו" value={String(out.passed + out.rejected.length)} />
        <Stat label="נפסלו בגלל תנאי הכרחי" value={String(out.rejected.length)} />
        <Stat
          label="השעה הכי טובה"
          value={out.time ? `${out.time.start}-${out.time.end}` : "אין חלון"}
          sub={out.time ? (out.time.missing.length ? `${out.time.fits.length}/${members.length} פנויים (${out.time.missing.join(", ")} לא)` : "כולם פנויים 🎉") : undefined}
        />
      </section>

      {out.notes.map((n) => (
        <p key={n} className="rounded-2xl bg-blush p-4 text-sm">
          ⚠️ {n}
        </p>
      ))}

      {runoff && (
        <p className="rise rounded-2xl bg-blush p-4 font-semibold">
          🔁 לא היה רוב, אז מצביעים שוב, רק בין האפשרויות שקיבלו קולות. אם עדיין יהיה תיקו, ההחלטה אצל {outing.creator_name}.
        </p>
      )}
      {!outing.chosen_venue && !runoff && <p className="rounded-2xl bg-mist p-3 text-sm text-forest">🗳️ כשכולם יצביעו, אפשרות שתקבל רוב (יותר ממחצית הקבוצה) נסגרת אוטומטית.</p>}

      {/* Top results */}
      <section className="grid gap-6 lg:grid-cols-3">
        {shown.slice(0, 3).map((r, i) => (
          <ResultCard
            key={r.venue.id}
            r={r}
            rank={i + 1}
            code={code}
            voters={votes.filter((v) => v.venue_id === r.venue.id).map((v) => v.name as string)}
            myVote={myVote === r.venue.id}
            canVote={isMember}
            canChoose={isCreator}
            chosen={outing.chosen_venue === r.venue.id}
          />
        ))}
      </section>
      {shown.length > 3 && (
        <section>
          <h2 className="font-round text-2xl text-forest">עוד {shown.length - 3} אפשרויות שמתאימות לכולם</h2>
          <p className="mb-4 mt-1 text-sm text-soft">כל המקומות האלה עברו את התנאים ההכרחיים של כל המשתתפים, מדורגים לפי הציון.</p>
          <div className="grid gap-6 lg:grid-cols-3">
            {shown.slice(3).map((r, i) => (
            <ResultCard
              key={r.venue.id}
              r={r}
              rank={i + 1 + 3}
              code={code}
              voters={votes.filter((v) => v.venue_id === r.venue.id).map((v) => v.name as string)}
              myVote={myVote === r.venue.id}
              canVote={isMember}
              canChoose={isCreator}
              chosen={outing.chosen_venue === r.venue.id}
            />
            ))}
          </div>
        </section>
      )}
      {!isMember && <p className="text-center text-sm text-soft">רק משתתפי היציאה יכולים להצביע. <Link className="font-semibold text-forest underline" href={`/o/${code}/join`}>להצטרפות</Link></p>}

      {/* Meeting point fairness */}
      {multiCity && (
        <section className="card p-6">
          <h2 className="font-round text-2xl text-forest">🗺️ איפה הכי הוגן להיפגש?</h2>
          <p className="mt-1 text-sm text-soft">
            לא בוחרים את האמצע במפה: לכל עיר מחשבים כמה זמן ייקח לכל אחד להגיע, ומדרגים לפי <b>מי שנוסע הכי הרבה</b> (ואז לפי הממוצע).
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[32rem] text-sm">
              <thead>
                <tr className="text-start text-soft">
                  <th className="p-2 text-start">עיר מפגש</th>
                  {members.map((m) => (
                    <th key={m.userId} className="p-2 text-start">
                      {m.name} <span className="font-normal">({cityLabel(m.prefs.city)})</span>
                    </th>
                  ))}
                  <th className="p-2 text-start">הכי ארוך</th>
                </tr>
              </thead>
              <tbody>
                {out.cities.map((c, i) => (
                  <tr key={c.city} className={i === 0 ? "bg-mist font-semibold" : "border-t border-mist"}>
                    <td className="rounded-s-xl p-2">
                      {i === 0 && "🏆 "}
                      {c.label}
                    </td>
                    {c.times.map((t) => (
                      <td key={t.name} className="p-2">
                        {t.minutes == null ? "—" : `${t.minutes} דק'`}
                      </td>
                    ))}
                    <td className="rounded-e-xl p-2">{c.max} דק'</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Rejected */}
      <details className="card group p-6">
        <summary className="font-round cursor-pointer text-xl text-forest">🚫 למה לא...? ({out.rejected.length} מקומות שנפסלו)</summary>
        <p className="mt-2 text-sm text-soft">מקום נפסל אם הוא מפר תנאי הכרחי של משתתף אחד לפחות. לא מציינים של מי, כדי לשמור על פרטיות.</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {out.rejected.map(({ venue, reasons }) => (
            <li key={venue.id} className="rounded-2xl bg-cream p-4">
              <b>
                {interestById(venue.category).icon} {venue.name}
              </b>{" "}
              <span className="text-sm text-soft">
                · {cityLabel(venue.city)} · {venue.price ? `${venue.price} ₪` : "חינם"}
              </span>
              <ul className="mt-2 flex flex-col gap-1 text-sm">
                {reasons.map((x) => (
                  <li key={x} className="text-clay">
                    ✗ {x}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </details>

      <details className="rounded-[2rem] bg-mist p-6">
        <summary className="font-round cursor-pointer text-xl text-forest">🧮 איך מחושב ציון ההתאמה?</summary>
        <div className="mt-3 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <b>שלב 1: תנאים הכרחיים (פוסלים)</b>
            <ul className="mt-1 list-disc ps-5 text-soft">
              <li>מחיר מעל התקציב המקסימלי של מישהו</li>
              <li>דרישת נגישות מחייבת שלא קיימת, או שאין עליה מידע מאומת</li>
              <li>צליאק, כשרות, צמחונות או טבעונות במקום שמגיש אוכל</li>
              <li>זמן נסיעה מעל המקסימום של מישהו, או עיר אחרת למי שלא רוצה לצאת מהעיר</li>
            </ul>
          </div>
          <div>
            <b>שלב 2: ציון מתוך 100</b>
            <ul className="mt-1 list-disc ps-5 text-soft">
              <li>35: כמה מהקבוצה בחרו את סוג הפעילות</li>
              <li>25: הגעה הוגנת (לפי מי שנוסע הכי הרבה)</li>
              <li>15: נוחות בתקציב</li>
              <li>15: העדפות אוכל</li>
              <li>10: משאלות נוספות (חינם, שקט, חוויה מיוחדת)</li>
            </ul>
          </div>
        </div>
      </details>
    </div>
  );
}

function RealInfo({ v }: { v: Result["venue"] }) {
  if (!v.real) return <p className="mt-2"><span className="demo-badge">מקום לדוגמה (לא אמיתי)</span></p>;
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${v.name} ${v.real.address}`)}`;
  return (
    <div className="mt-2 rounded-2xl bg-mist p-3 text-xs">
      <p className="font-bold text-forest">✓ מקום אמיתי</p>
      <p>📍 {v.real.address}</p>
      <p className="text-soft">{v.real.note}</p>
      <p className="mt-1 flex flex-wrap gap-3 font-semibold">
        <a className="text-forest underline" href={v.real.source} target="_blank" rel="noreferrer">מקור: {v.real.sourceName}</a>
        <a className="text-forest underline" href={maps} target="_blank" rel="noreferrer">פתיחה בגוגל מפות</a>
      </p>
      <p className="mt-1 text-soft">נבדק ב-{v.real.checked}. מחירים ושעות עלולים להשתנות, כדאי לוודא לפני שמגיעים.</p>
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="card p-4">
      <p className="text-sm text-soft">{label}</p>
      <p className="font-round text-3xl text-forest">{value}</p>
      {sub && <p className="text-xs text-soft">{sub}</p>}
    </div>
  );
}

function ResultCard(props: { r: Result; rank: number; code: string; voters: string[]; myVote: boolean; canVote: boolean; canChoose: boolean; chosen: boolean }) {
  const { r, rank } = props;
  const v = r.venue;
  return (
    <article className={`rise card flex flex-col overflow-hidden ${props.chosen ? "ring-4 ring-clay" : ""}`} style={{ animationDelay: `${rank * 0.12}s` }}>
      <div className="relative">
        <VenueArt category={v.category} name={v.name} />
        <span className="font-round absolute start-3 top-3 rounded-full bg-white px-3 py-1 text-forest">#{rank}</span>
        <ScoreRing score={r.score} />
        {props.chosen && <span className="absolute bottom-3 start-3 rounded-full bg-clay px-3 py-1 text-sm font-bold text-white">🎉 נבחר!</span>}
      </div>
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div>
          <h3 className="font-round text-xl text-forest">{v.name}</h3>
          <p className="text-sm text-soft">
            {interestById(v.category).label} · {v.area}, {cityLabel(v.city)} · {v.price ? `~${v.price} ₪ לאדם` : "חינם"}
          </p>
          <p className="mt-1 text-sm">{v.blurb}</p>
          <RealInfo v={v} />
        </div>

        {/* Score breakdown */}
        <ul className="flex flex-col gap-1.5">
          {r.parts.map((p) => (
            <li key={p.key} title={p.detail} className="text-xs">
              <div className="flex justify-between">
                <span>{p.label}</span>
                <span className="font-bold text-forest">
                  {p.points}/{p.max}
                </span>
              </div>
              <div className="mt-0.5 h-1.5 rounded-full bg-mist">
                <div className="h-full rounded-full bg-forest" style={{ width: `${(p.points / p.max) * 100}%` }} />
              </div>
              <p className="mt-0.5 text-soft">{p.detail}</p>
            </li>
          ))}
        </ul>

        {/* Travel per person */}
        <div>
          <p className="text-sm font-bold">זמן הגעה משוער</p>
          <ul className="mt-1 flex flex-wrap gap-1.5 text-xs">
            {r.trips.map((t) => (
              <li key={t.name} className="rounded-full bg-mist px-2 py-1">
                {t.mode ? MODE[t.mode] : "?"} {t.name}: {t.minutes} דק&apos;{t.transfers ? ` · ${t.transfers} החלפות` : ""}
              </li>
            ))}
          </ul>
        </div>

        {/* Accessibility info */}
        <div>
          <p className="text-sm font-bold">נגישות (לפי נתוני הדגמה)</p>
          <ul className="mt-1 flex flex-wrap gap-1.5 text-xs">
            {ACCESS.map((a) => {
              const val = v.access[a.id];
              return (
                <li key={a.id} className={`rounded-full px-2 py-1 ${val === true ? "bg-mist text-forest" : val === false ? "bg-blush text-clay" : "bg-sand text-soft"}`}>
                  {val === true ? "✓" : val === false ? "✗" : "?"} {a.label}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="grid gap-3 text-sm">
          <ul className="flex flex-col gap-1">
            {r.met.map((m) => (
              <li key={m} className="text-forest">✓ {m}</li>
            ))}
          </ul>
          {r.unmet.length > 0 && (
            <ul className="flex flex-col gap-1">
              {r.unmet.map((m) => (
                <li key={m} className="text-soft">○ {m}</li>
              ))}
            </ul>
          )}
        </div>
        <p className="rounded-2xl bg-cream p-3 text-sm">
          <b>למה דווקא זה?</b> {r.why}
        </p>

        <div className="mt-auto flex flex-wrap items-center gap-2 border-t-2 border-mist pt-4">
          {props.canVote && (
            <form action={vote}>
              <input type="hidden" name="code" value={props.code} />
              <input type="hidden" name="venue" value={v.id} />
              <button className={`btn !py-1.5 text-sm ${props.myVote ? "btn-primary" : "btn-ghost"}`}>{props.myVote ? "✓ הצבעת לזה" : "👍 להצביע"}</button>
            </form>
          )}
          <span className="text-sm text-soft">
            {props.voters.length} קולות{props.voters.length ? `: ${props.voters.join(", ")}` : ""}
          </span>
          {props.canChoose && !props.chosen && (
            <form action={chooseVenue} className="ms-auto">
              <input type="hidden" name="code" value={props.code} />
              <input type="hidden" name="venue" value={v.id} />
              <button className="btn btn-clay !py-1.5 text-sm">סגירת היציאה</button>
            </form>
          )}
        </div>
      </div>
    </article>
  );
}

function ScoreRing({ score }: { score: number }) {
  const c = 2 * Math.PI * 26;
  return (
    <div className="absolute end-3 top-3 grid h-16 w-16 place-items-center rounded-full bg-white" title="ציון התאמה מתוך 100">
      <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90">
        <circle cx="32" cy="32" r="26" fill="none" stroke="var(--color-mist)" strokeWidth="6" />
        <circle cx="32" cy="32" r="26" fill="none" stroke="var(--color-forest)" strokeWidth="6" strokeDasharray={`${(score / 100) * c} ${c}`} strokeLinecap="round" />
      </svg>
      <span className="font-round text-lg text-forest">{score}</span>
    </div>
  );
}
