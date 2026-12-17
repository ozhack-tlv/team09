import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { createOpen } from "@/app/actions/open";
import { getUser } from "@/lib/session";
import { ACCESS, CITIES, INTERESTS } from "@/lib/types";

export default function NewOpenPage({ searchParams }: PageProps<"/open/new">) {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10">
      <Link href="/open" className="text-sm text-soft hover:underline">
        → חזרה ל-open circle
      </Link>
      <h1 className="font-round mt-1 text-4xl text-forest">פתיחת יציאה פתוחה</h1>
      <p className="mt-1 text-soft">אנשים יוכלו לראות את היציאה ולבקש להצטרף. את/ה מאשר/ת כל בקשה.</p>
      <Suspense fallback={<div className="card mt-6 h-[40rem] animate-pulse" />}>
        <Form searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Form({ searchParams }: { searchParams: PageProps<"/open/new">["searchParams"] }) {
  await connection();
  const [user, sp] = await Promise.all([getUser(), searchParams]);
  if (!user) {
    return (
      <div className="card mt-6 flex flex-col items-start gap-3 p-8">
        <p>כדי לפתוח יציאה צריך להירשם פעם אחת.</p>
        <Link href="/register?next=/open/new" className="btn btn-primary">
          להרשמה ←
        </Link>
      </div>
    );
  }
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  return (
    <form action={createOpen} className="rise card mt-6 flex flex-col gap-5 p-6 sm:p-8">
      {sp.error && <p className="rounded-2xl bg-blush p-3 text-sm">חסרים פרטים: כותרת, סוג פעילות, עיר, תאריך, שעה ואישור מקום ציבורי.</p>}
      <label className="flex flex-col gap-1 font-semibold">
        כותרת
        <input name="title" required maxLength={80} className="field" placeholder="מחפשים עוד 4 לבאולינג ביום חמישי!" />
      </label>
      <fieldset>
        <legend className="mb-2 font-semibold">סוג הפעילות</legend>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((i, n) => (
            <label key={i.id} className="chip has-[:checked]:border-forest has-[:checked]:bg-forest has-[:checked]:text-cream">
              <input type="radio" name="category" value={i.id} required defaultChecked={n === 4} className="sr-only" />
              {i.icon} {i.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="flex flex-col gap-1 font-semibold">
          תאריך
          <input name="date" type="date" required defaultValue={tomorrow} min={new Date().toISOString().slice(0, 10)} className="field" />
        </label>
        <label className="flex flex-col gap-1 font-semibold">
          שעה
          <input name="time" type="time" required defaultValue="18:00" className="field" />
        </label>
        <label className="flex flex-col gap-1 font-semibold">
          עיר / אזור
          <select name="city" className="field" defaultValue={user.city}>
            {CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <label className="flex flex-col gap-1 font-semibold">
          מחיר משוער (₪)
          <input name="price" type="number" min={0} defaultValue={0} className="field" />
        </label>
        <label className="flex flex-col gap-1 font-semibold">
          כמה מצטרפים?
          <input name="capacity" type="number" min={1} max={30} defaultValue={4} className="field" />
        </label>
        <label className="flex flex-col gap-1 font-semibold">
          מגיל
          <input name="ageMin" type="number" min={10} max={99} defaultValue={Math.max(10, user.age - 1)} className="field" />
        </label>
        <label className="flex flex-col gap-1 font-semibold">
          עד גיל
          <input name="ageMax" type="number" min={10} max={99} defaultValue={user.age + 2} className="field" />
        </label>
      </div>
      <fieldset>
        <legend className="mb-2 font-semibold">נגישות במקום (סמנו רק מה שידוע לכם בוודאות)</legend>
        <div className="flex flex-wrap gap-2">
          {ACCESS.map((a) => (
            <label key={a.id} className="chip has-[:checked]:border-forest has-[:checked]:bg-forest has-[:checked]:text-cream">
              <input type="checkbox" name="access" value={a.id} className="sr-only" />
              {a.icon} {a.label}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex flex-col gap-1 font-semibold">
        תיאור קצר
        <textarea name="description" maxLength={400} rows={3} className="field" placeholder="מה עושים, למי זה מתאים, מה להביא..." />
      </label>
      <label className="flex items-start gap-2 rounded-2xl bg-mist p-3 text-sm">
        <input type="checkbox" name="publicPlace" required className="mt-1 h-4 w-4 accent-forest" />
        <span>
          המפגש מתקיים <b>במקום ציבורי ומפוקח</b>, ולא פרסמתי בתיאור פרטי קשר (טלפון, כתובת, אינסטגרם).
        </span>
      </label>
      <button className="btn btn-clay self-start">פרסום היציאה ←</button>
    </form>
  );
}
