import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { loginDemo, signIn, signUp } from "@/app/actions/auth";
import { GoogleButton } from "@/components/GoogleButton";
import { sql } from "@/lib/db";
import { CITIES, cityLabel } from "@/lib/types";

const ERRORS: Record<string, string> = {
  profile: "צריך למלא שם, גיל (10 עד 99) ועיר.",
  short: "הסיסמה צריכה להיות באורך 8 תווים לפחות.",
  exists: "כבר יש חשבון עם האימייל הזה. התחברו עם הסיסמה שלכם.",
  signup: "ההרשמה לא הצליחה. בדקו את האימייל ונסו שוב.",
  signin: "האימייל או הסיסמה לא נכונים.",
};

type SP = PageProps<"/register">["searchParams"];

export default function RegisterPage({ searchParams }: PageProps<"/register">) {
  return (
    <main className="mx-auto grid w-full max-w-5xl gap-8 px-5 py-12 md:grid-cols-[1.2fr_1fr]">
      <Suspense fallback={<div className="card h-96 animate-pulse" />}>
        <Forms searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-[2rem] bg-mist" />}>
        <DemoUsers searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Forms({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : "/";
  const signup = sp.mode !== "signin";
  const error = typeof sp.error === "string" ? ERRORS[sp.error] : null;
  const tab = (mode: string) => `/register?mode=${mode}&next=${encodeURIComponent(next)}`;

  return (
    <section className="rise card p-6 sm:p-8">
      <div className="flex rounded-full bg-mist p-1 text-center font-semibold">
        <Link href={tab("signup")} className={`flex-1 rounded-full py-2 ${signup ? "bg-forest text-cream" : "text-forest"}`}>
          הרשמה
        </Link>
        <Link href={tab("signin")} className={`flex-1 rounded-full py-2 ${!signup ? "bg-forest text-cream" : "text-forest"}`}>
          כבר יש לי חשבון
        </Link>
      </div>

      <h1 className="font-round mt-6 text-3xl text-forest">{signup ? "הרשמה ל-Triple" : "ברוכים השבים!"}</h1>
      <p className="mt-1 text-soft">
        {signup ? "נרשמים פעם אחת, ואז מתחברים מכל מכשיר. ההעדפות שלכם נשמרות לכל היציאות הבאות." : "מתחברים עם האימייל והסיסמה, וכל היציאות וההעדפות שלכם מחכות."}
      </p>

      <div className="mt-6">
        <GoogleButton next={next} />
      </div>
      <div className="my-6 flex items-center gap-3 text-sm text-soft">
        <span className="h-px flex-1 bg-sage" /> או עם אימייל <span className="h-px flex-1 bg-sage" />
      </div>

      {error && (
        <p className="mb-4 rounded-2xl bg-blush p-3 text-sm">
          {error}
          {typeof sp.detail === "string" && sp.detail && <span dir="ltr" className="mt-1 block text-xs text-soft">{sp.detail}</span>}
        </p>
      )}

      <form action={signup ? signUp : signIn} className="flex flex-col gap-4">
        <input type="hidden" name="next" value={next} />
        {signup && (
          <>
            <label className="flex flex-col gap-1 font-semibold">
              שם פרטי (או כינוי)
              <input name="name" required maxLength={40} className="field" placeholder="למשל: ניצן" autoComplete="given-name" />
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
          </>
        )}
        <label className="flex flex-col gap-1 font-semibold">
          אימייל
          <input name="email" type="email" required dir="ltr" className="field text-right" autoComplete="email" />
        </label>
        <label className="flex flex-col gap-1 font-semibold">
          סיסמה {signup && <span className="text-xs font-normal text-soft">(8 תווים לפחות)</span>}
          <input name="password" type="password" required minLength={signup ? 8 : 1} dir="ltr" className="field" autoComplete={signup ? "new-password" : "current-password"} />
        </label>
        {signup && (
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" required className="mt-1 accent-forest" />
            <span>
              קראתי ואני מסכים/ה ל
              <a href="/rules" target="_blank" className="font-semibold text-forest underline">
                כללי הקהילה
              </a>
              . האימייל משמש רק להתחברות ולא מוצג לאף אחד. לא מבקשים טלפון, כתובת או תעודת זהות.
            </span>
          </label>
        )}
        <button className="btn btn-primary mt-2">{signup ? "יאללה, נרשמים ←" : "התחברות ←"}</button>
      </form>
    </section>
  );
}

async function DemoUsers({ searchParams }: { searchParams: SP }) {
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
      <p className="mt-1 text-sm text-soft">
        <b>רק להצגה מול השופטים:</b> לחיצה נכנסת לאתר בתור משתמש/ת דמיוני/ת. כל מה שתעשו יירשם בשם שלו/ה, לא בשם שלכם.
        אחר כך לוחצים &quot;חזרה לחשבון שלי&quot; בפס הכתום למעלה.
      </p>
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
    </section>
  );
}
