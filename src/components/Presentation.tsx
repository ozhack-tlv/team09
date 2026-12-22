"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { CSS as VIDEO_CSS, Girl, TripleVideo } from "@/components/TripleVideo";
import { VenueArt } from "@/components/VenueArt";

const card = "rounded-[28px] border-2 border-forest bg-white";
const shadow = { boxShadow: "5px 7px 0 #3d5a3c" };

function Title({ kicker, children }: { kicker?: string; children: ReactNode }) {
  return (
    <div className="rise">
      {kicker && <p className="font-round text-xl text-clay sm:text-2xl">{kicker}</p>}
      <h2 className="font-round text-3xl text-forest sm:text-5xl">{children}</h2>
    </div>
  );
}

const SLIDES: ReactNode[] = [
  // 1. Title
  <div key="1" className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
    <div className="rise w-[min(560px,80vw)]"><Logo className="w-full" priority /></div>
    <p className="rise rise-2 font-round text-2xl text-forest sm:text-4xl">היציאה המושלמת, שמתאימה לכולם</p>
    <div className="rise rise-3 mt-2 flex flex-wrap justify-center gap-3 text-lg sm:text-2xl">
      {["דנה רובינשטיין", "ניצן רוזן", "מעיין זסלבסקי"].map((n) => (
        <span key={n} className={`${card} px-5 py-2 font-bold text-forest`} style={shadow}>{n}</span>
      ))}
    </div>
    <p className="rise rise-4 text-soft">קבוצה 09 · תיכון עמוס עוז · OZ HACK</p>
  </div>,

  // 2. Problem
  <div key="2" className="flex flex-1 flex-col justify-center gap-8">
    <Title kicker="הבעיה">“אז מה עושים?” ושעתיים של הודעות בקבוצה</Title>
    <div className="grid gap-4 text-lg sm:grid-cols-2 sm:text-2xl">
      {[
        ["😩", "כל אחד רוצה משהו אחר: אוכל, ספורט, קולנוע"],
        ["💸", "תקציב, כשרות, נגישות וזמן הגעה שונים לכל אחד"],
        ["🤐", "מי שצריך מקום נגיש מתבייש להגיד, אז לא אומר"],
        ["🛋️", "בסוף יותר מדי פעמים פשוט לא יוצאים, ומישהו נשאר לבד"],
      ].map(([i, t]) => (
        <div key={t} className={`${card} rise flex items-center gap-4 p-5`} style={shadow}>
          <span className="text-4xl">{i}</span>
          <span className="text-ink">{t}</span>
        </div>
      ))}
    </div>
  </div>,

  // 3. Solution
  <div key="3" className="flex flex-1 flex-col justify-center gap-8">
    <Title kicker="הפתרון">Triple: פחות גלילה, יותר יוצאים</Title>
    <p className="rise text-lg text-ink sm:text-3xl">כל אחד אומר מה הוא צריך, <b>בפרטיות</b>. המחשב מוצא את מה שמתאים לכולם, ומסביר <b className="text-clay">למה</b>. בשתי דרכים:</p>
    <div className="grid gap-5 sm:grid-cols-2">
      <div className="rise rounded-[28px] border-2 border-forest bg-forest p-6 text-cream" style={{ boxShadow: "5px 7px 0 #2b402b" }}>
        <p className="text-5xl">👯</p>
        <b dir="ltr" className="font-round text-3xl">inner circle</b>
        <p className="mt-1 text-xl">לחבורה שכבר קיימת: מתכננים יחד יציאה שמתאימה לכולם</p>
      </div>
      <div className={`${card} rise rise-2 p-6`} style={shadow}>
        <p className="text-5xl">🌍</p>
        <b dir="ltr" className="font-round text-3xl text-clay">open circle</b>
        <p className="mt-1 text-xl text-ink">למי שאין חבורה: מצטרפים ליציאות פתוחות ובטוחות, ומכירים חברים חדשים</p>
      </div>
    </div>
  </div>,

  // 4. How it works
  <div key="4" className="flex flex-1 flex-col justify-center gap-8">
    <Title kicker="איך זה עובד">שישה צעדים, בלי ויכוחים</Title>
    <ol className="grid gap-4 sm:grid-cols-3">
      {[
        ["1", "פותחים יציאה ושולחים קישור"],
        ["2", "כל אחד עונה על שאלון קצר ופרטי"],
        ["3", "Smart Match מסנן ונותן ציון שקוף"],
        ["4", "מצביעים בזמן אמת, ויש רוב שסוגר"],
        ["5", "מונית משותפת הלוך וחזור"],
        ["6", "יוצאים, ואף אחד לא נשאר בחוץ"],
      ].map(([n, t]) => (
        <li key={n} className={`${card} rise flex items-center gap-4 p-5`} style={shadow}>
          <span className="font-round grid h-12 w-12 shrink-0 place-items-center rounded-full bg-clay text-2xl text-cream">{n}</span>
          <span className="text-lg text-ink sm:text-xl">{t}</span>
        </li>
      ))}
    </ol>
  </div>,

  // 5. Smart match
  <div key="5" className="flex flex-1 flex-col justify-center gap-6">
    <Title kicker="הלב של המערכת">Smart Match: ציון שקוף, בלי קסמים</Title>
    <div className="grid gap-5 sm:grid-cols-3">
      {[["קיר טיפוס", "sport"], ["באולינג", "bowling"], ["חדר בריחה", "escape"]].map(([n, c]) => (
        <div key={n} className={`${card} rise overflow-hidden`} style={shadow}>
          <VenueArt category={c} name={n} className="h-28 sm:h-36" />
          <p className="p-3 text-center font-round text-xl text-forest">{n}</p>
        </div>
      ))}
    </div>
    <ul className="grid gap-2 text-lg text-ink sm:grid-cols-2 sm:text-xl">
      <li>✅ תנאים הכרחיים מסננים מקומות: תקציב, נגישות, כשרות, זמן הגעה</li>
      <li>🧮 הציון מחושב באמת ומפורק לחלקים</li>
      <li>🗺️ נקודת מפגש הוגנת לפי מי שנוסע הכי הרבה</li>
      <li>🔁 אין רוב? מצביעים שוב רק על מה שנבחר</li>
    </ul>
  </div>,

  // 6. Video
  <div key="6" className="flex flex-1 flex-col items-center justify-center gap-3">
    <Title kicker="רואים את זה בפעולה">הסרטון שלנו</Title>
    <div className="w-full" style={{ maxWidth: "min(64rem, calc((100vh - 17rem) * 16 / 9))" }}>
      <TripleVideo />
    </div>
  </div>,

  // 7. Why we deserve to win
  <div key="7" className="flex flex-1 flex-col justify-center gap-6">
    <Title kicker="למה מגיע לנו לזכות">מוצר אמיתי, ישר, ושחושב על כולם</Title>
    <div className="grid gap-4 text-lg sm:grid-cols-2 sm:text-xl">
      {[
        ["♿", "נגישות היא חובה", "מקום בלי מידע מאומת לא יוצג כמתאים למי שצריך נגישות"],
        ["🔒", "פרטיות לבני נוער", "פרטי תזונה ונגישות לא נחשפים, ואין צ׳אט פרטי עם זרים"],
        ["🧾", "שקיפות ויושר", "מקומות אמיתיים עם מקור, והדמיה מסומנת במפורש כהדמיה"],
        ["🛡️", "בטיחות", "אישור הצטרפות, מקום ציבורי, דיווח וחסימה, אימות גיל"],
        ["⚡", "עובד באמת, עכשיו", "התחברות עם גוגל, הצבעה והתראות בזמן אמת, מונית משותפת"],
        ["💚", "אף אחד לא נשאר בחוץ", "גם מי שאין לו חבורה מוצא יציאה בטוחה"],
      ].map(([i, t, d]) => (
        <div key={t} className={`${card} rise flex gap-4 p-4`} style={shadow}>
          <span className="text-4xl">{i}</span>
          <p><b className="text-forest">{t}</b><br /><span className="text-base text-soft">{d}</span></p>
        </div>
      ))}
    </div>
  </div>,

  // 8. Summary + thanks
  <div key="8" className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
    <style>{VIDEO_CSS}</style>
    <div className="rise w-[min(300px,60vw)]"><Logo className="w-full" /></div>
    <h2 className="rise rise-2 font-round text-2xl text-forest sm:text-4xl">יציאה אחת שמתאימה לכולם, ואף אחד לא נשאר לבד</h2>
    <div className="rise rise-3 flex flex-wrap justify-center gap-2 text-base sm:text-xl">
      {["🧮 ציון שקוף", "♿ נגישות כחובה", "🔒 פרטיות", "🛡️ בטיחות", "👯 שתי דרכים לצאת"].map((t) => (
        <span key={t} className="rounded-full border-2 border-forest bg-white px-4 py-1.5 text-forest">{t}</span>
      ))}
    </div>
    <div className="flex items-end justify-center gap-6 sm:gap-12 [&_svg]:!h-40 sm:[&_svg]:!h-56">
      <Girl who="dana" />
      <Girl who="nitzan" />
      <Girl who="maayan" />
    </div>
    <div className="rise rise-4 rounded-[28px] border-2 border-forest bg-clay px-8 py-4 text-cream" style={{ boxShadow: "6px 8px 0 #3d5a3c" }}>
      <p className="font-round text-3xl sm:text-5xl">תצביעו לקבוצה 9! 🏆</p>
    </div>
    <p className="rise rise-4 font-round text-xl text-forest sm:text-3xl">תודה רבה 💚 TRIPLE</p>
  </div>,
];

export function Presentation() {
  const [i, setI] = useState(0);
  const last = SLIDES.length - 1;
  const next = useCallback(() => setI((x) => Math.min(last, x + 1)), [last]);
  const prev = useCallback(() => setI((x) => Math.max(0, x - 1)), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)) return;
      if (["ArrowLeft", "PageDown", " ", "Enter"].includes(e.key) && !(e.target instanceof HTMLButtonElement)) next();
      if (["ArrowRight", "PageUp"].includes(e.key)) prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto overflow-x-hidden bg-cream">
      <div className="pointer-events-none absolute -start-24 -top-24 h-80 w-80 rounded-full bg-sage/25" />
      <div className="pointer-events-none absolute -bottom-32 -end-24 h-96 w-96 rounded-full bg-blush/60" />
      <div key={i} className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col px-6 py-8 sm:px-12">{SLIDES[i]}</div>
      <div className="sticky bottom-0 flex items-center justify-between gap-3 bg-cream/90 px-5 py-3 backdrop-blur">
        <Link href="/about" className="text-sm text-soft hover:underline">✕ יציאה</Link>
        <div className="flex items-center gap-2">
          <button className="btn btn-ghost !px-4 !py-1.5" onClick={prev} disabled={i === 0}>→</button>
          <span className="flex gap-1.5">
            {SLIDES.map((_, n) => (
              <button key={n} onClick={() => setI(n)} aria-label={`שקופית ${n + 1}`} className={`h-2.5 rounded-full transition-all ${n === i ? "w-8 bg-clay" : "w-2.5 bg-forest/30"}`} />
            ))}
          </span>
          <button className="btn btn-primary !px-4 !py-1.5" onClick={next} disabled={i === last}>←</button>
        </div>
        <button className="text-sm text-soft hover:underline" onClick={() => document.documentElement.requestFullscreen?.()}>⛶ מסך מלא</button>
      </div>
    </div>
  );
}

// One slide per PDF page (1280x720). The video slide becomes a still frame with the link.
export function PresentationPrint() {
  const pages = SLIDES.map((sl, n) =>
    n === 5 ? (
      <div key="v" className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
        <Title kicker="רואים את זה בפעולה">הסרטון שלנו</Title>
        <div className={`${card} flex h-72 w-[30rem] flex-col items-center justify-center gap-3`} style={shadow}>
          <span className="text-7xl">🎬</span>
          <b className="font-round text-2xl text-forest">סרטון הדגמה של Triple</b>
        </div>
        <p dir="ltr" className="text-2xl text-forest">team09-olive.vercel.app/about</p>
      </div>
    ) : (
      sl
    ),
  );
  return (
    <div>
      <style>{`@page{size:1280px 720px;margin:0}html,body{margin:0;background:#faf3e1}body>header,body>nav,body>footer{display:none!important}img{mix-blend-mode:normal!important}*{animation:none!important}.rise{opacity:1!important;transform:none!important}`}</style>
      {pages.map((pg, n) => (
        <div key={n} className="relative flex overflow-hidden bg-cream" style={{ width: 1280, height: 720, breakAfter: "page" }}>
          <div className="absolute -start-24 -top-24 h-80 w-80 rounded-full bg-sage/25" />
          <div className="absolute -bottom-32 -end-24 h-96 w-96 rounded-full bg-blush/60" />
          <div className="relative mx-auto flex w-full max-w-6xl flex-col px-12 py-8">{pg}</div>
        </div>
      ))}
    </div>
  );
}
