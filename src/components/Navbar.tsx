import Link from "next/link";
import { Suspense } from "react";
import { getUser } from "@/lib/session";
import { Logo } from "./Logo";

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b-2 border-forest/15 bg-cream">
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
    <Link href="/register" className="btn btn-primary !px-4 !py-1.5 text-sm">
      הרשמה
    </Link>
  );
}

async function UserChip() {
  const user = await getUser().catch(() => null);
  if (!user) return <SignUp />;
  return (
    <Link href="/profile" className="btn btn-primary !px-3 !py-1.5 text-sm" title="הפרופיל שלי">
      <span className="grid h-6 w-6 place-items-center rounded-full bg-cream text-xs text-forest">{user.name.slice(0, 1)}</span>
      {user.name}
    </Link>
  );
}
