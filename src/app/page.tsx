import Link from "next/link";
import { InnerIcon, OpenIcon } from "@/components/CircleIcons";
import { Logo } from "@/components/Logo";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 pt-10 sm:pt-14">
      {/* Hero */}
      <section className="rise flex flex-col items-center text-center">
        <Logo priority className="w-full max-w-2xl" />
        <p className="font-round mt-2 text-xl text-forest sm:text-2xl">פחות גלילה. יותר יציאה.</p>
        <p className="mt-3 max-w-xl text-soft">
          כל אחד רוצה משהו אחר, ו&quot;אז מה עושים היום?&quot; נגמר בשעה של הודעות בקבוצה. Triple אוספת את הרצונות, התקציב, המיקום
          והצרכים של כולם, ומוצאת יציאה שמתאימה לכל החבורה.
        </p>
      </section>

      {/* The sentence that splits into two routes */}
      <section className="mt-14 flex flex-col items-center">
        <h2 className="rise rise-2 font-round rounded-full border-2 border-forest bg-white px-7 py-3 text-2xl text-forest shadow-[4px_5px_0_var(--color-forest)] sm:text-3xl">
          היציאה המושלמת
        </h2>
        <svg viewBox="0 0 600 110" className="hidden h-24 w-full max-w-3xl text-forest md:block" aria-hidden>
          <path
            d="M300 0 V30 C300 70 150 50 150 110 M300 30 C300 70 450 50 450 110"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeDasharray="12 8"
            strokeLinecap="round"
            className="march"
          />
        </svg>
        <div className="h-8 w-1 border-s-4 border-dashed border-forest md:hidden" aria-hidden />

        <div className="grid w-full gap-6 md:grid-cols-2">
          <RouteCard
            href="/inner"
            title="inner circle"
            subtitle="יציאה עם החברים שלכם"
            text="פותחים יציאה, שולחים קישור לקבוצה, כל אחד ממלא שאלון קצר, וה-Smart Match מוצא את 3 האפשרויות שמתאימות לכולם. אחר כך מצביעים."
            cta="פתיחת יציאה חדשה"
            icon={<InnerIcon className="h-20 w-20" />}
            tone="bg-forest text-cream"
            delay="rise-3"
          />
          <RouteCard
            href="/open"
            title="open circle"
            subtitle="מפגשים פתוחים, חברים חדשים"
            text="אין חבורה פנויה, או שבא לכם להכיר אנשים חדשים? מצטרפים ליציאה פתוחה שמתאימה לגיל, לתחומי העניין ולתקציב שלכם, או פותחים אחת משלכם."
            cta="לגלות יציאות פתוחות"
            icon={<OpenIcon className="h-20 w-20" />}
            tone="bg-sage text-forest-dark"
            delay="rise-4"
          />
        </div>
      </section>

      {/* How it works */}
      <section className="mt-20">
        <h2 className="font-round text-center text-2xl text-forest">איך זה עובד?</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            ["🔗", "מזמינים", "פותחים יציאה ומשתפים קישור בקבוצת הוואטסאפ."],
            ["📝", "כל אחד בוחר", "פעילויות, אוכל, שעות, תקציב, מיקום, תחבורה ונגישות. ההעדפות נשמרות לפעם הבאה."],
            ["✨", "Smart Match", "המנוע מסנן את מה שלא מתאים למישהו, מדרג את השאר בשקיפות, ואתם מצביעים."],
          ].map(([icon, title, text], i) => (
            <li key={title} className="card p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-mist text-xl">{icon}</span>
                <span className="font-round text-lg text-forest">
                  {i + 1}. {title}
                </span>
              </div>
              <p className="mt-3 text-sm text-soft">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Live demos for the judges */}
      <section className="mt-20 rounded-[2rem] bg-forest p-6 text-cream sm:p-10">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="font-round text-2xl">רוצים לראות את זה עובד?</h2>
          <span className="demo-badge">נתוני הדגמה</span>
        </div>
        <p className="mt-2 text-cream/80">ארבע הדגמות חיות. כל התוצאות מחושבות עכשיו, בשרת, מתוך התשובות של משתמשי הדוגמה.</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          <DemoLink href="/o/demo-friends/match" n="1" title="חמישה חברים, חמישה רצונות" text="תקציב 60 ₪, ספורט, כיסא גלגלים, תחבורה ציבורית ואוכל." />
          <DemoLink href="/open" n="2" title="יציאה פתוחה" text="מבקשים להצטרף, היוצר מאשר, ומספר המקומות הפנויים מתעדכן." />
          <DemoLink href="/o/demo-cities/match" n="3" title="חיפה, ירושלים ותל אביב" text="איפה הכי הוגן להיפגש? לפי זמני הגעה ולא לפי האמצע במפה." />
          <DemoLink href="/o/demo-access/match" n="4" title="נגישות ותקציב" text="איך דרישה מחייבת ותקציב של 40 ₪ פוסלים מקומות, ולמה." />
        </div>
      </section>
    </main>
  );
}

function RouteCard(props: {
  href: string;
  title: string;
  subtitle: string;
  text: string;
  cta: string;
  icon: React.ReactNode;
  tone: string;
  delay: string;
}) {
  return (
    <Link href={props.href} className={`rise ${props.delay} card group flex flex-col overflow-hidden transition hover:-translate-y-1`}>
      <div className={`flex items-center gap-4 p-6 ${props.tone}`}>
        <span className="transition group-hover:rotate-12">{props.icon}</span>
        <div>
          <p dir="ltr" className="font-round text-right text-3xl sm:text-4xl">
            {props.title}
          </p>
          <p className="mt-1 font-semibold opacity-90">{props.subtitle}</p>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-6">
        <p className="text-soft">{props.text}</p>
        <span className="btn btn-primary mt-auto w-fit">{props.cta} ←</span>
      </div>
    </Link>
  );
}

function DemoLink({ href, n, title, text }: { href: string; n: string; title: string; text: string }) {
  return (
    <Link href={href} className="group flex gap-4 rounded-3xl bg-cream/10 p-4 transition hover:bg-cream/20">
      <span className="font-round grid h-10 w-10 shrink-0 place-items-center rounded-full bg-cream text-lg text-forest">{n}</span>
      <span>
        <span className="block font-bold group-hover:underline">{title}</span>
        <span className="block text-sm text-cream/75">{text}</span>
      </span>
    </Link>
  );
}
