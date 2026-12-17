import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { OpenIcon } from "@/components/CircleIcons";
import { VenueArt } from "@/components/VenueArt";
import { sql } from "@/lib/db";
import { fitFor, listOpen, type Fit, type OpenOuting } from "@/lib/open";
import { hebDate } from "@/lib/outings";
import { getUser } from "@/lib/session";
import { CITIES, INTERESTS, accessById, cityLabel, interestById } from "@/lib/types";

export default function OpenPage({ searchParams }: PageProps<"/open">) {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10">
      <section className="rise flex flex-wrap items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <OpenIcon className="h-20 w-20 text-forest" />
          <div>
            <h1 dir="ltr" className="font-round text-right text-4xl text-forest sm:text-5xl">
              open circle
            </h1>
            <p className="mt-1 text-lg text-soft">מפגשים פתוחים, במקומות ציבוריים, עם אישור הצטרפות. מכירים אנשים חדשים.</p>
          </div>
        </div>
        <Link href="/open/new" className="btn btn-clay text-lg">
          + פתיחת יציאה פתוחה
        </Link>
      </section>

      <Suspense fallback={<div className="mt-10 h-96 animate-pulse rounded-[2rem] bg-mist" />}>
        <List searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function List({ searchParams }: { searchParams: PageProps<"/open">["searchParams"] }) {
  await connection();
  const [sp, user, all] = await Promise.all([searchParams, getUser(), listOpen()]);
  const cat = typeof sp.cat === "string" ? sp.cat : "";
  const city = typeof sp.city === "string" ? sp.city : "";
  const free = sp.free === "1";
  const spots = sp.spots === "1";
  const forMe = sp.forme === "1" && !!user;

  let hidden = new Set<string>();
  if (user) {
    const b = await sql`select blocker_id, blocked_id from blocks where blocker_id = ${user.id} or blocked_id = ${user.id}`;
    hidden = new Set(b.map((r) => (r.blocker_id === user.id ? r.blocked_id : r.blocker_id)));
  }

  const withFit = all
    .filter((o) => !hidden.has(o.creator_id))
    .map((o) => ({ o, fit: user ? fitFor(o, user) : null }));
  const shown = withFit.filter(
    ({ o, fit }) =>
      (!cat || o.category === cat) &&
      (!city || o.city === city) &&
      (!free || o.price === 0) &&
      (!spots || o.capacity - o.approved > 0) &&
      (!forMe || fit?.ok),
  );
  if (forMe) shown.sort((a, b) => (b.fit?.score ?? 0) - (a.fit?.score ?? 0));
  const best = user ? [...withFit].filter((x) => x.fit?.ok && x.o.creator_id !== user.id).sort((a, b) => b.fit!.score - a.fit!.score)[0] : null;

  return (
    <div className="mt-8 flex flex-col gap-6">
      {sp.reported && <p className="rounded-2xl bg-mist p-4 text-forest">✓ הדיווח התקבל ויבדק. תודה ששומרים על הקהילה.</p>}

      {best && best.fit && best.fit.score >= 50 && (
        <Link href={`/open/${best.o.id}`} className="rise card flex flex-wrap items-center gap-4 bg-forest p-5 text-cream">
          <span className="text-4xl">💡</span>
          <span className="flex-1">
            <span className="text-sm text-cream/75">הכי מתאים לך, {user!.name}:</span>
            <b className="font-round block text-xl">{best.o.title}</b>
            <span className="text-sm text-cream/80">{best.fit.good.join(" · ")}</span>
          </span>
          <span className="font-round rounded-full bg-cream px-4 py-2 text-forest">{best.fit.score}% התאמה</span>
        </Link>
      )}

      <form className="card flex flex-wrap items-end gap-3 p-4">
        <label className="flex flex-col gap-1 text-sm font-semibold">
          פעילות
          <select name="cat" defaultValue={cat} className="field !py-2">
            <option value="">הכל</option>
            {INTERESTS.map((i) => (
              <option key={i.id} value={i.id}>
                {i.icon} {i.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-semibold">
          עיר
          <select name="city" defaultValue={city} className="field !py-2">
            <option value="">כל הארץ</option>
            {CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" name="free" value="1" defaultChecked={free} className="h-4 w-4 accent-forest" /> רק בחינם
        </label>
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" name="spots" value="1" defaultChecked={spots} className="h-4 w-4 accent-forest" /> יש מקום פנוי
        </label>
        {user && (
          <label className="flex items-center gap-2 pb-2 text-sm">
            <input type="checkbox" name="forme" value="1" defaultChecked={forMe} className="h-4 w-4 accent-forest" /> מתאים לי (גיל, נגישות) וממוין לפי התאמה
          </label>
        )}
        <button className="btn btn-primary !py-2">סינון</button>
        {(cat || city || free || spots || forMe) && (
          <Link href="/open" className="pb-2 text-sm text-soft underline">
            ניקוי
          </Link>
        )}
      </form>

      <p className="text-sm text-soft">
        {shown.length} יציאות פתוחות{!user && " · "}
        {!user && (
          <Link href="/register?next=/open" className="font-semibold text-forest underline">
            הירשמו כדי לראות כמה כל יציאה מתאימה לכם
          </Link>
        )}
      </p>

      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map(({ o, fit }) => (
          <OpenCard key={o.id} o={o} fit={fit} mine={o.creator_id === user?.id} />
        ))}
      </ul>
      {!shown.length && <p className="rounded-[2rem] bg-mist p-10 text-center text-soft">לא נמצאו יציאות. אולי תפתחו אחת? 🙂</p>}
    </div>
  );
}

function OpenCard({ o, fit, mine }: { o: OpenOuting; fit: Fit | null; mine: boolean }) {
  const left = o.capacity - o.approved;
  return (
    <li>
      <Link href={`/open/${o.id}`} className="card flex h-full flex-col overflow-hidden transition hover:-translate-y-1">
        <div className="relative">
          <VenueArt category={o.category} name={o.title} className="h-28" />
          <span className={`absolute end-3 top-3 rounded-full px-3 py-1 text-sm font-bold ${left > 0 ? "bg-white text-forest" : "bg-clay text-white"}`}>
            {left > 0 ? `${left} מקומות פנויים` : "מלא"}
          </span>
          {mine && <span className="absolute start-3 top-3 rounded-full bg-forest px-3 py-1 text-sm text-cream">היציאה שלך</span>}
        </div>
        <div className="flex flex-1 flex-col gap-2 p-5">
          <p className="text-sm text-soft">
            {interestById(o.category).icon} {interestById(o.category).label} · {cityLabel(o.city)}
          </p>
          <h3 className="font-round text-xl text-forest">{o.title}</h3>
          <p className="text-sm">
            📅 {hebDate(o.date)}, {o.time} · {o.price ? `${o.price} ₪` : "חינם"} · גילאי {o.age_min}-{o.age_max}
          </p>
          {o.access.length > 0 && <p className="text-xs text-soft">{o.access.map((a) => accessById(a).icon).join(" ")} נגישות לפי היוצר/ת</p>}
          {fit && !mine && (
            <p className={`mt-auto rounded-2xl p-2 text-xs ${fit.ok ? "bg-mist text-forest" : "bg-sand text-soft"}`}>
              {fit.ok ? <b>{fit.score}% התאמה אליך</b> : <b>פחות מתאים לך:</b>} {fit.ok ? fit.good.slice(0, 2).join(" · ") : fit.bad[0]}
            </p>
          )}
        </div>
      </Link>
    </li>
  );
}
