"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const SCENE_MS = 6000;

const CSS = `
@keyframes tv-pop{0%{transform:scale(0) rotate(-8deg);opacity:0}70%{transform:scale(1.15) rotate(2deg);opacity:1}100%{transform:scale(1);opacity:1}}
@keyframes tv-in{from{transform:translateX(120%);opacity:0}to{transform:none;opacity:1}}
@keyframes tv-up{from{transform:translateY(60px);opacity:0}to{transform:none;opacity:1}}
@keyframes tv-spin{to{transform:rotate(360deg)}}
@keyframes tv-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
@keyframes tv-shake{0%,100%{transform:rotate(0)}25%{transform:rotate(-6deg)}75%{transform:rotate(6deg)}}
@keyframes tv-bar{from{width:0}to{width:var(--w)}}
@keyframes tv-drive{from{transform:translateX(130%)}to{transform:translateX(-130%)}}
@keyframes tv-fall{0%{transform:translateY(-30px) rotate(0);opacity:1}100%{transform:translateY(420px) rotate(540deg);opacity:0}}
@keyframes tv-wave{0%,100%{transform:rotate(0)}50%{transform:rotate(14deg)}}
@keyframes tv-glow{0%,100%{text-shadow:0 0 0 #c9743f}50%{text-shadow:0 0 24px #c9743f}}
.tv-pop{animation:tv-pop .6s both cubic-bezier(.3,1.4,.5,1)}
.tv-in{animation:tv-in .7s both ease-out}
.tv-up{animation:tv-up .6s both ease-out}
.tv-spin{animation:tv-spin 2s linear infinite}
.tv-bob{animation:tv-bob 1.6s ease-in-out infinite}
.tv-shake{animation:tv-shake .5s ease-in-out infinite}
.tv-bar{animation:tv-bar 1.4s both ease-out}
.tv-glow{animation:tv-glow 1.2s ease-in-out infinite}
.tv-confetti{position:absolute;top:0;width:10px;height:16px;animation:tv-fall 3s both ease-in}
`;

const d = (s: number) => ({ animationDelay: `${s}s` });

function Bubble({ children, delay, mine }: { children: ReactNode; delay: number; mine?: boolean }) {
  return (
    <div className={`tv-pop max-w-[80%] rounded-2xl px-4 py-2 text-lg shadow ${mine ? "self-start bg-forest text-cream" : "self-end bg-white"}`} style={d(delay)}>
      {children}
    </div>
  );
}

function Girl({ who }: { who: "dana" | "nitzan" | "maayan" }) {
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

function Stage({ title, children, bg = "bg-cream" }: { title: ReactNode; children: ReactNode; bg?: string }) {
  return (
    <div className={`relative flex h-full min-h-[inherit] flex-col items-center justify-center gap-5 overflow-hidden p-4 sm:p-6 text-center ${bg}`}>
      <h2 className="tv-up font-round text-3xl text-forest sm:text-5xl">{title}</h2>
      {children}
    </div>
  );
}

const SCENES: (() => ReactNode)[] = [
  // 1. The problem
  () => (
    <Stage title="יום שישי. 22:00. “אז מה עושים?” 😩" bg="bg-sand">
      <div className="flex w-full max-w-md flex-col gap-3">
        <Bubble delay={0.4}>לא יודעת, מה איתכם?</Bubble>
        <Bubble delay={1.2} mine>
          לא משנה לי 🙄
        </Bubble>
        <Bubble delay={2}>רק לא יקר… ושיהיה כשר… ונגיש…</Bubble>
        <Bubble delay={2.8} mine>
          ושלא רחוק! ושלא מלא! 😤
        </Bubble>
      </div>
      <p className="tv-pop text-2xl" style={d(3.6)}>
        <span className="tv-spin inline-block">🕒</span> אחרי 3 שעות גלילה… כולם נרדמו 😴
      </p>
    </Stage>
  ),
  // 2. Idea
  () => (
    <Stage title="הרעיון: Triple 💡">
      <div className="tv-pop font-round text-7xl text-forest sm:text-8xl" style={d(0.3)}>
        Triple
      </div>
      <p className="tv-up text-2xl text-clay" style={d(1)}>
        פחות גלילה, יותר יוצאים
      </p>
      <p className="tv-up max-w-xl text-lg" style={d(1.8)}>
        אתר שמתכנן את <b>היציאה המושלמת</b> בשבילכם: לפי מה שכולם רוצים, עם ציון שקוף, בלי ויכוחים.
      </p>
    </Stage>
  ),
  // 3. Two circles
  () => (
    <Stage title="שתי דרכים לצאת">
      <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
        <div className="tv-in card bg-forest p-6 text-cream" style={d(0.3)}>
          <div className="text-5xl">👯</div>
          <b className="font-round text-2xl">inner circle</b>
          <p className="mt-1">מתכננים עם החברים שלכם</p>
        </div>
        <div className="tv-in card p-6" style={d(1)}>
          <div className="text-5xl">🌍</div>
          <b className="font-round text-2xl text-clay">open circle</b>
          <p className="mt-1">מצטרפים ליציאות פתוחות של אחרים</p>
        </div>
      </div>
    </Stage>
  ),
  // 4. Questionnaire + smart match
  () => (
    <Stage title="Smart Match: כל אחד עונה, האתר מחשב 🧠">
      <div className="flex flex-wrap justify-center gap-2 text-lg">
        {["🍝 אוכל", "💸 תקציב", "♿ נגישות", "🕎 כשר", "🚌 זמן הגעה"].map((t, i) => (
          <span key={t} className="tv-pop rounded-full bg-mist px-4 py-2 text-forest" style={d(0.3 + i * 0.4)}>
            ✓ {t}
          </span>
        ))}
      </div>
      <div className="card w-full max-w-md p-5 text-start tv-up" style={d(2.4)}>
        <div className="flex justify-between font-bold">
          <span>המסעדה המנצחת</span>
          <span className="text-forest">92/100</span>
        </div>
        {[
          ["תחומי עניין", 90],
          ["הוגנות בנסיעה", 80],
          ["תקציב", 100],
        ].map(([l, w], i) => (
          <div key={l as string} className="mt-3 text-sm">
            {l}
            <div className="mt-1 h-3 rounded-full bg-mist">
              <div className="tv-bar h-3 rounded-full bg-forest" style={{ ["--w" as string]: `${w}%`, ...d(2.8 + i * 0.3) }} />
            </div>
          </div>
        ))}
        <p className="mt-3 text-xs text-soft">והכי חשוב: רואים למה, שום קסם שחור.</p>
      </div>
    </Stage>
  ),
  // 5. Vote + confetti
  () => (
    <Stage title="מצביעים… ואם יש רוב, זה סגור! 🎉">
      <div className="flex gap-4 text-5xl">
        {["🙋‍♀️", "🙋", "🙋‍♀️"].map((e, i) => (
          <div key={i} className="tv-pop" style={d(0.3 + i * 0.6)}>
            {e}
            <div className="text-2xl">🍝👍</div>
          </div>
        ))}
      </div>
      <p className="tv-up text-2xl" style={d(2.2)}>
        אין רוב? מצביעים שוב רק על מה שנבחר. בלי דרמה 😌
      </p>
      {Array.from({ length: 30 }).map((_, i) => (
        <i
          key={i}
          className="tv-confetti"
          style={{ insetInlineStart: `${(i * 37) % 100}%`, background: ["#c9743f", "#3d5a3c", "#e8b4a0", "#9bb89a"][i % 4], animationDelay: `${2.4 + (i % 10) * 0.12}s` }}
        />
      ))}
    </Stage>
  ),
  // 6. Taxi
  () => (
    <Stage title="וגם מונית משותפת הלוך וחזור 🚕">
      <div className="relative h-24 w-full overflow-hidden">
        <div className="absolute top-2 text-7xl" style={{ animation: "tv-drive 4.5s ease-in-out both" }}>
          🚕💨
        </div>
      </div>
      <div className="card tv-up grid w-full max-w-lg grid-cols-3 gap-3 p-4 text-sm" style={d(1.2)}>
        <div>
          <b className="block text-xl text-forest">~70 ₪</b>לאדם
        </div>
        <div>
          <b className="block text-xl text-forest">4</b>מקומות
        </div>
        <div>
          <b className="block text-xl text-forest">~50 דק׳</b>הלוך וחזור
        </div>
      </div>
      <p className="text-sm text-soft">(הדמיה: אומדן מחיר, נהג לדוגמה)</p>
    </Stage>
  ),
  // 7. Open circle
  () => (
    <Stage title="open circle: יציאה פתוחה, בטוחה 🛡️">
      <div className="flex flex-wrap items-center justify-center gap-4 text-lg">
        <span className="tv-pop card px-4 py-3" style={d(0.3)}>🙋‍♀️ בקשת הצטרפות</span>
        <span className="tv-pop text-3xl" style={d(1)}>→</span>
        <span className="tv-pop card px-4 py-3" style={d(1.3)}>✅ היוצר/ת מאשר/ת</span>
      </div>
      <ul className="tv-up flex flex-col gap-1 text-lg" style={d(2)}>
        <li>🪪 אימות גיל (הדמיה): אותו גיל, עד חצי שנה יותר</li>
        <li>📍 רק במקום ציבורי · 🚩 דיווח וחסימה</li>
        <li>💬 בלי צ׳אט פרטי עם זרים</li>
      </ul>
    </Stage>
  ),
  // 8. Finale
  () => (
    <Stage title="" bg="bg-mist">
      <div className="flex items-end justify-center gap-2 sm:gap-8">
        <Girl who="dana" />
        <Girl who="nitzan" />
        <Girl who="maayan" />
      </div>
      <h2 className="tv-pop tv-glow font-round text-3xl text-clay sm:text-5xl" style={d(0.4)}>
        תבחרו בנו!!!
      </h2>
      <p className="tv-pop font-round text-2xl text-forest sm:text-4xl" style={d(1.2)}>
        צוות TRIPLE מקום ראשון!!!!!!! 🏆
      </p>
    </Stage>
  ),
];

const NARRATION = [
  "יום שישי, עשר בלילה. החברים שואלים: אז מה עושים? אחד לא יודע, השני רוצה כשר, השלישי רוצה זול, והרביעי רוצה נגיש. אחרי שלוש שעות של גלילה, כולם נרדמו.",
  "אז הנה הרעיון: טריפל. פחות גלילה, יותר יוצאים. אתר שמתכנן את היציאה המושלמת בשבילכם, לפי מה שכולם רוצים, עם ציון שקוף ובלי ויכוחים.",
  "יש שתי דרכים לצאת. אינר סירקל, מתכננים עם החברים שלכם. ואופן סירקל, מצטרפים ליציאות פתוחות של אחרים.",
  "כל אחד עונה על שאלון קצר: אוכל, תקציב, נגישות, כשרות וזמן הגעה. סמארט מאץ' מחשב ונותן ציון שקוף, ואפילו מסביר למה. בלי קסמים.",
  "עכשיו מצביעים. אם יש רוב, היציאה נסגרת עם קונפטי. ואם אין רוב, מצביעים שוב, רק על מה שנבחר. בלי דרמה.",
  "ואם רוצים להגיע ביחד, אפשר לפתוח מונית משותפת, הלוך וחזור. רואים מחיר לאדם, מקומות וזמן נסיעה. זו הדמיה, כמובן.",
  "ביציאה פתוחה, מבקשים להצטרף והיוצר מאשר. יש אימות גיל, נפגשים רק במקום ציבורי, אפשר לדווח ולחסום, ואין צאט פרטי עם זרים.",
  "ואלה אנחנו: דנה, ניצן ומעיין. תבחרו בנו! צוות טריפל, מקום ראשון!",
];

// Soft background music: slow chords + a gentle arpeggio, synthesized in the browser (no audio files).
function startMusic(): () => void {
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx();
  const master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  const chords = [
    [261.63, 329.63, 392.0],
    [220.0, 261.63, 329.63],
    [174.61, 220.0, 261.63],
    [196.0, 246.94, 293.66],
  ];
  const note = (freq: number, t: number, dur: number, vol: number, type: OscillatorType) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.15);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + dur + 0.1);
  };
  let i = 0;
  const bar = () => {
    const t = ctx.currentTime + 0.05;
    const ch = chords[i % chords.length];
    ch.forEach((f) => note(f / 2, t, 3.4, 0.035, "sine"));
    [...ch, ch[1]].forEach((f, k) => note(f * 2, t + k * 0.75, 1.4, 0.02, "triangle"));
    i++;
  };
  bar();
  const id = setInterval(bar, 3000);
  return () => {
    clearInterval(id);
    ctx.close();
  };
}

export function TripleVideo() {
  const [scene, setScene] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [sound, setSound] = useState(false);
  const [ready, setReady] = useState({ t: false, s: true });
  const playingRef = useRef(true);
  const last = SCENES.length - 1;

  // Background music while sound is on.
  useEffect(() => {
    if (!sound || !playing) return;
    return startMusic();
  }, [sound, playing]);

  // Narration + minimum scene time. A scene ends when both the timer and the narration are done.
  useEffect(() => {
    const voice = sound && typeof window !== "undefined" && "speechSynthesis" in window;
    setReady({ t: false, s: !voice });
    const timer = setTimeout(() => setReady((r) => ({ ...r, t: true })), SCENE_MS);
    const failsafe = setTimeout(() => setReady({ t: true, s: true }), 30000);
    if (voice) {
      const synth = window.speechSynthesis;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(NARRATION[scene]);
      u.lang = "he-IL";
      u.rate = 0.95;
      const he = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith("he"));
      if (he) u.voice = he;
      u.onend = () => setReady((r) => ({ ...r, s: true }));
      u.onerror = () => setReady((r) => ({ ...r, s: true }));
      synth.speak(u);
      if (!playingRef.current) synth.pause();
    }
    return () => {
      clearTimeout(timer);
      clearTimeout(failsafe);
      if (voice) window.speechSynthesis.cancel();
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
      <div className="relative min-h-[36rem] w-full overflow-hidden rounded-[2rem] border-4 border-forest bg-cream shadow-xl sm:aspect-video sm:min-h-0" key={scene}>
        {SCENES[scene]()}
      </div>
      <p className="rounded-2xl bg-mist p-3 text-center text-sm text-forest">🎙️ {NARRATION[scene]}</p>
      <div className="flex items-center gap-2">
        {SCENES.map((_, i) => (
          <button key={i} onClick={() => setScene(i)} aria-label={`סצנה ${i + 1}`} className={`h-2 flex-1 rounded-full ${i <= scene ? "bg-forest" : "bg-mist"}`} />
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <button className="btn btn-clay !py-1.5" onClick={() => setSound((v) => !v)}>
          {sound ? "🔇 כיבוי קריינות ומוזיקה" : "🔊 הפעלת קריינות ומוזיקה"}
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
