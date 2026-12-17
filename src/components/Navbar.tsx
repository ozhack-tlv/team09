import Link from "next/link";
import { Suspense } from "react";
import { logout } from "@/app/actions/auth";
import { sql } from "@/lib/db";
import { getUser } from "@/lib/session";
import { Logo } from "./Logo";

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b-2 border-forest/15 bg-cream">
      <Suspense fallback={null}>
        <DemoStrip />
      </Suspense>
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-2 sm:px-6">
        <Link href="/" aria-label="דף הבית" className="shrink-0">
          <Logo className="w-28 sm:w-32" />
        </Link>
        <div className="order-3 flex w-full gap-4 overflow-x-auto text-sm font-semibold text-forest sm:order-none sm:w-auto">
          <Link href="/inner" className="hover:underline">inner circle</Link>
          <Link href="/open" className="hover:underline">open circle</Link>
          <Link href="/me" className="hover:underline">היציאות שלי</Link>
        </div>
        <div className="ms-auto flex items-center gap-2">
          <Link href="/about" className="btn btn-ghost !px-4 !py-1.5 text-sm">
            מי אנחנו
          </Link>
          <Suspense fallback={<SignUp />}>
            <UserChip />
          </Suspense>
        </div>
      </nav>
    </header>
  );
}

function SignUp() {
  return (
    <>
      <Link href="/register?mode=signin" className="hidden text-sm font-semibold text-forest hover:underline sm:inline">
        התחברות
      </Link>
      <Link href="/register" className="btn btn-primary !px-4 !py-1.5 text-sm">
        הרשמה
      </Link>
    </>
  );
}

async function UserChip() {
  const user = await getUser().catch(() => null);
  if (!user) return <SignUp />;
  const unread = await sql`select count(*)::int as n from notifications where user_id = ${user.id} and not read`.then((r) => r[0].n as number).catch(() => 0);
  return (
    <>
    <Link href="/notifications" className="relative grid h-9 w-9 place-items-center rounded-full border-2 border-forest text-lg" title="עדכונים" aria-label={unread ? `${unread} עדכונים חדשים` : "עדכונים"}>
      🔔
      {unread > 0 && <span className="absolute -end-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-clay px-1 text-xs font-bold text-white">{unread}</span>}
    </Link>
    <Link href="/profile" className="btn btn-primary !px-3 !py-1.5 text-sm" title="הפרופיל שלי">
      <span className="grid h-6 w-6 place-items-center rounded-full bg-cream text-xs text-forest">{user.name.slice(0, 1)}</span>
      {user.name}
    </Link>
    </>
  );
}

// A loud reminder when someone is browsing as a demo user, so nothing gets created in their name by mistake.
async function DemoStrip() {
  const user = await getUser().catch(() => null);
  if (!user?.is_demo) return null;
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 bg-clay px-4 py-1.5 text-sm text-white">
      <span>
        🎭 את/ה גולש/ת עכשיו בתור <b>{user.name}</b>, משתמש/ת הדגמה. כל מה שתיצרו יירשם בשם שלו/ה.
      </span>
      <form action={logout}>
        <button className="rounded-full bg-white px-3 py-0.5 font-bold text-clay">חזרה לחשבון שלי</button>
      </form>
    </div>
  );
}
