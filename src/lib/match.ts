// SMART MATCH: the group matching engine.
// 1) hard constraints remove places that break anyone's must-haves
// 2) every remaining place gets a transparent score out of 100, split into parts
// 3) the top places are returned with what they satisfy and what they don't
import { VENUES, travel, type Venue } from "./demo-data";
import { CITIES, accessById, cityLabel, interestById, type Prefs } from "./types";

export type Member = { userId: string; name: string; prefs: Prefs };

export type Part = { key: string; label: string; points: number; max: number; detail: string };
export type TripInfo = { name: string; minutes: number | null; mode: string | null; transfers: number; ok: boolean };

export type Result = {
  venue: Venue;
  score: number;
  parts: Part[];
  met: string[];
  unmet: string[];
  trips: TripInfo[];
  why: string;
};

export type Rejected = { venue: Venue; reasons: string[] };

export type CityOption = { city: string; label: string; max: number; avg: number; times: { name: string; minutes: number | null }[] };

export type TimeAnalysis = { start: string; end: string; fits: string[]; missing: string[] } | null;

export type MatchOutput = {
  results: Result[];
  rejected: Rejected[];
  cities: CityOption[];
  time: TimeAnalysis;
  notes: string[];
  passed: number;
  all: Result[];
};

const FOODISH = ["food", "fastfood", "cafe"];
const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};
const toTime = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const people = (n: number) => (n === 1 ? "משתתף/ת אחד/ת" : `${n} משתתפים`);

function hardCheck(venue: Venue, members: Member[]): string[] {
  const reasons: string[] = [];

  // Only offer kinds of outings that someone in the group actually chose.
  const wanted = FOODISH.includes(venue.category)
    ? members.some((m) => m.prefs.interests.some((i) => FOODISH.includes(i)))
    : members.some((m) => m.prefs.interests.includes(venue.category));
  if (!wanted) reasons.push(`אף אחד בקבוצה לא בחר ב${interestById(venue.category).label}`);

  const overBudget = members.filter((m) => venue.price > m.prefs.budgetMax);
  if (overBudget.length) {
    const lowest = Math.min(...members.map((m) => m.prefs.budgetMax));
    reasons.push(`המחיר המשוער (${venue.price} ₪) גבוה מהתקציב המקסימלי של ${people(overBudget.length)} (הנמוך בקבוצה: ${lowest} ₪)`);
  }

  // Accessibility: required needs must be VERIFIED true. Unknown (null) is not good enough.
  const required = new Set(members.filter((m) => m.prefs.accessRequired).flatMap((m) => m.prefs.access));
  for (const need of required) {
    const val = venue.access[need];
    if (val === false) reasons.push(`${accessById(need).label}: לא קיים במקום (דרישה מחייבת)`);
    else if (val == null) reasons.push(`${accessById(need).label}: אין מידע מאומת (דרישה מחייבת, לכן לא מציגים כמתאים)`);
  }

  if (venue.hasFood) {
    if (members.some((m) => m.prefs.celiac) && !venue.celiacSafe)
      reasons.push(venue.glutenFreeOptions ? "יש מנות ללא גלוטן אבל המקום לא מוגדר כבטוח לצליאק" : "לא מתאים לצליאק");
    if (members.some((m) => m.prefs.kosher) && !venue.kosher) reasons.push("המקום אינו כשר");
    if (members.some((m) => m.prefs.vegan) && !venue.veganOptions) reasons.push("אין אפשרות טבעונית");
    else if (members.some((m) => m.prefs.vegetarian) && !venue.vegetarianOptions) reasons.push("אין אפשרות צמחונית");
  }

  for (const m of members) {
    if (!m.prefs.willingOtherCity && venue.city !== m.prefs.city) {
      reasons.push(`${people(1)} לא מעוניין/ת לצאת מהעיר שלו/ה`);
      break;
    }
  }
  const tooFar = members.filter((m) => {
    const leg = travel(m.prefs.city, venue.city, m.prefs.transport);
    return !leg || leg.minutes > m.prefs.maxTravelMin;
  });
  if (tooFar.length) reasons.push(`זמן הנסיעה המשוער ארוך מהמקסימום של ${people(tooFar.length)}`);

  return reasons;
}

function score(venue: Venue, members: Member[]): Result {
  const n = members.length;
  const met: string[] = [];
  const unmet: string[] = [];
  const parts: Part[] = [];
  const cat = interestById(venue.category);

  // 1. Interests (35)
  let interestSum = 0;
  let full = 0;
  let partial = 0;
  for (const m of members) {
    if (m.prefs.interests.includes(venue.category)) {
      interestSum += 1;
      full++;
    } else if (venue.hasFood && m.prefs.interests.some((i) => FOODISH.includes(i))) {
      interestSum += 0.5;
      partial++;
    }
  }
  const interestPts = Math.round((35 * interestSum) / n);
  parts.push({
    key: "interest",
    label: "תחומי עניין",
    points: interestPts,
    max: 35,
    detail: `${full} מתוך ${n} סימנו "${cat.label}"` + (partial ? `, ול-${partial} נוספים חשוב שאפשר לאכול שם (חצי נקודה)` : ""),
  });
  if (full) met.push(`${full} מתוך ${n} מתעניינים ב${cat.label}`);
  if (partial) met.push("אפשר גם לאכול במקום");
  if (n - full - partial > 0) unmet.push(`${people(n - full - partial)} לא בחרו בסוג הפעילות הזה`);

  // 2. Fair travel (25): based on the person who travels the longest
  const trips: TripInfo[] = members.map((m) => {
    const leg = travel(m.prefs.city, venue.city, m.prefs.transport);
    return { name: m.name, minutes: leg?.minutes ?? null, mode: leg?.mode ?? null, transfers: leg?.transfers ?? 0, ok: !!leg && leg.minutes <= m.prefs.maxTravelMin };
  });
  const maxTrip = Math.max(...trips.map((t) => t.minutes ?? 999));
  const avgTrip = Math.round(trips.reduce((s, t) => s + (t.minutes ?? 0), 0) / n);
  const travelPts = Math.round(25 * Math.min(1, Math.max(0, (120 - maxTrip) / 100)));
  parts.push({ key: "travel", label: "הגעה הוגנת", points: travelPts, max: 25, detail: `הנסיעה הארוכה ביותר: ${maxTrip} דק', ממוצע ${avgTrip} דק'` });
  if (maxTrip <= 35) met.push(`כולם מגיעים תוך ${maxTrip} דקות לכל היותר`);
  else if (maxTrip >= 70) unmet.push(`יש מי שנוסע/ת ${maxTrip} דקות`);

  // 3. Budget comfort (15)
  let comfort = 0;
  for (const m of members) {
    const ratio = venue.price / Math.max(1, m.prefs.budgetMax);
    comfort += venue.price === 0 ? 1 : ratio <= 0.5 ? 1 : 1 - (ratio - 0.5);
  }
  const budgetPts = Math.round((15 * comfort) / n);
  const lowest = Math.min(...members.map((m) => m.prefs.budgetMax));
  parts.push({ key: "budget", label: "נוחות בתקציב", points: budgetPts, max: 15, detail: venue.price === 0 ? "בחינם" : `${venue.price} ₪ לאדם, התקציב הנמוך בקבוצה ${lowest} ₪` });
  met.push(venue.price === 0 ? "פעילות בחינם" : `בתוך התקציב של כולם (${venue.price} ₪ מתוך ${lowest} ₪ לפחות)`);

  // 4. Food (15)
  const dietPeople = members.filter((m) => m.prefs.vegetarian || m.prefs.vegan || m.prefs.glutenFree);
  let foodPts: number;
  let foodDetail: string;
  if (!venue.hasFood) {
    foodPts = 9;
    foodDetail = "אין אוכל במקום (ניטרלי)";
    const hungry = members.filter((m) => m.prefs.interests.some((i) => FOODISH.includes(i))).length;
    if (hungry) unmet.push(`אין אוכל במקום (${people(hungry)} רצו לאכול)`);
  } else {
    const ok = dietPeople.filter(
      (m) => (!m.prefs.vegan || venue.veganOptions) && (!m.prefs.vegetarian || venue.vegetarianOptions) && (!m.prefs.glutenFree || venue.glutenFreeOptions || venue.celiacSafe),
    ).length;
    foodPts = dietPeople.length ? Math.round((15 * ok) / dietPeople.length) : 15;
    foodDetail = dietPeople.length ? `${ok} מתוך ${dietPeople.length} העדפות תזונה מקבלות מענה` : "אין הגבלות תזונה בקבוצה";
    if (members.some((m) => m.prefs.kosher)) met.push("כשר");
    if (members.some((m) => m.prefs.celiac)) met.push("מוגדר כבטוח לצליאק");
    if (dietPeople.length && ok === dietPeople.length) met.push("כל העדפות התזונה מקבלות מענה");
    else if (dietPeople.length) unmet.push(`${people(dietPeople.length - ok)} עם העדפת תזונה ללא מענה מלא`);
    const avoids = members.map((m) => m.prefs.avoid?.trim()).filter(Boolean);
    if (avoids.length) unmet.push(`לבדוק במקום: יש מי שנמנע/ת מ-${avoids.join(", ")}`);
  }
  parts.push({ key: "food", label: "התאמת אוכל", points: foodPts, max: 15, detail: foodDetail });

  // 5. Soft wishes (10)
  let wishes = 0;
  let granted = 0;
  for (const m of members) {
    if (m.prefs.wantsFree) {
      wishes++;
      if (venue.price === 0) granted++;
      else unmet.push("יש מי שהעדיף/ה פעילות בחינם");
    }
    if (m.prefs.payMoreForSpecial && venue.special) {
      wishes++;
      granted++;
    }
    if (!m.prefs.accessRequired) {
      for (const need of m.prefs.access) {
        wishes++;
        if (venue.access[need] === true) granted++;
        else unmet.push(`${accessById(need).label}: ${venue.access[need] === false ? "לא קיים" : "אין מידע"} (הועדף, לא חובה)`);
      }
    }
  }
  const softPts = wishes ? Math.round((10 * granted) / wishes) : 10;
  parts.push({ key: "soft", label: "משאלות נוספות", points: softPts, max: 10, detail: wishes ? `${granted} מתוך ${wishes} משאלות` : "לא היו משאלות נוספות" });
  if (venue.special && members.some((m) => m.prefs.payMoreForSpecial)) met.push("חוויה מיוחדת, כמו שביקשו");

  const required = [...new Set(members.filter((m) => m.prefs.accessRequired).flatMap((m) => m.prefs.access))];
  if (required.length) met.unshift(`עומד בכל דרישות הנגישות המחייבות: ${required.map((r) => accessById(r).icon).join(" ")}`);

  const total = parts.reduce((s, p) => s + p.points, 0);
  const strongest = [...parts].sort((a, b) => b.points / b.max - a.points / a.max).slice(0, 2);
  const why = `המקום עבר את כל התנאים ההכרחיים של ${n} המשתתפים, והכי חזק ב${strongest.map((p) => p.label).join(" וב")}: ${strongest.map((p) => p.detail).join("; ")}.`;

  return { venue, score: total, parts, met, unmet: [...new Set(unmet)], trips, why };
}

function bestTime(members: Member[], from: string, to: string, duration: number): TimeAnalysis {
  const a = toMin(from);
  const b = toMin(to);
  let best: TimeAnalysis = null;
  let bestCount = -1;
  for (let s = a; s + duration <= b; s += 30) {
    const fits = members.filter((m) => toMin(m.prefs.availableFrom) <= s && toMin(m.prefs.availableTo) >= s + duration);
    if (fits.length > bestCount) {
      bestCount = fits.length;
      best = {
        start: toTime(s),
        end: toTime(s + duration),
        fits: fits.map((m) => m.name),
        missing: members.filter((m) => !fits.includes(m)).map((m) => m.name),
      };
    }
  }
  return best;
}

function meetingCities(members: Member[]): CityOption[] {
  return CITIES.map((c) => {
    const times = members.map((m) => ({ name: m.name, minutes: travel(m.prefs.city, c.id, m.prefs.transport)?.minutes ?? null }));
    const vals = times.map((t) => t.minutes ?? 999);
    return { city: c.id, label: cityLabel(c.id), max: Math.max(...vals), avg: Math.round(vals.reduce((s, x) => s + x, 0) / vals.length), times };
  }).sort((x, y) => x.max - y.max || x.avg - y.avg);
}

export function smartMatch(members: Member[], outing: { window_from: string; window_to: string; duration_min: number }): MatchOutput {
  const notes: string[] = [];
  if (!members.length) return { results: [], rejected: [], cities: [], time: null, notes, passed: 0, all: [] };

  const results: Result[] = [];
  const rejected: Rejected[] = [];
  // Only REAL places (found on business websites, each with a source) are offered.
  for (const venue of VENUES.filter((x) => x.real)) {
    const reasons = hardCheck(venue, members);
    if (reasons.length) rejected.push({ venue, reasons });
    else results.push(score(venue, members));
  }
  results.sort((x, y) => y.score - x.score);
  const time = bestTime(members, outing.window_from, outing.window_to, outing.duration_min);
  if (time?.missing.length) notes.push(`אין שעה שמתאימה לכולם. בשעה ${time.start} יכולים ${time.fits.length} מתוך ${members.length}.`);
  if (results.length < 3) notes.push(`רק ${results.length} מקומות עומדים בכל התנאים ההכרחיים של הקבוצה. אפשר לבקש ממשתתפים לשקול להגמיש תנאי שאינו הכרחי.`);

  return { results, rejected, cities: meetingCities(members).slice(0, 4), time, notes, passed: results.length, all: results };
}
