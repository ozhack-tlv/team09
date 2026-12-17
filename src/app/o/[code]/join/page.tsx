import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { joinOuting } from "@/app/actions/inner";
import { PrefsForm } from "@/components/PrefsForm";
import { getOuting, hebDate } from "@/lib/outings";
import { requireUser } from "@/lib/session";

export default function JoinPage({ params, searchParams }: PageProps<"/o/[code]/join">) {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10">
      <Suspense fallback={<div className="card h-[32rem] animate-pulse" />}>
        <Join params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Join({ params, searchParams }: Pick<PageProps<"/o/[code]/join">, "params" | "searchParams">) {
  await connection();
  const [{ code }, sp] = await Promise.all([params, searchParams]);
  const user = await requireUser(`/o/${code}/join`);
  const data = await getOuting(code);
  if (!data) notFound();
  const mine = data.members.find((m) => m.userId === user.id);
  const initial = mine?.prefs ?? user.prefs;

  return (
    <div className="flex flex-col gap-6">
      {sp.created && (
        <p className="rise rounded-2xl bg-mist p-4 font-semibold text-forest">
          🎉 היציאה נוצרה! קודם ממלאים את השאלון שלך, ובסוף תקבל/י קישור להזמין את החברים.
        </p>
      )}
      <header className="rise">
        <p className="text-soft">
          {data.outing.creator_name} מזמין/ה אותך ל:
        </p>
        <h1 className="font-round text-3xl text-forest">{data.outing.title}</h1>
        <p className="mt-1 text-soft">
          📅 {hebDate(data.outing.date)} · בין {data.outing.window_from} ל-{data.outing.window_to}
        </p>
        {user.hasPrefs && !mine && <p className="mt-3 text-sm text-forest">✓ מילאנו בשבילך מראש לפי הפרופיל. אפשר לשנות לפני השליחה.</p>}
      </header>
      <PrefsForm
        initial={initial}
        action={joinOuting}
        submitLabel={mine ? "עדכון התשובות ✓" : "שליחת התשובות ✓"}
        saveToProfileOption
        hidden={{ code }}
      />
    </div>
  );
}
