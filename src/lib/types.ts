// Shared types and option lists (safe to import from client and server code).

export type Prefs = {
  interests: string[];
  otherActivity?: string;
  kosher: boolean;
  vegetarian: boolean;
  vegan: boolean;
  glutenFree: boolean;
  celiac: boolean;
  cuisines: string[];
  avoid: string;
  budgetMax: number;
  wantsFree: boolean;
  payMoreForSpecial: boolean;
  city: string;
  maxTravelMin: number;
  willingOtherCity: boolean;
  transport: string[];
  availableFrom: string;
  availableTo: string;
  access: string[];
  accessRequired: boolean;
  accessOther: string;
};

export const defaultPrefs = (city = "tel-aviv"): Prefs => ({
  interests: [],
  otherActivity: "",
  kosher: false,
  vegetarian: false,
  vegan: false,
  glutenFree: false,
  celiac: false,
  cuisines: [],
  avoid: "",
  budgetMax: 80,
  wantsFree: false,
  payMoreForSpecial: false,
  city,
  maxTravelMin: 45,
  willingOtherCity: true,
  transport: ["transit", "walk"],
  availableFrom: "17:00",
  availableTo: "22:00",
  access: [],
  accessRequired: false,
  accessOther: "",
});

export const INTERESTS: { id: string; label: string; icon: string }[] = [
  { id: "food", label: "מסעדות ואוכל", icon: "🍝" },
  { id: "cafe", label: "בתי קפה", icon: "☕" },
  { id: "fastfood", label: "אוכל מהיר", icon: "🍔" },
  { id: "sport", label: "ספורט ופעילות", icon: "⚽" },
  { id: "bowling", label: "באולינג", icon: "🎳" },
  { id: "escape", label: "חדרי בריחה", icon: "🔐" },
  { id: "cinema", label: "קולנוע", icon: "🎬" },
  { id: "games", label: "משחקים ואטרקציות", icon: "🎮" },
  { id: "creative", label: "פעילות יצירתית", icon: "🎨" },
  { id: "study", label: "לימוד משותף", icon: "📚" },
  { id: "nature", label: "טיולים וטבע", icon: "🌿" },
  { id: "chill", label: "בילוי רגוע", icon: "🛋️" },
  { id: "social", label: "מפגש חברתי", icon: "🎉" },
];

export const interestById = (id: string) =>
  INTERESTS.find((i) => i.id === id) ?? { id, label: id, icon: "✨" };

export const CUISINES = [
  { id: "italian", label: "איטלקי" },
  { id: "asian", label: "אסייתי" },
  { id: "burgers", label: "המבורגר" },
  { id: "middle-eastern", label: "ים תיכוני" },
  { id: "dairy", label: "חלבי" },
  { id: "sweets", label: "קינוחים" },
];

export const TRANSPORT = [
  { id: "transit", label: "אוטובוס", icon: "🚌" },
  { id: "train", label: "רכבת", icon: "🚆" },
  { id: "car", label: "רכב פרטי (הסעה)", icon: "🚗" },
  { id: "walk", label: "הליכה", icon: "🚶" },
];

export const ACCESS = [
  { id: "wheelchair", label: "נגישות לכיסא גלגלים", icon: "♿" },
  { id: "stepFree", label: "כניסה ללא מדרגות", icon: "🚪" },
  { id: "elevator", label: "מעלית", icon: "🛗" },
  { id: "toilet", label: "שירותים נגישים", icon: "🚻" },
  { id: "transitAccess", label: "תחבורה ציבורית נגישה בקרבת מקום", icon: "🚏" },
  { id: "quiet", label: "מקום שקט / פחות רועש", icon: "🤫" },
];

export const accessById = (id: string) => ACCESS.find((a) => a.id === id) ?? { id, label: id, icon: "•" };

export const CITIES: { id: string; label: string }[] = [
  { id: "tel-aviv", label: "תל אביב" },
  { id: "ramat-gan", label: "רמת גן" },
  { id: "rishon", label: "ראשון לציון" },
  { id: "modiin", label: "מודיעין" },
  { id: "netanya", label: "נתניה" },
  { id: "jerusalem", label: "ירושלים" },
  { id: "haifa", label: "חיפה" },
  { id: "beer-sheva", label: "באר שבע" },
];

export const cityLabel = (id: string) => CITIES.find((c) => c.id === id)?.label ?? id;

export function normalizePrefs(raw: unknown, city = "tel-aviv"): Prefs {
  const base = defaultPrefs(city);
  if (!raw || typeof raw !== "object") return base;
  return { ...base, ...(raw as Partial<Prefs>) };
}
