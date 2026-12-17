import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { createOuting } from "@/app/actions/inner";
import { InnerIcon } from "@/components/CircleIcons";
import { getUser } from "@/lib/session";

export default function InnerPage({ searchParams }: PageProps<"/inner">) {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-10">
      <section className="rise flex flex-col items-start gap-4 sm:flex-row sm:items-center">
        <InnerIcon className="h-20 w-20 text-forest" />
        <div>
          <h1 dir="ltr" className="font-round text-right text-4xl text-forest sm:text-5xl">
            inner circle
          </h1>
          <p className="mt-1 text-lg text-soft">יציאה מושלמת לחבורה שלכם, בלי שעתיים של ויכוחים בקבוצה.</p>
        </div>
      </section>

      <div className="mt-10 grid gap-8 md:grid-cols-[1.3fr_1fr]">
        <Suspense fallback={<div className="card h-96 animate-pulse" />}>
          <CreateForm searchParams={searchParams} />
        </Suspense>

        <aside className="rise rise-2 flex flex-col gap-4">
          <div className="rounded-[2rem] bg-mist p-6">
            <h2 className="font-round text-xl text-forest">מה קורה אחרי זה?</h2>
            <ol className="mt-4 flex flex-col gap-3 text-sm">
              {[
                "ממלאים את השאלון שלכם (מתמלא אוטומטית מהפרופיל).",
                "מקבלים קישור הזמנה ושולחים לחברים.",
                "כל חבר נרשם פעם אחת וממלא שאלון משלו.",
                "פותחים את Smart Match: 3 ההצעות הכי מתאימות לכולם.",
                "מצביעים, ומי שפתח את היציאה סוגר את הבחירה.",
              ].map((t, i) => (
                <li key={t} className="flex gap-3">
                  <span className="font-round grid h-7 w-7 shrink-0 place-items-center rounded-full bg-forest text-cream">{i + 1}</span>
                  <span className="pt-1">{t}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="card p-6">
            <div className="flex items-center gap-2">
              <h2 className="font-round text-xl text-forest">קבוצות לדוגמה</h2>
              <span className="demo-badge">דמו</span>
            </div>
            <ul className="mt-3 flex flex-col gap-2 text-sm">
              <li><Link className="font-semibold text-forest underline" href="/o/demo-friends">חמישה חברים, חמישה רצונות</Link></li>
              <li><Link className="font-semibold text-forest underline" href="/o/demo-cities">חיפה, ירושלים ותל אביב</Link></li>
              <li><Link className="font-semibold text-forest underline" href="/o/demo-access">נגישות ותקציב</Link></li>
            </ul>
          </div>
        </aside>
      </div>
    </main>
  );
}

async function CreateForm({ searchParams }: { searchParams: PageProps<"/inner">["searchParams"] }) {
  await connection();
  const [user, sp] = await Promise.all([getUser(), searchParams]);
  if (!user) {
    return (
      <section className="rise card flex flex-col items-start gap-4 p-8">
        <h2 className="font-round text-2xl text-forest">קודם נכיר אתכם</h2>
        <p className="text-soft">כדי לפתוח יציאה צריך להירשם פעם אחת. זה לוקח 20 שניות, בלי סיסמה ובלי פרטים מזהים.</p>
        <Link href="/register?next=/inner" className="btn btn-primary">
          להרשמה ←
        </Link>
      </section>
    );
  }
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  return (
    <form action={createOuting} className="rise card flex flex-col gap-5 p-6 sm:p-8">
      <h2 className="font-round text-2xl text-forest">פתיחת יציאה חדשה</h2>
      {sp.error && <p className="rounded-2xl bg-blush p-3 text-sm">בדקו את התאריך והשעות: שעת הסיום צריכה להיות אחרי שעת ההתחלה.</p>}
      <label className="flex flex-col gap-1 font-semibold">
        איך קוראים ליציאה?
        <input name="title" maxLength={80} className="field" placeholder="למשל: חוגגים סוף מבחנים 🎉" />
      </label>
      <label className="flex flex-col gap-1 font-semibold">
        תאריך
        <input name="date" type="date" required min={new Date().toISOString().slice(0, 10)} defaultValue={tomorrow} className="field" />
      </label>
      <div className="grid grid-cols-2 gap-4">
        <label className="flex flex-col gap-1 font-semibold">
          טווח שעות: מ-
          <input name="from" type="time" required defaultValue="16:00" className="field" />
        </label>
        <label className="flex flex-col gap-1 font-semibold">
          עד
          <input name="to" type="time" required defaultValue="22:00" className="field" />
        </label>
      </div>
      <label className="flex flex-col gap-1 font-semibold">
        כמה זמן הבילוי?
        <select name="duration" className="field" defaultValue="120">
          <option value="60">שעה</option>
          <option value="90">שעה וחצי</option>
          <option value="120">שעתיים</option>
          <option value="180">שלוש שעות</option>
          <option value="240">ארבע שעות</option>
        </select>
      </label>
      <button className="btn btn-primary mt-2 self-start">יצירת היציאה והמשך לשאלון ←</button>
    </form>
  );
}
