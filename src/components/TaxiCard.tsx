import { joinTaxi, leaveTaxi, openTaxi } from "@/app/actions/taxi";
import { sql } from "@/lib/db";
import { travel, venueById } from "@/lib/demo-data";
import type { Member } from "@/lib/match";
import { driverFor, taxiPlan } from "@/lib/taxi";
import { cityLabel } from "@/lib/types";

type Props = {
  code: string;
  outing: { id: number; window_from: string; duration_min: number; chosen_venue: string };
  members: Member[];
  userId: string | null;
  error?: string;
};

export async function TaxiCard({ code, outing, members, userId, error }: Props) {
  const venue = venueById(outing.chosen_venue);
  if (!venue) return null;
  const isMember = !!userId && members.some((m) => m.userId === userId);
  const ride = (await sql`select seats from taxi_rides where outing_id = ${outing.id}`)[0];
  const riders = ride ? await sql`select user_id, pickup_address from taxi_riders where outing_id = ${outing.id} order by created_at` : [];
  const mine = riders.find((r) => r.user_id === userId);
  const nameOf = (id: string) => members.find((m) => m.userId === id)?.name ?? "";
  const minutes = riders.map((r) => {
    const m = members.find((x) => x.userId === r.user_id);
    return travel(m?.prefs.city ?? venue.city, venue.city, ["car"])?.minutes ?? 30;
  });
  const plan = taxiPlan(minutes, outing.window_from, outing.duration_min);
  const driver = driverFor(outing.id);
  const dest = venue.real?.address ?? `${venue.name}, ${cityLabel(venue.city)}`;

  return (
    <section className="rise card p-6">
      <h2 className="font-round text-xl text-forest">
        🚕 מונית משותפת הלוך וחזור <span className="demo-badge">הדמיה</span>
      </h2>
      <p className="mt-1 text-sm text-soft">
        המחירים, הזמנים והנהג הם דוגמה להמחשה בלבד: לא מוזמנת מונית אמיתית. המחיר מחושב לפי {" "}15 ₪ בסיס + 2.2 ₪ לדקה, לכל כיוון, ומתחלק שווה בשווה.
      </p>
      {error && <p className="mt-3 rounded-2xl bg-blush p-3 text-sm">⚠️ {error === "full" ? "המונית מלאה." : "צריך להזין כתובת איסוף."}</p>}

      {!ride ? (
        isMember ? (
          <form action={openTaxi} className="mt-4 flex flex-wrap items-end gap-3">
            <input type="hidden" name="code" value={code} />
            <label className="flex flex-col gap-1 text-sm font-semibold">
              מקסימום משתתפים
              <select name="seats" defaultValue="4" className="field !py-2">
                <option value="4">4 (מונית רגילה)</option>
                <option value="6">6 (מונית גדולה)</option>
              </select>
            </label>
            <button className="btn btn-clay">פתיחת מונית משותפת</button>
          </form>
        ) : (
          <p className="mt-4 text-sm text-soft">רק משתתפי היציאה יכולים לפתוח מונית.</p>
        )
      ) : (
        <div className="mt-4 flex flex-col gap-4">
          <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            <Info k="מקסימום משתתפים" v={`${ride.seats} (${riders.length} הצטרפו)`} />
            <Info k="מחיר כולל (הלוך וחזור)" v={riders.length ? `~${plan.total} ₪` : "—"} />
            <Info k="מחיר לאדם" v={riders.length ? `~${plan.perPerson} ₪` : "—"} />
            <Info k="זמן נסיעה כולל" v={riders.length ? `~${plan.roundTripMin} דק' (${plan.oneWay} לכל כיוון)` : "—"} />
          </dl>
          {riders.length > 0 && (
            <p className="text-sm">
              🕓 יציאה {plan.leave} · הגעה {plan.arrive} · איסוף חזרה {plan.returnPickup}
            </p>
          )}
          <div className="rounded-2xl bg-cream p-3 text-sm">
            <b className="text-forest">פרטי הנהג</b> <span className="demo-badge">נהג לדוגמה</span>
            <p className="mt-1">
              {driver.name} · {driver.car} · לוחית {driver.plate} · ⭐ {driver.rating}
            </p>
          </div>
          <div className="rounded-2xl bg-cream p-3 text-sm">
            <b className="text-forest">📍 כתובת יעד</b>
            <p className="mt-1">{dest}</p>
          </div>
          <div className="rounded-2xl bg-cream p-3 text-sm">
            <b className="text-forest">🏠 כתובות מוצא של המשתתפים</b>
            {isMember && (mine || riders.length === 0) ? (
              <ul className="mt-1 flex flex-col gap-1">
                {riders.map((r) => (
                  <li key={r.user_id}>
                    <b>{nameOf(r.user_id)}</b>: {r.pickup_address}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-soft">הכתובות נחשפות רק למי שהצטרף למונית. {riders.length ? `הצטרפו: ${riders.map((r) => nameOf(r.user_id)).join(", ")}` : "עוד אף אחד לא הצטרף."}</p>
            )}
          </div>
          {isMember &&
            (mine ? (
              <form action={leaveTaxi}>
                <input type="hidden" name="code" value={code} />
                <button className="btn btn-ghost !py-1.5 text-sm">ביטול ההצטרפות למונית</button>
              </form>
            ) : (
              <form action={joinTaxi} className="flex flex-wrap items-end gap-3">
                <input type="hidden" name="code" value={code} />
                <label className="flex min-w-60 flex-1 flex-col gap-1 text-sm font-semibold">
                  כתובת האיסוף שלי (נראית רק למצטרפים למונית)
                  <input name="address" required maxLength={120} className="field" placeholder="רחוב ומספר, עיר" />
                </label>
                <button className="btn btn-clay" disabled={riders.length >= ride.seats}>
                  {riders.length >= ride.seats ? "המונית מלאה" : "הצטרפות למונית"}
                </button>
              </form>
            ))}
        </div>
      )}
    </section>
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
