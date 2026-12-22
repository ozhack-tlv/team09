"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { VenueArt } from "@/components/VenueArt";

const SCENE_MS = 5000;
const W = 1280;
const H = 720;

export const CSS = `
@keyframes tv-pop{0%{transform:scale(0) rotate(-6deg);opacity:0}70%{transform:scale(1.08);opacity:1}100%{transform:scale(1);opacity:1}}
@keyframes tv-in{from{transform:translateX(80px);opacity:0}to{transform:none;opacity:1}}
@keyframes tv-up{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
@keyframes tv-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
@keyframes tv-bar{from{width:0}to{width:var(--w)}}
@keyframes tv-drive{from{transform:translateX(120%)}to{transform:translateX(-10%)}}
@keyframes tv-fall{0%{transform:translateY(-30px) rotate(0);opacity:1}100%{transform:translateY(760px) rotate(540deg);opacity:0}}
@keyframes tv-wave{0%,100%{transform:rotate(0)}50%{transform:rotate(14deg)}}
@keyframes tv-glow{0%,100%{text-shadow:0 0 0 #d9774b}50%{text-shadow:0 0 24px #d9774b}}
@keyframes tv-tap{0%,100%{transform:scale(1)}50%{transform:scale(.94)}}
.tv-pop{animation:tv-pop .6s both cubic-bezier(.3,1.4,.5,1)}
.tv-in{animation:tv-in .6s both ease-out}
.tv-up{animation:tv-up .6s both ease-out}
.tv-bob{animation:tv-bob 1.8s ease-in-out infinite}
.tv-bar{animation:tv-bar 1.2s both ease-out}
.tv-glow{animation:tv-glow 1.4s ease-in-out infinite}
.tv-tap{animation:tv-tap 1s ease-in-out infinite}
.tv-confetti{position:absolute;top:0;width:12px;height:18px;animation:tv-fall 3.2s both ease-in}
`;

const d = (s: number) => ({ animationDelay: `${s}s` });
const T = "font-round text-forest";

// ---------- small building blocks (same look as the real site) ----------
function Frame({ url, children, className = "" }: { url: string; children: ReactNode; className?: string }) {
  return (
    <div className={`overflow-hidden rounded-[28px] border-2 border-forest bg-cream ${className}`} style={{ boxShadow: "6px 8px 0 #3d5a3c" }}>
      <div className="flex items-center gap-2 border-b-2 border-forest bg-sand px-4 py-2.5">
        <i className="h-3 w-3 rounded-full bg-clay" />
        <i className="h-3 w-3 rounded-full bg-[#e9c46a]" />
        <i className="h-3 w-3 rounded-full bg-sage" />
        <span dir="ltr" className="ms-3 flex-1 rounded-full bg-white px-4 py-1 text-left text-[15px] text-soft">
          {url}
        </span>
      </div>
      {children}
    </div>
  );
}

function StepBadge({ n, children }: { n: number; children: ReactNode }) {
  return (
    <div className="tv-up flex items-center gap-4">
      <span className="font-round grid h-16 w-16 place-items-center rounded-full border-2 border-forest bg-clay text-3xl text-cream" style={{ boxShadow: "3px 4px 0 #3d5a3c" }}>
        {n}
      </span>
      <h2 className={`${T} text-[54px] leading-tight`}>{children}</h2>
    </div>
  );
}

function Chip({ children, on, delay = 0 }: { children: ReactNode; on?: boolean; delay?: number }) {
  return (
    <span className={`tv-pop rounded-full border-2 border-forest px-5 py-2 text-[24px] ${on ? "bg-forest text-cream" : "bg-white text-forest"}`} style={d(delay)}>
      {children}
    </span>
  );
}

function Bubble({ children, delay, mine }: { children: ReactNode; delay: number; mine?: boolean }) {
  return (
    <div
      className={`tv-pop max-w-[420px] rounded-3xl border-2 border-forest px-5 py-3 text-[26px] ${mine ? "self-start bg-forest text-cream" : "self-end bg-white text-ink"}`}
      style={d(delay)}
    >
      {children}
    </div>
  );
}

function Slide({ children, bg = "bg-cream" }: { children: ReactNode; bg?: string }) {
  return (
    <div className={`absolute inset-0 flex flex-col gap-6 px-14 pb-8 pt-10 ${bg}`}>
      <div className="absolute -start-24 -top-24 h-72 w-72 rounded-full bg-sage/25" />
      <div className="absolute -bottom-28 -end-20 h-80 w-80 rounded-full bg-blush/60" />
      <div className="relative flex flex-1 flex-col gap-8">{children}</div>
      <div className="relative flex items-center justify-between">
        <Logo className="w-36" />
        <span className="text-[20px] text-soft">פחות גלילה, יותר יוצאים</span>
      </div>
    </div>
  );
}

export function Girl({ who }: { who: "dana" | "nitzan" | "maayan" }) {
  const c = {
    dana: { hair: "#15151a", top: "#2b50a8", pants: "#2b50a8", name: "דנה", glasses: false, long: true },
    nitzan: { hair: "#6b4226", top: "#9aa0a6", pants: "#8a9096", name: "ניצן", glasses: true, long: true },
    maayan: { hair: "#6b4226", top: "#1c1c20", pants: "#9aa0a6", name: "מעיין", glasses: false, long: true },
  }[who];
  return (
    <svg viewBox="0 0 120 230" className="tv-bob h-44 w-auto sm:h-56" style={d(who === "dana" ? 0 : who === "nitzan" ? 0.3 : 0.6)} role="img" aria-label={c.name}>
      {c.long && <path d="M28 52 Q28 8 60 8 Q92 8 92 52 L96 112 Q60 122 24 112 Z" fill={c.hair} />}
      {/* legs */}
      <rect x="36" y="140" width="20" height="68" rx="8" fill={c.pants} />
      <rect x="64" y="140" width="20" height="68" rx="8" fill={c.pants} />
      <rect x="32" y="204" width="28" height="12" rx="6" fill="#fff" stroke="#999" />
      <rect x="60" y="204" width="28" height="12" rx="6" fill="#fff" stroke="#999" />
      {/* arms + torso */}
      <rect x="14" y="84" width="16" height="58" rx="8" fill={c.top} />
      <g style={{ transformOrigin: "98px 90px", animation: "tv-wave 1s ease-in-out infinite" }}>
        <rect x="90" y="84" width="16" height="58" rx="8" fill={c.top} />
        <circle cx="98" cy="144" r="8" fill="#f2c9a5" />
      </g>
      <circle cx="22" cy="144" r="8" fill="#f2c9a5" />
      <rect x="28" y="80" width="64" height="70" rx="16" fill={c.top} />
      {who === "dana" && (
        <g>
          <rect x="62" y="92" width="26" height="18" fill="#fff" />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x="62" y={92 + i * 5 + 2} width="26" height="2.5" fill="#d22" />
          ))}
          <rect x="62" y="92" width="12" height="10" fill="#1b2f6e" />
          <circle cx="66" cy="96" r="1" fill="#fff" />
          <circle cx="71" cy="96" r="1" fill="#fff" />
          <circle cx="68" cy="99.5" r="1" fill="#fff" />
        </g>
      )}
      {/* neck + head */}
      <rect x="53" y="68" width="14" height="16" fill="#f2c9a5" />
      <circle cx="60" cy="48" r="28" fill="#f2c9a5" />
      <path d="M32 46 Q34 16 60 16 Q86 16 88 46 Q70 28 32 46Z" fill={c.hair} />
      <circle cx="49" cy="50" r="3" fill="#222" />
      <circle cx="71" cy="50" r="3" fill="#222" />
      {c.glasses && (
        <g fill="none" stroke="#222" strokeWidth="2">
          <circle cx="49" cy="50" r="9" />
          <circle cx="71" cy="50" r="9" />
          <path d="M58 50h4" />
        </g>
      )}
      <path d="M48 62 Q60 74 72 62" stroke="#a33" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* name tag */}
      <path d="M50 80 L60 100 L70 80" stroke="#c9743f" strokeWidth="2" fill="none" />
      <rect x="38" y="100" width="44" height="22" rx="4" fill="#fff" stroke="#c9743f" strokeWidth="2" />
      <text x="60" y="116" textAnchor="middle" fontSize="13" fontWeight="700" fill="#3d5a3c" fontFamily="Heebo, sans-serif">
        {c.name}
      </text>
    </svg>
  );
}



export const SCENES: (() => ReactNode)[] = [
  // 0. The problem
  () => (
    <Slide bg="bg-sand">
      <div className="tv-up flex items-center gap-4">
        <span className="rounded-full border-2 border-forest bg-blush px-5 py-1 text-[26px] font-bold text-forest">הבעיה</span>
        <h2 className={`${T} text-[64px]`}>אז מה עושים? 😩</h2>
      </div>
      <div className="flex flex-1 items-center gap-12">
        <div className="flex w-[560px] flex-col gap-4 rounded-[32px] border-2 border-forest bg-cream p-6" style={{ boxShadow: "6px 8px 0 #3d5a3c" }}>
          <Bubble delay={0.4}>לא יודעת, מה איתכם?</Bubble>
          <Bubble delay={1.3} mine>לא משנה לי 🙄</Bubble>
          <Bubble delay={2.2}>רק לא יקר, ושיהיה כשר!</Bubble>
          <Bubble delay={3.1} mine>ונגיש… ושלא רחוק!</Bubble>
        </div>
        <div className="flex flex-1 flex-col gap-6">
          <div className="flex flex-wrap gap-3">
            <Chip delay={3.8}>💸 תקציב</Chip>
            <Chip delay={4.1}>🕎 כשרות</Chip>
            <Chip delay={4.4}>♿ נגישות</Chip>
            <Chip delay={4.7}>🚌 זמן הגעה</Chip>
          </div>
          <p className="tv-up text-[34px] leading-snug text-ink" style={d(5.2)}>
            3 שעות גלילה… וכולם נרדמו 😴
          </p>
        </div>
      </div>
    </Slide>
  ),
  // 1. The solution
  () => (
    <Slide>
      <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
        <div className="tv-pop w-[620px]"><Logo className="w-full" priority /></div>
        <p className={`tv-up ${T} text-[56px]`} style={d(0.8)}>פחות גלילה, יותר יוצאים</p>
        <p className="tv-up max-w-[900px] text-[32px] leading-snug text-ink" style={d(1.6)}>
          Triple מתכננת את <b className="text-clay">היציאה המושלמת</b>: לפי מה שכולם רוצים, עם ציון שקוף, בלי ויכוחים.
        </p>
      </div>
    </Slide>
  ),
  // 2. Step 1: choose a route
  () => (
    <Slide>
      <StepBadge n={1}>בוחרים מסלול</StepBadge>
      <div className="grid flex-1 grid-cols-2 gap-10">
        <div className="tv-in flex flex-col items-center justify-center gap-3 rounded-[32px] border-2 border-forest bg-forest p-8 text-center text-cream" style={{ ...d(0.4), boxShadow: "6px 8px 0 #2b402b" }}>
          <span className="text-[90px]">👯</span>
          <b dir="ltr" className="font-round text-[46px]">inner circle</b>
          <p className="text-[30px]">מתכננים עם החברים</p>
        </div>
        <div className="tv-in flex flex-col items-center justify-center gap-3 rounded-[32px] border-2 border-forest bg-white p-8 text-center" style={{ ...d(1.2), boxShadow: "6px 8px 0 #3d5a3c" }}>
          <span className="text-[90px]">🌍</span>
          <b dir="ltr" className="font-round text-[46px] text-clay">open circle</b>
          <p className="text-[30px] text-ink">מצטרפים ליציאה פתוחה</p>
        </div>
      </div>
    </Slide>
  ),
  // 3. Step 2: create + invite
  () => (
    <Slide>
      <StepBadge n={2}>פותחים יציאה ושולחים קישור</StepBadge>
      <div className="flex flex-1 items-center justify-center">
        <Frame url="team09-olive.vercel.app/inner" className="tv-up w-[860px]">
          <div className="flex flex-col gap-5 p-8">
            <div className="rounded-2xl border-2 border-forest bg-white px-5 py-3 text-[28px]">
              <span className="text-[18px] text-soft">שם היציאה</span>
              <br />
              חוגגים סוף מבחנים 🎉
            </div>
            <div className="tv-pop self-start rounded-full border-2 border-forest bg-forest px-8 py-3 text-[28px] text-cream" style={d(1)}>
              יצירת יציאה ←
            </div>
            <div className="tv-pop flex items-center gap-3 rounded-2xl bg-mist p-4 text-[24px]" style={d(2)}>
              <span dir="ltr" className="flex-1 truncate text-left text-forest">team09-olive.vercel.app/o/k3x9</span>
              <span className="tv-tap rounded-full bg-clay px-5 py-1.5 text-cream">📋 העתקה</span>
              <span className="rounded-full bg-[#25d366] px-5 py-1.5 text-white">שליחה</span>
            </div>
          </div>
        </Frame>
      </div>
    </Slide>
  ),
  // 4. Step 3: questionnaire
  () => (
    <Slide>
      <StepBadge n={3}>כל אחד עונה על שאלון קצר</StepBadge>
      <div className="flex flex-1 items-center justify-center">
        <Frame url="team09-olive.vercel.app/o/k3x9/join" className="tv-up w-[900px]">
          <div className="flex flex-col gap-5 p-8">
            <div>
              <div className="flex justify-between text-[22px] text-soft"><span>שלב 3 מתוך 7</span><span>בלי פרופיל, בלי הקדמות</span></div>
              <div className="mt-2 h-4 rounded-full bg-mist"><div className="tv-bar h-4 rounded-full bg-forest" style={{ ["--w" as string]: "43%", ...d(0.4) }} /></div>
            </div>
            <p className="text-[30px] font-bold text-forest">מה בא לכם לעשות?</p>
            <div className="flex flex-wrap gap-3">
              <Chip on delay={0.8}>🍝 מסעדות ואוכל</Chip>
              <Chip delay={1.1}>🎳 באולינג</Chip>
              <Chip on delay={1.4}>🧗 ספורט ופעילות</Chip>
              <Chip delay={1.7}>🔐 חדרי בריחה</Chip>
              <Chip delay={2}>🎬 קולנוע</Chip>
            </div>
            <div className="flex flex-wrap gap-3 text-[24px]">
              <Chip on delay={2.6}>♿ נגישות חובה</Chip>
              <Chip delay={2.9}>🕎 כשר</Chip>
              <Chip on delay={3.2}>💸 עד 60 ₪</Chip>
            </div>
            <p className="tv-up rounded-2xl bg-blush/60 px-5 py-3 text-[24px] text-ink" style={d(3.8)}>🔒 התשובות פרטיות: רואים רק מי מילא, לא מה.</p>
          </div>
        </Frame>
      </div>
    </Slide>
  ),
  // 5. Step 4: Smart Match
  () => (
    <Slide>
      <StepBadge n={4}>Smart Match מחשב, ומראה למה</StepBadge>
      <div className="grid flex-1 grid-cols-3 gap-8">
        {[
          ["קיר טיפוס Vking", "sport", 94, "tv-in"],
          ["באולינג רמת גן", "bowling", 88, "tv-in"],
          ["סינמטק תל אביב", "cinema", 81, "tv-in"],
        ].map(([name, cat, score], i) => (
          <div key={name as string} className="tv-in flex flex-col overflow-hidden rounded-[28px] border-2 border-forest bg-white" style={{ ...d(0.4 + i * 0.5), boxShadow: "5px 7px 0 #3d5a3c" }}>
            <VenueArt category={cat as string} name={name as string} className="h-[190px]" />
            <div className="flex flex-col gap-3 p-5">
              <div className="flex items-center justify-between">
                <b className="font-round text-[28px] text-forest">{name}</b>
                <span className="rounded-full bg-forest px-4 py-1 text-[26px] font-bold text-cream">{score}</span>
              </div>
              <div className="h-3 rounded-full bg-mist"><div className="tv-bar h-3 rounded-full bg-clay" style={{ ["--w" as string]: `${score}%`, ...d(1.2 + i * 0.5) }} /></div>
              {i === 0 && (
                <ul className="tv-up flex flex-col gap-1 text-[22px] text-forest" style={d(2.4)}>
                  <li>✓ מתאים לכל המשתתפים</li>
                  <li>✓ בתוך התקציב</li>
                  <li>✓ נגיש</li>
                </ul>
              )}
            </div>
          </div>
        ))}
      </div>
      <p className="tv-up text-center text-[22px] text-soft" style={d(3)}>ציונים לדוגמה · כל מקום מקבל תמונה שמתאימה לפעילות שלו</p>
    </Slide>
  ),
  // 6. Step 5: vote
  () => (
    <Slide>
      <StepBadge n={5}>מצביעים, ויש יציאה!</StepBadge>
      <div className="flex flex-1 flex-col items-center justify-center gap-8">
        <div className="flex gap-8">
          {[["נ", "ניצן"], ["ד", "דנה"], ["מ", "מעיין"]].map(([l, n], i) => (
            <div key={n} className="tv-pop flex flex-col items-center gap-2" style={d(0.4 + i * 0.7)}>
              <span className="font-round grid h-24 w-24 place-items-center rounded-full border-2 border-forest bg-forest text-[48px] text-cream">{l}</span>
              <b className="text-[26px] text-forest">{n}</b>
              <span className="rounded-full bg-mist px-4 py-1 text-[22px]">👍 קיר טיפוס</span>
            </div>
          ))}
        </div>
        <div className="tv-pop rounded-[28px] border-2 border-forest bg-forest px-12 py-6 text-center text-cream" style={{ ...d(3), boxShadow: "6px 8px 0 #2b402b" }}>
          <b className="font-round text-[46px]">🎉 נבחר: קיר טיפוס Vking</b>
        </div>
        <p className="tv-up text-[28px] text-ink" style={d(3.8)}>אין רוב? מצביעים שוב רק על מה שנבחר. בלי דרמה.</p>
      </div>
      {Array.from({ length: 36 }).map((_, i) => (
        <i key={i} className="tv-confetti" style={{ insetInlineStart: `${(i * 29) % 100}%`, background: ["#d9774b", "#3d5a3c", "#f6d9c7", "#a9bf9f", "#e9c46a"][i % 5], animationDelay: `${3 + (i % 12) * 0.12}s` }} />
      ))}
    </Slide>
  ),
  // 7. Step 6: taxi
  () => (
    <Slide>
      <StepBadge n={6}>מגיעים ביחד: מונית משותפת 🚕</StepBadge>
      <div className="flex flex-1 flex-col items-center justify-center gap-8">
        <div className="relative h-28 w-full overflow-hidden">
          <div className="absolute top-0 text-[96px]" style={{ animation: "tv-drive 4.5s ease-in-out both" }}>🚕💨</div>
        </div>
        <div className="grid w-[900px] grid-cols-3 gap-6">
          {[["~70 ₪", "לכל אחד, הלוך וחזור"], ["4", "מקומות במונית"], ["~50 דק׳", "זמן נסיעה כולל"]].map(([a, b], i) => (
            <div key={a} className="tv-pop rounded-[24px] border-2 border-forest bg-white p-6 text-center" style={{ ...d(1 + i * 0.5), boxShadow: "5px 7px 0 #3d5a3c" }}>
              <b className="font-round block text-[50px] text-forest">{a}</b>
              <span className="text-[24px] text-soft">{b}</span>
            </div>
          ))}
        </div>
        <p className="tv-up rounded-full bg-blush px-6 py-2 text-[24px] text-ink" style={d(3)}>הדמיה: אומדן מחיר, נהג לדוגמה</p>
      </div>
    </Slide>
  ),
  // 8. Open circle
  () => (
    <Slide>
      <StepBadge n={7}>open circle: יציאה פתוחה, בטוחה 🛡️</StepBadge>
      <div className="grid flex-1 grid-cols-2 items-center gap-10">
        <div className="flex flex-col gap-4 text-[30px]">
          <div className="tv-in rounded-[24px] border-2 border-forest bg-white p-5" style={{ ...d(0.4), boxShadow: "5px 7px 0 #3d5a3c" }}>🙋‍♀️ בקשת הצטרפות ← ✅ היוצר/ת מאשר/ת</div>
          <div className="tv-in rounded-[24px] border-2 border-forest bg-white p-5" style={{ ...d(1.2), boxShadow: "5px 7px 0 #3d5a3c" }}>🪪 אימות גיל <span className="demo-badge">הדמיה</span></div>
        </div>
        <ul className="flex flex-col gap-4 text-[32px] text-forest">
          {["📍 נפגשים רק במקום ציבורי", "🚩 דיווח וחסימה בלחיצה", "💬 בלי צ׳אט פרטי עם זרים"].map((t, i) => (
            <li key={t} className="tv-up rounded-2xl bg-mist px-6 py-4" style={d(2 + i * 0.7)}>{t}</li>
          ))}
        </ul>
      </div>
    </Slide>
  ),
  // 9. Finale
  () => (
    <Slide bg="bg-mist">
      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <div className="flex items-end justify-center gap-14 [&_svg]:!h-[330px]">
          <Girl who="dana" />
          <Girl who="nitzan" />
          <Girl who="maayan" />
        </div>
        <h2 className="tv-pop tv-glow font-round text-[64px] text-clay" style={d(0.4)}>תבחרו בנו!!!</h2>
        <p className="tv-pop font-round text-[44px] text-forest" style={d(1.2)}>צוות TRIPLE מקום ראשון!!!!!!! 🏆</p>
      </div>
    </Slide>
  ),
];

// The narrator says everything on screen, like a friend telling a story.
// (English words are written the way they sound in Hebrew so the voice pronounces them well.)
const NARRATION = [
  "היי! בואו נדבר רגע על הבעיה. יום שישי בלילה, הקבוצה בצ'אט, ומישהי שואלת: אז מה עושים? לא יודעת, מה איתכם? לא משנה לי. רק לא יקר, ושיהיה כשר! ונגיש, ושלא רחוק! כל אחד עם תקציב אחר, כשרות אחרת, נגישות אחרת וזמן הגעה אחר. ואחרי שלוש שעות של גלילה, כולם פשוט נרדמו. נשמע מוכר, נכון?",
  "אז הנה הפתרון: טריפל! פחות גלילה, יותר יוצאים. טריפל מתכננת את היציאה המושלמת בשבילכם, לפי מה שכולם רוצים, עם ציון שקוף, ובלי ויכוחים. בואו נראה איך משתמשים.",
  "שלב ראשון: בוחרים מסלול. אינר סירקל, כשמתכננים עם החברים שלכם. או אופן סירקל, כשרוצים להצטרף ליציאה פתוחה של אחרים.",
  "שלב שני: פותחים יציאה, נותנים לה שם, ושולחים לחברים קישור. הם מצטרפים בלחיצה, וזהו!",
  "שלב שלישי: כל אחד עונה על שאלון קצר. מה בא לו לעשות, אם הנגישות חובה, אם צריך כשר, וכמה הוא מוכן להוציא. והכי חשוב: התשובות פרטיות. רואים רק מי מילא, לא מה.",
  "שלב רביעי: סמארט מאץ' עושה את העבודה! הוא זורק החוצה מקומות שלא מתאימים למישהו, ונותן לכל מקום שנשאר ציון שקוף. כאן, למשל, קיר טיפוס עם תשעים וארבע! ורואים בדיוק למה: מתאים לכל המשתתפים, בתוך התקציב, ונגיש. אלה ציונים לדוגמה, וכל מקום מקבל תמונה שמתאימה לפעילות שלו.",
  "שלב חמישי: מצביעים, ויש יציאה! כולם רואים בזמן אמת מי בחר מה. אם יש רוב, היציאה נסגרת, עם קונפטי! ואם אין רוב? לא נורא, מצביעים שוב, רק על מה שנבחר. בלי דרמה.",
  "שלב שישי: מגיעים ביחד! פותחים מונית משותפת, הלוך וחזור. בערך שבעים שקלים לכל אחד, ארבעה מקומות, ובערך חמישים דקות נסיעה כוללת. זו הדמיה, אז המחיר הוא אומדן והנהג הוא נהג לדוגמה.",
  "ושלב שבע: אופן סירקל, יציאה פתוחה, ובטוחה! מבקשים להצטרף, והיוצר מאשר. יש אימות גיל, הדמיה כמובן. נפגשים רק במקום ציבורי, אפשר לדווח ולחסום בלחיצה, ואין צאט פרטי עם זרים.",
  "ואלה אנחנו! דנה, ניצן ומעיין! תבחרו בנו! צוות טריפל, מקום ראשון! או ליתר דיוק: תבחרו בניצן, דנה ומעיין, המנצחות! או בקיצור: צוות טריפל!",
];

// Pick the most natural Hebrew voice available (online/natural voices first, female names preferred).
function pickVoice(): SpeechSynthesisVoice | undefined {
  const he = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("he"));
  const rank = (v: SpeechSynthesisVoice) =>
    (/online|natural|neural/i.test(v.name) ? 4 : 0) + (/hila|hadas|female|carmit|גילה|הילה/i.test(v.name) ? 2 : 0) + (/google/i.test(v.name) ? 1 : 0);
  return he.sort((x, y) => rank(y) - rank(x))[0];
}

// Speak a scene sentence by sentence with a different tone for questions and exclamations.
function speakScene(text: string, onDone: () => void): () => void {
  const synth = window.speechSynthesis;
  const parts = text.match(/[^.!?:]+[.!?:]*/g)?.map((x) => x.trim()).filter(Boolean) ?? [text];
  let i = 0;
  let stopped = false;
  const next = () => {
    if (stopped) return;
    if (i >= parts.length) return onDone();
    const part = parts[i++];
    const u = new SpeechSynthesisUtterance(part);
    u.lang = "he-IL";
    const v = pickVoice();
    if (v) u.voice = v;
    const excited = part.endsWith("!");
    const asking = part.endsWith("?");
    // Natural conversational speed (about 170 words per minute) and a gentle, almost flat pitch.
    u.rate = excited ? 1.2 : asking ? 1.12 : 1.15;
    u.pitch = excited ? 1.08 : 1.0;
    u.volume = 1;
    const go = () => setTimeout(next, excited ? 90 : 160);
    u.onend = go;
    u.onerror = go;
    synth.speak(u);
  };
  next();
  return () => {
    stopped = true;
    synth.cancel();
  };
}

export function TripleVideo() {
  const [scene, setScene] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [sound, setSound] = useState(false);
  const [ready, setReady] = useState({ t: false, s: true });
  const [scale, setScale] = useState(0.5);
  const box = useRef<HTMLDivElement>(null);
  const playingRef = useRef(true);
  const last = SCENES.length - 1;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / W));
    ro.observe(el);
    setScale(el.clientWidth / W);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const voice = sound && typeof window !== "undefined" && "speechSynthesis" in window;
    setReady({ t: false, s: !voice });
    const timer = setTimeout(() => setReady((r) => ({ ...r, t: true })), SCENE_MS);
    const failsafe = setTimeout(() => setReady({ t: true, s: true }), 60000);
    let stop = () => {};
    if (voice) {
      window.speechSynthesis.cancel();
      stop = speakScene(NARRATION[scene], () => setReady((r) => ({ ...r, s: true })));
      if (!playingRef.current) window.speechSynthesis.pause();
    }
    return () => {
      clearTimeout(timer);
      clearTimeout(failsafe);
      stop();
    };
  }, [scene, sound]);

  useEffect(() => {
    playingRef.current = playing;
    if (sound && "speechSynthesis" in window) {
      if (playing) window.speechSynthesis.resume();
      else window.speechSynthesis.pause();
    }
  }, [playing, sound]);

  useEffect(() => {
    if (playing && ready.t && ready.s && scene < last) setScene((x) => x + 1);
  }, [ready, playing, scene, last]);

  return (
    <div className="flex flex-col gap-3">
      <style>{CSS}</style>
      <div ref={box} className="relative w-full overflow-hidden rounded-[2rem] border-2 border-forest bg-cream" style={{ aspectRatio: "16 / 9", boxShadow: "6px 8px 0 #3d5a3c" }}>
        <div key={scene} dir="rtl" className="absolute right-0 top-0 overflow-hidden" style={{ width: W, height: H, transform: `scale(${scale})`, transformOrigin: "top right" }}>
          {SCENES[scene]()}
        </div>
      </div>
      <p className="rounded-2xl bg-mist p-3 text-center text-sm text-forest">🎙️ {NARRATION[scene]}</p>
      <div className="flex items-center gap-2">
        {SCENES.map((_, i) => (
          <button key={i} onClick={() => setScene(i)} aria-label={`סצנה ${i + 1}`} className={`h-2 flex-1 rounded-full ${i <= scene ? "bg-forest" : "bg-mist"}`} />
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <button className="btn btn-clay !py-1.5" onClick={() => setSound((v) => !v)}>
          {sound ? "🔇 כיבוי קריינות" : "🔊 הפעלת קריינות"}
        </button>
        <button className="btn btn-ghost !py-1.5" onClick={() => setScene((x) => Math.max(0, x - 1))}>→ אחורה</button>
        <button className="btn btn-ghost !py-1.5" onClick={() => setPlaying((v) => !v)}>{playing ? "⏸ עצירה" : "▶ המשך"}</button>
        <button className="btn btn-ghost !py-1.5" onClick={() => setScene((x) => Math.min(last, x + 1))}>קדימה ←</button>
        <button className="btn btn-primary !py-1.5" onClick={() => { setScene(0); setPlaying(true); }}>🔁 מההתחלה</button>
      </div>
      <p className="text-center text-xs text-soft">הקול נשמע לפי הקול העברי שמותקן במכשיר. אם אין קול, הכתוביות מופיעות למעלה.</p>
    </div>
  );
}
