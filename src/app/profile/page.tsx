import { connection } from "next/server";
import { Suspense } from "react";
import { logout } from "@/app/actions/auth";
import { saveProfile } from "@/app/actions/inner";
import { PrefsForm } from "@/components/PrefsForm";
import { requireUser } from "@/lib/session";
import { cityLabel } from "@/lib/types";

export default function ProfilePage({ searchParams }: PageProps<"/profile">) {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10">
      <Suspense fallback={<div className="card h-[36rem] animate-pulse" />}>
        <Profile searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Profile({ searchParams }: { searchParams: PageProps<"/profile">["searchParams"] }) {
  await connection();
  const [user, sp] = await Promise.all([requireUser("/profile"), searchParams]);
  return (
    <div className="flex flex-col gap-6">
      {sp.welcome && (
        <p className="rise rounded-2xl bg-mist p-4 font-semibold text-forest">
          👋 ברוכים הבאים, {user.name}! מלאו פעם אחת את ההעדפות, וכל יציאה תתמלא בשבילכם אוטומטית.
        </p>
      )}
      {sp.saved && <p className="rise rounded-2xl bg-mist p-4 font-semibold text-forest">✓ ההעדפות נשמרו.</p>}
      <header className="rise flex flex-wrap items-center gap-4">
        <span className="font-round grid h-16 w-16 place-items-center rounded-full bg-forest text-3xl text-cream">{user.name.slice(0, 1)}</span>
        <div className="flex-1">
          <h1 className="font-round text-3xl text-forest">{user.name}</h1>
          <p className="text-soft">
            {user.age} · {cityLabel(user.city)} {user.is_demo && <span className="demo-badge">משתמש/ת הדגמה</span>}
          </p>
        </div>
        <form action={logout}>
          <button className="btn btn-ghost !py-1.5 text-sm">{user.is_demo ? "חזרה לחשבון שלי" : "התנתקות"}</button>
        </form>
      </header>
      <p className="text-sm text-soft">🔒 ההעדפות שלך פרטיות. משתמשים אחרים לא רואים אותן, רק את התוצאה של ההתאמה.</p>
      <PrefsForm initial={user.prefs} action={saveProfile} submitLabel="שמירת ההעדפות ✓" />
    </div>
  );
}
