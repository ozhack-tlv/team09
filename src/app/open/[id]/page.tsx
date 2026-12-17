import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { blockUser, cancelRequest, decideRequest, report, requestJoin } from "@/app/actions/open";
import { VenueArt } from "@/components/VenueArt";
import { sql } from "@/lib/db";
import { fitFor, getOpen } from "@/lib/open";
import { hebDate } from "@/lib/outings";
import { getUser } from "@/lib/session";
import { accessById, cityLabel, interestById } from "@/lib/types";

const ERRORS: Record<string, string> = {
  age: "היציאה הזאת מיועדת לטווח גילאים אחר.",
  guardian: "מתחת לגיל 18 צריך לאשר שהורה או אחראי יודעים ומסכימים.",
  full: "אין יותר מקומות פנויים. אי אפשר לאשר עוד בקשות.",
  birth: "צריך למלא חודש ושנת לידה תקינים.",
  id: "צריך לעבור את שלב אימות הזהות (הדמיה).",
  agerule: "אפשר להצטרף רק אם את/ה באותו גיל כמו מי שפתח/ה את היציאה, או עד חצי שנה מבוגר/ת ממנו/ה.",
  blocked: "לא ניתן לבקש להצטרף ליציאה הזאת.",
};

export default function OpenOutingPage({ params, searchParams }: PageProps<"/open/[id]">) {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-10">
      <Link href="/open" className="text-sm text-soft hover:underline">
        → כל היציאות הפתוחות
      </Link>
      <Suspense fallback={<div className="card mt-4 h-[36rem] animate-pulse" />}>
        <Details params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Details({ params, searchParams }: Pick<PageProps<"/open/[id]">, "params" | "searchParams">) {
  await connection();
  const [{ id }, sp, user] = await Promise.all([params, searchParams, getUser()]);
  const o = await getOpen(Number(id));
  if (!o) notFound();
  const isCreator = user?.id === o.creator_id;
  const requests = await sql`
    select r.id, r.user_id, r.status, r.message, r.guardian_ok, u.name, u.age, u.city
    from join_requests r join users u on u.id = r.user_id
    where r.open_id = ${o.id} order by r.created_at`;
  const mine = requests.find((r) => r.user_id === user?.id);
  const approved = requests.filter((r) => r.status === "approved");
  const left = o.capacity - o.approved;
  const me = user ? (await sql`select birth_month, id_verified from users where id = ${user.id}`)[0] : null;
  const fit = user && !isCreator ? fitFor(o, user) : null;
  const err = typeof sp.error === "string" ? ERRORS[sp.error] : null;
  const back = `/open/${o.id}`;

  return (
    <div className="mt-4 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <div className="flex flex-col gap-6">
        {sp.created && <p className="rounded-2xl bg-mist p-4 font-semibold text-forest">🎉 היציאה פורסמה! בקשות הצטרפות יופיעו כאן לאישורך.</p>}
        {sp.reported && <p className="rounded-2xl bg-mist p-4 text-forest">✓ הדיווח התקבל ויבדק. תודה.</p>}
        {err && <p className="rounded-2xl bg-blush p-4">⚠️ {err}</p>}

        <article className="rise card overflow-hidden">
          <VenueArt category={o.category} name={o.title} className="h-40" />
          <div className="flex flex-col gap-4 p-6">
            <p className="text-soft">
              {interestById(o.category).icon} {interestById(o.category).label} · {cityLabel(o.city)} · פותח/ת: {o.creator_name}
            </p>
            <h1 className="font-round text-3xl text-forest">{o.title}</h1>
            {o.description && <p className="leading-relaxed">{o.description}</p>}
            <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <Info k="מתי" v={`${hebDate(o.date)}, ${o.time}`} />
              <Info k="מחיר" v={o.price ? `~${o.price} ₪` : "חינם"} />
              <Info k="גילאים" v={`${o.age_min}-${o.age_max}`} />
              <Info k="איפה" v={`${cityLabel(o.city)} (מקום ציבורי)`} />
            </dl>
            <div>
              <p className="text-sm font-bold">נגישות (לפי היוצר/ת, לא מאומת)</p>
              <p className="mt-1 flex flex-wrap gap-1.5 text-xs">
                {o.access.length
                  ? o.access.map((a) => (
                      <span key={a} className="rounded-full bg-mist px-2 py-1">
                        {accessById(a).icon} {accessById(a).label}
                      </span>
                    ))
                  : <span className="rounded-full bg-sand px-2 py-1 text-soft">? לא צוין מידע על נגישות</span>}
              </p>
            </div>

            {/* Spots */}
            <div>
              <div className="flex justify-between text-sm">
                <b>{left > 0 ? `נשארו ${left} מקומות` : "היציאה מלאה"}</b>
                <span className="text-soft">
                  {o.approved}/{o.capacity} אושרו · {o.pending} ממתינים
                </span>
              </div>
              <div className="mt-1 flex gap-1">
                {Array.from({ length: o.capacity }).map((_, i) => (
                  <span key={i} className={`h-3 flex-1 rounded-full transition ${i < o.approved ? "bg-forest" : "bg-mist"}`} />
                ))}
              </div>
            </div>
            {approved.length > 0 && (
              <p className="text-sm text-soft">
                מצטרפים: {approved.map((r) => r.name).join(", ")} (מוצגים רק שמות פרטיים)
              </p>
            )}
          </div>
        </article>

        {/* Creator: manage requests */}
        {isCreator && (
          <section className="card p-6">
            <h2 className="font-round text-2xl text-forest">בקשות הצטרפות</h2>
            <ul className="mt-4 flex flex-col gap-3">
              {requests.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-cream p-3">
                  <span className="font-round grid h-10 w-10 place-items-center rounded-full bg-forest text-cream">{r.name.slice(0, 1)}</span>
                  <span className="flex-1">
                    <b>{r.name}</b>, {r.age}, {cityLabel(r.city)}
                    {r.message && <span className="block text-sm text-soft">&quot;{r.message}&quot;</span>}
                    {r.age < 18 && <span className="block text-xs text-forest">{r.guardian_ok ? "✓ אישר/ה שהורה/אחראי יודע/ת" : "✗ ללא אישור הורה"}</span>}
                  </span>
                  {r.status === "pending" ? (
                    <span className="flex gap-2">
                      <form action={decideRequest}>
                        <input type="hidden" name="request" value={r.id} />
                        <input type="hidden" name="decision" value="approved" />
                        <button className="btn btn-primary !px-3 !py-1 text-sm" disabled={left <= 0}>
                          אישור
                        </button>
                      </form>
                      <form action={decideRequest}>
                        <input type="hidden" name="request" value={r.id} />
                        <input type="hidden" name="decision" value="rejected" />
                        <button className="btn btn-ghost !px-3 !py-1 text-sm">דחייה</button>
                      </form>
                    </span>
                  ) : (
                    <span className={`rounded-full px-3 py-1 text-sm ${r.status === "approved" ? "bg-mist text-forest" : "bg-sand text-soft"}`}>
                      {r.status === "approved" ? "✓ אושר/ה" : "נדחה/תה"}
                    </span>
                  )}
                  <form action={blockUser}>
                    <input type="hidden" name="target" value={r.user_id} />
                    <input type="hidden" name="id" value={o.id} />
                    <button className="text-xs text-clay underline" title="חסימה: המשתמש/ת לא יוכל/תוכל לבקש להצטרף ליציאות שלך">
                      חסימה
                    </button>
                  </form>
                </li>
              ))}
              {!requests.length && <li className="text-soft">עוד אין בקשות. שתפו את היציאה!</li>}
            </ul>
          </section>
        )}
      </div>

      {/* Side: join box */}
      <aside className="flex flex-col gap-4">
        {!isCreator && (
          <section className="rise rise-2 card p-6">
            {!user ? (
              <>
                <h2 className="font-round text-xl text-forest">רוצה להצטרף?</h2>
                <p className="mt-1 text-sm text-soft">צריך להירשם פעם אחת, ואז לשלוח בקשה.</p>
                <Link href={`/register?next=${back}`} className="btn btn-primary mt-4">
                  להרשמה ←
                </Link>
              </>
            ) : mine ? (
              <>
                <h2 className="font-round text-xl text-forest">
                  {mine.status === "pending" ? "⏳ הבקשה שלך ממתינה לאישור" : mine.status === "approved" ? "🎉 אושרת! נתראה שם" : "הבקשה לא אושרה הפעם"}
                </h2>
                <p className="mt-1 text-sm text-soft">
                  {mine.status === "approved" ? "פרטי המפגש המדויקים ימסרו בעמוד הזה ביום היציאה. אל תשתפו פרטים אישיים." : mine.status === "pending" ? `${o.creator_name} יקבל/תקבל את הבקשה ויחליט/תחליט.` : "יש עוד הרבה יציאות פתוחות 💚"}
                </p>
                {mine.status !== "rejected" && (
                  <form action={cancelRequest} className="mt-4">
                    <input type="hidden" name="id" value={o.id} />
                    <button className="btn btn-ghost !py-1.5 text-sm">ביטול ההצטרפות</button>
                  </form>
                )}
              </>
            ) : (
              <form action={requestJoin} className="flex flex-col gap-3">
                <h2 className="font-round text-xl text-forest">בקשת הצטרפות</h2>
                {fit && (
                  <div className={`rounded-2xl p-3 text-sm ${fit.ok ? "bg-mist" : "bg-sand"}`}>
                    <b className="text-forest">{fit.ok ? `${fit.score}% התאמה אליך` : "שימו לב"}</b>
                    <ul className="mt-1">
                      {fit.good.map((g) => (
                        <li key={g} className="text-forest">✓ {g}</li>
                      ))}
                      {fit.bad.map((g) => (
                        <li key={g} className="text-soft">○ {g}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <input type="hidden" name="id" value={o.id} />
                <label className="flex flex-col gap-1 text-sm font-semibold">
                  כמה מילים על עצמך (לא חובה, בלי פרטי קשר)
                  <textarea name="message" maxLength={200} rows={2} className="field" />
                </label>
                <div className="flex flex-col gap-2 rounded-2xl bg-cream p-3 text-sm">
                  <b className="text-forest">
                    🪪 אימות גיל <span className="demo-badge">הדמיה</span>
                  </b>
                  <p className="text-xs text-soft">
                    ביציאה פתוחה מצטרפים רק בני אותו גיל כמו מי שפתח/ה, עד חצי שנה מבוגרים יותר. במערכת הדמו לא נשמר שום מסמך: רק חודש ושנת לידה וסימון &quot;אומת (הדמיה)&quot;.
                  </p>
                  {me?.id_verified && me?.birth_month ? (
                    <p className="text-forest">✓ אומתת כבר (הדמיה), חודש לידה {me.birth_month}</p>
                  ) : (
                    <>
                      <label className="flex flex-col gap-1 font-semibold">
                        חודש ושנת לידה
                        <input type="month" name="birth" required className="field" defaultValue={me?.birth_month ?? ""} />
                      </label>
                      <label className="flex flex-col gap-1 font-semibold">
                        תעודה מזהה (לא נשלחת ולא נשמרת)
                        <input type="file" accept="image/*" required className="field" />
                      </label>
                      <label className="flex items-start gap-2">
                        <input type="checkbox" name="idDemo" required className="mt-1 h-4 w-4 accent-clay" />
                        <span>אני מאשר/ת שהתעודה שלי תקפה ושהגיל שמילאתי נכון.</span>
                      </label>
                    </>
                  )}
                </div>
                {user.age < 18 && (
                  <label className="flex items-start gap-2 rounded-2xl bg-blush/50 p-3 text-sm">
                    <input type="checkbox" name="guardian" required className="mt-1 h-4 w-4 accent-clay" />
                    <span>
                      הורה או אחראי יודעים לאן אני יוצא/ת ומאשרים. <span className="demo-badge">אישור מדומה</span>
                    </span>
                  </label>
                )}
                <button className="btn btn-clay" disabled={left <= 0 || (fit !== null && !fit.ok && fit.bad.some((b) => b.startsWith("מיועד")))}>
                  {left > 0 ? "שליחת בקשה" : "היציאה מלאה"}
                </button>
              </form>
            )}
          </section>
        )}

        <section className="rounded-[2rem] bg-mist p-5 text-sm">
          <h3 className="font-bold text-forest">🛡️ בטיחות</h3>
          <ul className="mt-2 flex flex-col gap-1 text-soft">
            <li>• נפגשים רק במקום ציבורי</li>
            <li>• אין צ&apos;אט פרטי ואין פרטי קשר באתר</li>
            <li>• כל הצטרפות באישור היוצר/ת</li>
          </ul>
          <Link href="/rules" className="mt-2 inline-block font-semibold text-forest underline">
            כללי הקהילה
          </Link>
        </section>

        {!isCreator && (
          <details className="card p-5 text-sm">
            <summary className="cursor-pointer font-bold text-clay">🚩 דיווח על היציאה או על היוצר/ת</summary>
            <form action={report} className="mt-3 flex flex-col gap-2">
              <input type="hidden" name="back" value={back} />
              <select name="type" className="field !py-2" defaultValue="outing">
                <option value="outing">דיווח על היציאה</option>
                <option value="user">דיווח על {o.creator_name}</option>
              </select>
              <input type="hidden" name="target" value={`${o.id}|${o.creator_id}`} />
              <textarea name="reason" required maxLength={300} rows={2} className="field" placeholder="מה קרה?" />
              <button className="btn btn-ghost !py-1.5 text-sm">שליחת דיווח</button>
            </form>
          </details>
        )}
      </aside>
    </div>
  );
}

function Info({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-2xl bg-cream p-3">
      <dt className="text-xs text-soft">{k}</dt>
      <dd className="font-semibold">{v}</dd>
    </div>
  );
}
