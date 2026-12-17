"use client";

import { useState } from "react";
import { ACCESS, CITIES, CUISINES, INTERESTS, TRANSPORT, type Prefs } from "@/lib/types";

// The step-by-step questionnaire. Used both for joining an outing and for editing the profile.
// It submits the whole answer as one JSON field ("prefs") to a server action.

type Props = {
  initial: Prefs;
  action: (formData: FormData) => void | Promise<void>;
  submitLabel: string;
  saveToProfileOption?: boolean;
  hidden?: Record<string, string>;
};

const STEPS = ["פעילות", "אוכל", "זמן", "תקציב", "מיקום", "תחבורה", "נגישות"];

export function PrefsForm({ initial, action, submitLabel, saveToProfileOption, hidden }: Props) {
  const [p, setP] = useState<Prefs>(initial);
  const [step, setStep] = useState(0);
  const [pending, setPending] = useState(false);
  const set = <K extends keyof Prefs>(k: K, v: Prefs[K]) => setP((old) => ({ ...old, [k]: v }));
  const toggle = (k: "interests" | "cuisines" | "transport" | "access", id: string) =>
    setP((old) => ({ ...old, [k]: old[k].includes(id) ? old[k].filter((x) => x !== id) : [...old[k], id] }));

  const stepError =
    step === 0 && !p.interests.length && !p.otherActivity?.trim()
      ? "בחרו לפחות פעילות אחת"
      : step === 2 && p.availableFrom >= p.availableTo
        ? "שעת הסיום צריכה להיות אחרי שעת ההתחלה"
        : step === 5 && !p.transport.length
          ? "בחרו לפחות אמצעי הגעה אחד"
          : null;
  const last = step === STEPS.length - 1;

  return (
    <form action={action} onSubmit={() => setPending(true)} className="card overflow-hidden">
      <input type="hidden" name="prefs" value={JSON.stringify(p)} />
      {hidden && Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}

      {/* Progress */}
      <div className="bg-mist px-5 pt-5 pb-4 sm:px-8">
        <div className="flex gap-1.5">
          {STEPS.map((s, i) => (
            <button
              type="button"
              key={s}
              onClick={() => (i < step || !stepError) && setStep(i)}
              className={`h-2 flex-1 rounded-full transition ${i <= step ? "bg-forest" : "bg-sage/50"}`}
              aria-label={`שלב ${i + 1}: ${s}`}
            />
          ))}
        </div>
        <p className="mt-3 text-sm text-soft">
          שלב {step + 1} מתוך {STEPS.length}: <b className="text-forest">{STEPS[step]}</b>
        </p>
      </div>

      <div key={step} className="rise min-h-[22rem] p-5 sm:p-8">
        {step === 0 && (
          <Section title="מה בא לך לעשות?" hint="אפשר לבחור כמה שרוצים.">
            <div className="flex flex-wrap gap-2">
              {INTERESTS.map((i) => (
                <Chip key={i.id} on={p.interests.includes(i.id)} onClick={() => toggle("interests", i.id)}>
                  {i.icon} {i.label}
                </Chip>
              ))}
            </div>
            <Label text="רעיון אחר? (לא חובה)">
              <input className="field" maxLength={60} value={p.otherActivity ?? ""} onChange={(e) => set("otherActivity", e.target.value)} placeholder="למשל: קריוקי" />
            </Label>
          </Section>
        )}

        {step === 1 && (
          <Section title="אוכל" hint="המידע הזה פרטי: אחרים יראו רק שהצורך קיבל מענה, לא של מי הוא.">
            <div className="flex flex-wrap gap-2">
              <Chip on={p.kosher} onClick={() => set("kosher", !p.kosher)}>✡️ כשר</Chip>
              <Chip on={p.vegetarian} onClick={() => set("vegetarian", !p.vegetarian)}>🥗 צמחוני</Chip>
              <Chip on={p.vegan} onClick={() => set("vegan", !p.vegan)}>🌱 טבעוני</Chip>
              <Chip on={p.glutenFree} onClick={() => set("glutenFree", !p.glutenFree)}>🌾 מעדיף/ה ללא גלוטן</Chip>
            </div>
            <label className="mt-2 flex items-start gap-3 rounded-2xl border-2 border-clay/40 bg-blush/40 p-4">
              <input type="checkbox" className="mt-1 h-5 w-5 accent-clay" checked={p.celiac} onChange={(e) => set("celiac", e.target.checked)} />
              <span>
                <b>צליאק (דרישה רפואית)</b>
                <span className="block text-sm text-soft">נציע רק מקומות שמוגדרים כבטוחים לצליאק, לא רק מקומות עם &quot;מנה ללא גלוטן&quot;.</span>
              </span>
            </label>
            <p className="mt-2 font-semibold">מטבחים שאוהבים</p>
            <div className="flex flex-wrap gap-2">
              {CUISINES.map((c) => (
                <Chip key={c.id} on={p.cuisines.includes(c.id)} onClick={() => toggle("cuisines", c.id)}>
                  {c.label}
                </Chip>
              ))}
            </div>
            <Label text="מאכלים או מרכיבים שאת/ה נמנע/ת מהם">
              <input className="field" maxLength={80} value={p.avoid} onChange={(e) => set("avoid", e.target.value)} placeholder="למשל: פטריות, בוטנים" />
            </Label>
          </Section>
        )}

        {step === 2 && (
          <Section title="מתי את/ה פנוי/ה?" hint="Smart Match ימצא את השעה שמתאימה להכי הרבה משתתפים.">
            <div className="grid grid-cols-2 gap-4">
              <Label text="פנוי/ה מ-">
                <input type="time" className="field" value={p.availableFrom} onChange={(e) => set("availableFrom", e.target.value)} />
              </Label>
              <Label text="עד">
                <input type="time" className="field" value={p.availableTo} onChange={(e) => set("availableTo", e.target.value)} />
              </Label>
            </div>
          </Section>
        )}

        {step === 3 && (
          <Section title="תקציב" hint="אף מקום לא יוצע אם הוא יקר מהמקסימום של מישהו בקבוצה.">
            <Label text={`מקסימום שאני מוכן/ה להוציא: ${p.budgetMax} ₪`}>
              <input type="range" min={0} max={250} step={5} value={p.budgetMax} onChange={(e) => set("budgetMax", Number(e.target.value))} className="w-full accent-forest" />
              <div className="flex justify-between text-xs text-soft">
                <span>0 ₪</span>
                <span>250 ₪</span>
              </div>
            </Label>
            <div className="flex flex-wrap gap-2">
              <Chip on={p.wantsFree} onClick={() => set("wantsFree", !p.wantsFree)}>🆓 מעדיף/ה פעילות בחינם</Chip>
              <Chip on={p.payMoreForSpecial} onClick={() => set("payMoreForSpecial", !p.payMoreForSpecial)}>⭐ מוכן/ה לשלם יותר על חוויה מיוחדת</Chip>
            </div>
          </Section>
        )}

        {step === 4 && (
          <Section title="מיקום" hint="אנחנו שומרים רק עיר, לא כתובת.">
            <Label text="מאיפה את/ה יוצא/ת?">
              <select className="field" value={p.city} onChange={(e) => set("city", e.target.value)}>
                {CITIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </Label>
            <label className="flex items-center gap-2">
              <input type="checkbox" className="h-5 w-5 accent-forest" checked={p.willingOtherCity} onChange={(e) => set("willingOtherCity", e.target.checked)} />
              מוכן/ה להגיע לעיר אחרת
            </label>
          </Section>
        )}

        {step === 5 && (
          <Section title="איך מגיעים?" hint="המערכת מחשבת זמן הגעה לכל אחד, לא רק מרחק.">
            <div className="flex flex-wrap gap-2">
              {TRANSPORT.map((t) => (
                <Chip key={t.id} on={p.transport.includes(t.id)} onClick={() => toggle("transport", t.id)}>
                  {t.icon} {t.label}
                </Chip>
              ))}
            </div>
            <Label text={`זמן נסיעה מקסימלי: ${p.maxTravelMin} דקות`}>
              <input type="range" min={15} max={150} step={5} value={p.maxTravelMin} onChange={(e) => set("maxTravelMin", Number(e.target.value))} className="w-full accent-forest" />
            </Label>
          </Section>
        )}

        {step === 6 && (
          <Section title="נגישות" hint="המידע פרטי. לא נציג מקום כנגיש בלי מידע עליו.">
            <div className="flex flex-wrap gap-2">
              {ACCESS.map((a) => (
                <Chip key={a.id} on={p.access.includes(a.id)} onClick={() => toggle("access", a.id)}>
                  {a.icon} {a.label}
                </Chip>
              ))}
            </div>
            {p.access.length > 0 && (
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <RadioCard on={p.accessRequired} onClick={() => set("accessRequired", true)} title="זה חובה" text="מקום שלא עומד בזה, או שאין עליו מידע, לא יוצע." />
                <RadioCard on={!p.accessRequired} onClick={() => set("accessRequired", false)} title="זה רצוי" text="ייתן עדיפות, אבל לא יפסול מקומות." />
              </div>
            )}
            <Label text="צרכים נוספים (לא חובה)">
              <input className="field" maxLength={100} value={p.accessOther} onChange={(e) => set("accessOther", e.target.value)} />
            </Label>
            {saveToProfileOption && (
              <label className="mt-2 flex items-center gap-2 rounded-2xl bg-mist p-3 text-sm">
                <input type="checkbox" name="saveProfile" defaultChecked className="h-5 w-5 accent-forest" />
                לשמור את התשובות בפרופיל, כדי לא למלא שוב בפעם הבאה
              </label>
            )}
          </Section>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 border-t-2 border-mist p-5 sm:px-8">
        <button type="button" className="btn btn-ghost" onClick={() => setStep((s) => s - 1)} disabled={step === 0}>
          → הקודם
        </button>
        {stepError && <span className="text-sm text-clay">{stepError}</span>}
        {last ? (
          <button key="submit" type="submit" className="btn btn-clay" disabled={pending || !!stepError}>
            {pending ? "שומר..." : submitLabel}
          </button>
        ) : (
          <button key="next" type="button" className="btn btn-primary" disabled={!!stepError} onClick={() => setStep((s) => s + 1)}>
            הבא ←
          </button>
        )}
      </div>
    </form>
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="font-round text-2xl text-forest">{title}</h2>
        {hint && <p className="mt-1 text-sm text-soft">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

function Label({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1 font-semibold">
      {text}
      {children}
    </label>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" className="chip" data-on={on} aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  );
}

function RadioCard({ on, onClick, title, text }: { on: boolean; onClick: () => void; title: string; text: string }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} className={`rounded-2xl border-2 p-3 text-start transition ${on ? "border-forest bg-forest text-cream" : "border-sage bg-white"}`}>
      <b>{title}</b>
      <span className={`block text-sm ${on ? "text-cream/80" : "text-soft"}`}>{text}</span>
    </button>
  );
}
