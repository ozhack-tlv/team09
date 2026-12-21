import Link from "next/link";
import { TripleVideo } from "@/components/TripleVideo";
import { InnerIcon, OpenIcon } from "@/components/CircleIcons";

export default function About() {
  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-12">
      <p className="rise font-round text-clay">מי אנחנו</p>
      <h1 className="rise font-round mt-1 text-4xl text-forest">שלוש בנות 16, בעיה אחת שכולם מכירים</h1>

      <div className="rise rise-2 card mt-8 space-y-4 p-6 leading-relaxed sm:p-8">
        <p>
          אנחנו <b>ניצן, דנה ומעין</b>, תלמידות כיתה י&quot;א במגמת מדעי המחשב בתיכון עמוס עוז. הקמנו את Triple כי נמאס לנו
          מהרגע הזה שבו כולם רוצים להיפגש, ואז מתחילות שעתיים של הודעות בקבוצה: אחת רוצה לאכול, אחד רוצה ספורט, למישהו אין
          תקציב, מישהי גרה רחוק, ולפעמים מישהו צריך מקום נגיש ומתבייש להגיד. בסוף, יותר מדי פעמים, פשוט לא יוצאים.
        </p>
        <p>
          רצינו מקום שבו כל אחד אומר מה הוא צריך, <b>בפרטיות</b>, והמחשב עושה את העבודה הקשה: מוצא את מה שמתאים לכולם, ומסביר
          בשקיפות למה. ובגלל שלא לכל אחד יש חבורה זמינה, הוספנו גם מסלול של מפגשים פתוחים, בטוחים, שבהם אפשר להכיר חברים
          חדשים.
        </p>
        <p className="font-round text-lg text-forest">המטרה שלנו: יציאה שבה אף אחד לא נשאר בחוץ.</p>
      </div>

      <section className="mt-10">
        <h2 className="font-round text-2xl text-forest">🎬 הסרטון שלנו</h2>
        <p className="mb-4 mt-1 text-soft">הבעיה, הפתרון, ואיך משתמשים ב-Triple שלב אחרי שלב. אפשר ללחוץ על "הפעלת קריינות".</p>
        <TripleVideo />
        <Link href="/present" className="btn btn-clay mt-4">
          📊 למצגת שלנו ←
        </Link>
      </section>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="card flex items-center gap-4 p-5 text-forest">
          <InnerIcon className="h-14 w-14 shrink-0" />
          <p>
            <b dir="ltr">inner circle</b>: תכנון יציאה לחבורה קיימת.
          </p>
        </div>
        <div className="card flex items-center gap-4 p-5 text-forest">
          <OpenIcon className="h-14 w-14 shrink-0" />
          <p>
            <b dir="ltr">open circle</b>: מפגשים פתוחים להכיר אנשים חדשים.
          </p>
        </div>
      </div>

      <h2 className="font-round mt-12 text-2xl text-forest">העקרונות שלנו</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {[
          ["🔒", "פרטיות", "מידע על תזונה ונגישות לא מוצג לאחרים. לא אוספים תעודות זהות."],
          ["🧮", "שקיפות", "כל ציון התאמה מחושב באמת ומפורק לחלקים, כדי שיהיה ברור מאיפה הוא הגיע."],
          ["♿", "נגישות היא חובה", "אם מישהו צריך נגישות, מקום בלי מידע מאומת לא יוצג כמתאים."],
          ["🛡️", "בטיחות", "ביציאות פתוחות: אישור הצטרפות, מקומות ציבוריים, דיווח וחסימה, בלי צ'אט פרטי עם זרים."],
        ].map(([icon, title, text]) => (
          <li key={title} className="rounded-3xl bg-mist p-5">
            <p className="font-bold text-forest">
              {icon} {title}
            </p>
            <p className="mt-1 text-sm text-soft">{text}</p>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/inner" className="btn btn-primary">
          לתכנן יציאה ←
        </Link>
        <Link href="/rules" className="btn btn-ghost">
          כללי הקהילה
        </Link>
      </div>
    </main>
  );
}
