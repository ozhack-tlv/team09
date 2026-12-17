import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { completeProfile } from "@/app/actions/auth";
import { getAuthAccount, getUser } from "@/lib/session";
import { CITIES } from "@/lib/types";

// First sign-in with Google: we need age and city (Google doesn't give them).
export default function WelcomePage({ searchParams }: PageProps<"/welcome">) {
  return (
    <main className="mx-auto w-full max-w-xl px-5 py-12">
      <Suspense fallback={<div className="card h-96 animate-pulse" />}>
        <Welcome searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Welcome({ searchParams }: { searchParams: PageProps<"/welcome">["searchParams"] }) {
  await connection();
  const sp = await searchParams;
  const raw = typeof sp.next === "string" ? sp.next : "/";
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/";
  const account = await getAuthAccount();
  if (!account) redirect(`/register?next=${encodeURIComponent(next)}`);
  if (await getUser()) redirect(next);

  return (
    <form action={completeProfile} className="rise card flex flex-col gap-4 p-6 sm:p-8">
      <h1 className="font-round text-3xl text-forest">כמעט סיימנו 👋</h1>
      <p className="text-soft">רק עוד שני פרטים, כדי שנוכל להתאים לך יציאות.</p>
      {sp.error && <p className="rounded-2xl bg-blush p-3 text-sm">צריך למלא שם, גיל (10 עד 99) ועיר.</p>}
      <input type="hidden" name="next" value={next} />
      <label className="flex flex-col gap-1 font-semibold">
        שם פרטי (או כינוי)
        <input name="name" required maxLength={40} defaultValue={account.name.split(" ")[0]} className="field" />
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
        </span>
      </label>
      <button className="btn btn-primary">סיום ←</button>
    </form>
  );
}
