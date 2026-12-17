import { connection } from "next/server";
import { Suspense } from "react";
import { loginDemo, register } from "@/app/actions/auth";
import { sql } from "@/lib/db";
import { CITIES, cityLabel } from "@/lib/types";

export default function RegisterPage({ searchParams }: PageProps<"/register">) {
  return (
    <main className="mx-auto grid w-full max-w-5xl gap-8 px-5 py-12 md:grid-cols-[1.2fr_1fr]">
      <Suspense fallback={<div className="card h-96 animate-pulse" />}>
        <Form searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-[2rem] bg-mist" />}>
        <DemoUsers searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Form({ searchParams }: { searchParams: PageProps<"/register">["searchParams"] }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : "/";
  return (
    <section className="rise card p-6 sm:p-8">
      <h1 className="font-round text-3xl text-forest">הרשמה ל-Triple</h1>
      <p className="mt-1 text-soft">נרשמים פעם אחת, וההעדפות שלכם נשמרות לכל היציאות הבאות.</p>

      <button
        disabled
        className="btn btn-ghost mt-6 w-full"
        title="התחברות עם Google דורשת מפתחות OAuth מצוות ההאקתון. עד אז: הרשמה מהירה למטה."
      >
        <span className="font-bold">G</span> המשך עם Google
        <span className="demo-badge">בקרוב</span>
      </button>
      <p className="mt-2 text-xs text-soft">
        התחברות עם Google עוד לא מחוברת: היא דורשת הגדרה של מארגני ההאקתון. בינתיים יש הרשמה מהירה, בלי סיסמה ובלי פרטים מזהים.
      </p>

      <div className="my-6 flex items-center gap-3 text-sm text-soft">
        <span className="h-px flex-1 bg-sage" /> הרשמה מהירה <span className="h-px flex-1 bg-sage" />
      </div>

      {sp.error && <p className="mb-4 rounded-2xl bg-blush p-3 text-sm">צריך למלא שם, גיל (10 עד 99) ועיר.</p>}

      <form action={register} className="flex flex-col gap-4">
        <input type="hidden" name="next" value={next} />
        <label className="flex flex-col gap-1 font-semibold">
          שם פרטי (או כינוי)
          <input name="name" required maxLength={40} className="field" placeholder="למשל: ניצן" />
        </label>
        <div className="grid grid-cols-2 gap-4">
          <label className="flex flex-col gap-1 font-semibold">
            גיל
            <input name="age" type="number" required min={10} max={99} defaultValue={16} className="field" />
          </label>
          <label className="flex flex-col gap-1 font-semibold">
            עיר מגורים
            <select name="city" className="field" defaultValue="tel-aviv">
              {CITIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" required className="mt-1 accent-forest" />
          <span>
            קראתי ואני מסכים/ה ל<a href="/rules" target="_blank" className="font-semibold text-forest underline">כללי הקהילה</a>.
            אנחנו לא מבקשים מספר טלפון, כתובת או תעודת זהות.
          </span>
        </label>
        <button className="btn btn-primary mt-2">יאללה, נרשמים ←</button>
      </form>
    </section>
  );
}

async function DemoUsers({ searchParams }: { searchParams: PageProps<"/register">["searchParams"] }) {
  await connection();
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : "/";
  const users = await sql`select id, name, age, city from users where is_demo order by created_at, name`.catch(() => []);
  return (
    <section className="rise rise-2 rounded-[2rem] bg-mist p-6 sm:p-8">
      <div className="flex items-center gap-2">
        <h2 className="font-round text-2xl text-forest">משתמשי הדגמה</h2>
        <span className="demo-badge">דמו</span>
      </div>
      <p className="mt-1 text-sm text-soft">לשופטים ולהצגה: לחיצה אחת מחליפה משתמש, כדי לראות את האתר מנקודת המבט של כל אחד.</p>
      <ul className="mt-5 grid grid-cols-2 gap-2">
        {users.map((u) => (
          <li key={u.id}>
            <form action={loginDemo}>
              <input type="hidden" name="id" value={u.id} />
              <input type="hidden" name="next" value={next} />
              <button className="flex w-full items-center gap-2 rounded-2xl bg-white p-2 text-start transition hover:ring-2 hover:ring-forest">
                <span className="font-round grid h-9 w-9 shrink-0 place-items-center rounded-full bg-forest text-cream">{u.name.slice(0, 1)}</span>
                <span className="text-sm leading-tight">
                  <b>{u.name}</b>
                  <br />
                  <span className="text-soft">
                    {u.age}, {cityLabel(u.city)}
                  </span>
                </span>
              </button>
            </form>
          </li>
        ))}
      </ul>
      {!users.length && <p className="text-sm text-soft">אין עדיין משתמשי הדגמה במסד הנתונים.</p>}
    </section>
  );
}
