// DEMO DATA ONLY. Places, prices, accessibility and travel times here are invented
// to demonstrate the matching engine. They are NOT verified real-world information.
// In a real product this file is replaced by a venues database + a maps/transit API.

export type Tri = boolean | null; // null = unknown (not verified)

export type Venue = {
  id: string;
  name: string;
  category: string;
  city: string;
  area: string;
  price: number; // estimated ₪ per person
  hasFood: boolean;
  kosher: boolean;
  celiacSafe: boolean; // separate kitchen / certified, not just "gluten free option"
  glutenFreeOptions: boolean;
  vegetarianOptions: boolean;
  veganOptions: boolean;
  special: boolean; // a "special experience" that costs more
  access: Record<string, Tri>;
  blurb: string;
  // Present only for REAL places (found on the web, with a source). Absent = demo data.
  real?: { address: string; source: string; sourceName: string; checked: string; note: string };
};

type A = Partial<Record<"wheelchair" | "stepFree" | "elevator" | "toilet" | "transitAccess" | "quiet", Tri>>;

const acc = (a: A): Record<string, Tri> => ({
  wheelchair: null,
  stepFree: null,
  elevator: null,
  toilet: null,
  transitAccess: null,
  quiet: null,
  ...a,
});
const FULL = acc({ wheelchair: true, stepFree: true, elevator: true, toilet: true, transitAccess: true });

function v(
  id: string,
  name: string,
  category: string,
  city: string,
  area: string,
  price: number,
  food: Partial<Pick<Venue, "hasFood" | "kosher" | "celiacSafe" | "glutenFreeOptions" | "vegetarianOptions" | "veganOptions">>,
  access: Record<string, Tri>,
  blurb: string,
  special = false,
): Venue {
  return {
    id,
    name,
    category,
    city,
    area,
    price,
    hasFood: false,
    kosher: false,
    celiacSafe: false,
    glutenFreeOptions: false,
    vegetarianOptions: false,
    veganOptions: false,
    ...food,
    special,
    access,
    blurb,
  };
}

const FOOD_ALL = { hasFood: true, vegetarianOptions: true, veganOptions: true, glutenFreeOptions: true };

export const VENUES: Venue[] = [
  // Tel Aviv
  v("ta-bowl", "באולינג הנמל", "bowling", "tel-aviv", "נמל תל אביב", 65, { hasFood: true, vegetarianOptions: true }, { ...FULL, quiet: false }, "8 מסלולים, מוזיקה ושולחנות ישיבה. יש בר נשנושים."),
  v("ta-cinema", "קולנוע הצפון (דמו)", "cinema", "tel-aviv", "צפון העיר", 48, { hasFood: true, kosher: true, vegetarianOptions: true }, { ...FULL, quiet: null }, "אולמות גדולים, מקומות לכיסאות גלגלים בשורות האחרונות."),
  v("ta-escape", "חדר בריחה: המעבדה הסודית", "escape", "tel-aviv", "פלורנטין", 95, {}, acc({ wheelchair: false, stepFree: false, elevator: false, quiet: true }), "חדר בריחה של 60 דקות לקבוצות של 3 עד 6. ירידה במדרגות.", true),
  v("ta-cafe", "קפה רוטשילד", "cafe", "tel-aviv", "שדרות רוטשילד", 45, { ...FOOD_ALL, kosher: true }, acc({ wheelchair: true, stepFree: true, toilet: true, transitAccess: true, quiet: true }), "בית קפה רגוע עם מרפסת על השדרה."),
  v("ta-burger", "בורגר ביץ'", "fastfood", "tel-aviv", "חוף גורדון", 58, { hasFood: true, kosher: true, vegetarianOptions: true, veganOptions: true }, acc({ wheelchair: true, stepFree: true, toilet: false, transitAccess: true, quiet: false }), "המבורגרים מול הים, יש גם המבורגר טבעוני."),
  v("ta-games", "גיימינג זון", "games", "tel-aviv", "מתחם שרונה", 70, { hasFood: true, vegetarianOptions: true }, { ...FULL, quiet: false }, "משחקי מכונה, VR ושולחנות הוקי אוויר."),
  v("ta-paint", "סטודיו צבע וכוס", "creative", "tel-aviv", "יפו", 55, {}, acc({ wheelchair: true, stepFree: true, toilet: true, quiet: true, transitAccess: null }), "סדנת ציור על קרמיקה. לוקחים הביתה את מה שהכנתם."),
  v("ta-park", "פיקניק ואופניים בפארק (דמו)", "nature", "tel-aviv", "פארק הירקון", 0, {}, acc({ wheelchair: true, stepFree: true, toilet: null, transitAccess: true, quiet: true }), "פיקניק על הדשא, השכרת אופניים אפשרית בתשלום."),
  v("ta-pasta", "פסטה בר לבונטין", "food", "tel-aviv", "לבונטין", 75, { ...FOOD_ALL, celiacSafe: true }, acc({ wheelchair: false, stepFree: false, toilet: false, quiet: false }), "מטבח נפרד ללא גלוטן, מתאים לצליאק. כניסה עם 3 מדרגות."),
  v("ta-sushi", "סושי שוק", "food", "tel-aviv", "שוק הכרמל", 85, { hasFood: true, kosher: true, glutenFreeOptions: true, vegetarianOptions: true, veganOptions: true }, acc({ wheelchair: true, stepFree: true, toilet: true, quiet: false, transitAccess: true }), "סושי כשר, אפשר להחליף לרוטב ללא גלוטן.", true),
  v("ta-library", "הספרייה העירונית (דמו)", "study", "tel-aviv", "מרכז העיר", 0, {}, { ...FULL, quiet: true }, "חדרי למידה שקטים לקבוצות. כניסה חופשית."),
  v("ta-museum", "סדנת אמנות לנוער במוזיאון (דמו)", "creative", "tel-aviv", "שדרות שאול המלך", 30, {}, { ...FULL, quiet: true }, "סדנה מודרכת בחללי המוזיאון. מחיר נוער."),
  v("ta-sport", "קיר טיפוס ספייס", "sport", "tel-aviv", "אזור התעשייה", 80, {}, acc({ wheelchair: false, stepFree: true, toilet: true, quiet: false }), "קיר טיפוס עם מדריכים, מתאים למתחילים.", true),

  // Ramat Gan
  v("rg-bowl", "באולינג הקניון (דמו)", "bowling", "ramat-gan", "קניון", 55, { hasFood: true, kosher: true, vegetarianOptions: true }, { ...FULL, quiet: false }, "באולינג בתוך קניון, יש חניה וגישה לתחבורה ציבורית."),
  v("rg-park", "אגם ופארק עירוני (דמו)", "nature", "ramat-gan", "פארק", 0, {}, acc({ wheelchair: true, stepFree: true, toilet: true, transitAccess: true, quiet: true }), "אגם, סירות פדלים בתשלום וטיילת נגישה."),
  v("rg-board", "בית קפה משחקי קופסה", "games", "ramat-gan", "בורסה", 35, { hasFood: true, kosher: true, vegetarianOptions: true, veganOptions: true, glutenFreeOptions: true }, acc({ wheelchair: true, stepFree: true, elevator: true, toilet: true, transitAccess: true, quiet: true }), "מאות משחקי קופסה, 35 ₪ לשולחן כולל שתייה."),
  v("rg-pizza", "פיצה רמת גן", "fastfood", "ramat-gan", "ביאליק", 40, { hasFood: true, kosher: true, vegetarianOptions: true, glutenFreeOptions: true }, acc({ wheelchair: true, stepFree: null, toilet: null, quiet: false }), "פיצה במשולשים, יש בצק ללא גלוטן (לא מתאים לצליאק)."),
  v("rg-cinema", "קולנוע הבורסה (דמו)", "cinema", "ramat-gan", "בורסה", 42, { hasFood: true, vegetarianOptions: true }, { ...FULL, quiet: null }, "קולנוע קטן עם הקרנות מוזלות לנוער."),

  // Rishon
  v("rs-escape", "אסקייפ ראשון", "escape", "rishon", "מערב העיר", 85, {}, acc({ wheelchair: true, stepFree: true, toilet: true, quiet: true, transitAccess: null }), "חדר בריחה נגיש בקומת קרקע.", true),
  v("rs-bowl", "סופרבול ראשון", "bowling", "rishon", "מתחם הבילוי", 50, { hasFood: true, vegetarianOptions: true }, acc({ wheelchair: null, stepFree: null, toilet: null, quiet: false }), "באולינג וביליארד. מידע על נגישות לא זמין."),

  // Modiin
  v("md-park", "פארק העיר מודיעין (דמו)", "nature", "modiin", "מרכז העיר", 0, {}, acc({ wheelchair: true, stepFree: true, toilet: true, quiet: true, transitAccess: true }), "פארק גדול עם אגם ומסלולי הליכה."),
  v("md-escape", "חדר בריחה מודיעין", "escape", "modiin", "אזור התעשייה", 80, {}, acc({ wheelchair: false, stepFree: false, quiet: true }), "שני חדרים בדרגות קושי שונות.", true),

  // Netanya
  v("nt-beach", "חוף נתניה וטיילת", "nature", "netanya", "הטיילת", 0, {}, acc({ wheelchair: true, stepFree: true, toilet: true, quiet: false, transitAccess: true }), "טיילת נגישה ומעלית אל החוף."),
  v("nt-games", "לונה גיימס נתניה", "games", "netanya", "פולג", 60, { hasFood: true, vegetarianOptions: true }, acc({ wheelchair: true, stepFree: true, toilet: true, quiet: false }), "לייזר טאג ומשחקי מכונה."),

  // Jerusalem
  v("jm-escape", "אסקייפ העיר העתיקה", "escape", "jerusalem", "מרכז העיר", 90, {}, acc({ wheelchair: false, stepFree: false, quiet: true }), "חדר בריחה בהשראת מנהרות עתיקות.", true),
  v("jm-cafe", "קפה עמק רפאים", "cafe", "jerusalem", "המושבה הגרמנית", 50, { ...FOOD_ALL, kosher: true }, acc({ wheelchair: true, stepFree: true, toilet: true, quiet: true, transitAccess: true }), "בית קפה כשר חלבי עם אפשרויות טבעוניות."),
  v("jm-shuk", "סיור אוכל במחנה יהודה", "food", "jerusalem", "שוק מחנה יהודה", 70, { hasFood: true, kosher: true, vegetarianOptions: true, veganOptions: true }, acc({ wheelchair: true, stepFree: true, toilet: null, quiet: false, transitAccess: true }), "טועמים 6 דוכנים בשוק."),

  // Haifa
  v("hf-escape", "חדר בריחה הדר", "escape", "haifa", "הדר", 75, {}, acc({ wheelchair: true, stepFree: true, toilet: true, quiet: true }), "חדר בריחה נגיש לכיסא גלגלים."),
  v("hf-games", "משחקיית הקניון (דמו)", "games", "haifa", "גרנד קניון", 65, { hasFood: true, kosher: true, vegetarianOptions: true }, { ...FULL, quiet: false }, "אטרקציות ומשחקים בתוך קניון."),

  // Beer Sheva
  v("bs-cinema", "קולנוע הנגב (דמו)", "cinema", "beer-sheva", "מרכז העיר", 40, { hasFood: true, kosher: true, vegetarianOptions: true }, { ...FULL, quiet: null }, "קולנוע עם הנחות לבני נוער."),
  v("bs-park", "פארק הנחל (דמו)", "nature", "beer-sheva", "פארק הנחל", 0, {}, acc({ wheelchair: true, stepFree: true, toilet: true, quiet: true, transitAccess: true }), "אגם, שבילי אופניים ומדשאות."),
];

const CHECKED = "17.12.2026";

function r(base: Venue, real: NonNullable<Venue["real"]>): Venue {
  return { ...base, real };
}

// REAL places: found on public websites (not Google). Price/hours may have changed: always check at the source.
// Accessibility is left unknown (null) unless the place itself published it.
const REAL_VENUES: Venue[] = [
  r(v("real-rg-bowling", "באולינג רמת גן", "bowling", "ramat-gan", "אצטדיון רמת גן", 39, { hasFood: true }, acc({}), "משחק של 10 תורות לאדם. בסופ״ש 43 ₪, והמשחק השלישי בכל ביקור 10 ₪."), { address: "דרך אבא הלל 301, רמת גן", source: "https://www.rgbowling.com/prices", sourceName: "אתר באולינג רמת גן", checked: CHECKED, note: "מחיר ימי חול (א׳-ה׳)" }),
  r(v("real-ta-alice", "חדר בריחה: אליס בארץ הפלאות", "escape", "tel-aviv", "בית הלל 7", 150, {}, acc({}), "חדר בריחה ל-2 עד 7 משתתפים. המחיר יורד ככל שהקבוצה גדולה יותר.", true), { address: "בית הלל 7, תל אביב", source: "https://www.escaperoom.co.il/tel-aviv-alice", sourceName: "אסקייפ רום ישראל", checked: CHECKED, note: "טווח מחירים 130-180 ₪ לאדם, תלוי בגודל הקבוצה. לבדוק גיל מינימלי" }),
  r(v("real-ta-vking", "קיר טיפוס Vking", "sport", "tel-aviv", "השלושה 3", 65, {}, acc({}), "קיר טיפוס בתל אביב. כניסה יומית.", true), { address: "השלושה 3, קומה 1, תל אביב", source: "https://vking.co.il/", sourceName: "אתר Vking", checked: CHECKED, note: "המחיר באתר ישן, כנראה השתנה. לוודא בטלפון" }),
  r(v("real-ta-cinematheque", "סינמטק תל אביב", "cinema", "tel-aviv", "הארבעה 5", 40, { hasFood: false }, acc({ toilet: true }), "בית קולנוע לסרטי אמנות. הצהרת הנגישות שלו מציינת שירותים נגישים ועמדות שירות נגישות."), { address: "הארבעה 5, תל אביב", source: "https://www.cinema.co.il/%D7%A0%D7%92%D7%99%D7%A9%D7%95%D7%AA/", sourceName: "הצהרת הנגישות של הסינמטק", checked: CHECKED, note: "מקורות שונים נותנים מחיר בין 20 ל-42 ₪. מעלית ומסלולי גישה לא פורטו" }),
  r(v("real-hf-museum", "חדר בריחה: המוזיאון הנטוש", "escape", "haifa", "חיפה", 160, {}, acc({}), "חדר בריחה מפחיד, מתאים מגיל 14.", true), { address: "חיפה (הכתובת המדויקת באתר)", source: "https://www.escaperoom.co.il/haifa-abandoned-museum", sourceName: "אסקייפ רום ישראל", checked: CHECKED, note: "160 ₪ לאדם בזוג, פחות בקבוצה גדולה" }),
  r(v("real-hf-questline", "Questline: חדרי בריחה בחיפה", "escape", "haifa", "חיפה", 125, {}, acc({}), "מתחם חדרי בריחה. מחיר לאדם בקבוצה של חמישה.", true), { address: "חיפה (הכתובת המדויקת באתר)", source: "https://questlineisrael.co.il/", sourceName: "אתר Questline", checked: CHECKED, note: "165 ₪ לאדם בזוג ועד 115 ₪ בקבוצה של שישה ומעלה" }),
  r(v("real-jm-robbery", "חדר בריחה: שוד המאה", "escape", "jerusalem", "דרך חברון", 105, {}, acc({}), "חדר בריחה בסניף אסקייפ רום ירושלים.", true), { address: "דרך חברון 105, ירושלים", source: "https://www.escaperoom.co.il/jerusalem-the-robbery-of-the-century", sourceName: "אסקייפ רום ישראל", checked: CHECKED, note: "טווח 85-125 ₪ לאדם (מחיר מועדון), תלוי בגודל הקבוצה" }),
  r(v("real-jm-kingdom", "חדר בריחה: ממלכה במבחן", "escape", "jerusalem", "גבעת שאול", 140, {}, acc({}), "חדר בריחה בסניף אסקייפ רום ירושלים.", true), { address: "שטנר 3, גבעת שאול, ירושלים", source: "https://www.escaperoom.co.il/jerusalem-the-kingdom", sourceName: "אסקייפ רום ישראל", checked: CHECKED, note: "טווח 120-160 ₪ לאדם במחיר רגיל, תלוי בגודל הקבוצה" }),
  r(v("real-jm-museum", "מוזיאון ישראל", "creative", "jerusalem", "גבעת רם", 27, {}, acc({ wheelchair: true, stepFree: true, toilet: true }), "מוזיאון לאמנות וארכיאולוגיה. ילדים ובני נוער 5-17 במחיר מוזל, וחינם בימי שלישי ושבת."), { address: "שדרות רופין 11, ירושלים", source: "https://www.imj.org.il/content/%D7%9E%D7%97%D7%99%D7%A8%D7%99-%D7%9B%D7%A8%D7%98%D7%99%D7%A1%D7%99%D7%9D", sourceName: "מחירי הכרטיסים של המוזיאון", checked: CHECKED, note: "כניסה למוזיאון ומעברים מותאמים לכיסאות גלגלים ושירותים נגישים (לפי סקירת נגישות). גן הפסלים אינו נגיש. המחיר שונה בין מקורות (27-31 ₪)" }),
  r(v("real-rs-escape", "חדר בריחה: נמלטים", "escape", "rishon", "אצ״ל 6", 140, {}, acc({}), "חדר בריחה בסניף אסקייפ רום ראשון לציון.", true), { address: "אצ״ל 6, ראשון לציון", source: "https://www.escaperoom.co.il/rishon-lezion-prison-break", sourceName: "אסקייפ רום ישראל", checked: CHECKED, note: "160 ₪ לאדם לזוג ועד 120 ₪ בקבוצה של 6-8" }),
  r(v("real-rs-castle", "חדר בריחה: הטירה הנטושה", "escape", "rishon", "משה לוי 9", 120, {}, acc({}), "חדר בריחה במתחם מסתורי (יש גם קריוקי).", true), { address: "משה לוי 9, ראשון לציון", source: "https://mistory.co.il/theabandonedcastle/", sourceName: "אתר מסתורי", checked: CHECKED, note: "120 ₪ לאדם בקבוצה של 4, 110 ₪ מחמישה" }),
  r(v("real-bs-projectx", "חדר בריחה: פרויקט X", "escape", "beer-sheva", "הדסה 53", 140, {}, acc({}), "חדר בריחה בסניף אסקייפ רום באר שבע, קומה 2.", true), { address: "הדסה 53, קומה 2, באר שבע", source: "https://www.escaperoom.co.il/beer-sheva-project-x", sourceName: "אסקייפ רום ישראל", checked: CHECKED, note: "160 ₪ לאדם לזוג ועד 120 ₪ בקבוצה של 6-8" }),
  r(v("real-hf-bowling", "באולינג חוצות המפרץ", "bowling", "haifa", "חוצות המפרץ", 35, { hasFood: true }, acc({}), "באולינג בחיפה. מחיר למשחק לאדם."), { address: "החרושת 6, חוצות המפרץ, חיפה", source: "https://www.israel.com/he/businesses/haifa/bowling/bowling-hutzot-hamifratz", sourceName: "israel.com", checked: CHECKED, note: "35 ₪ בימים א׳-ה׳ אחרי 16:00, 40 ₪ בשישי-שבת" }),
  r(v("real-ta-yarkon", "פארק הירקון", "nature", "tel-aviv", "לאורך נחל הירקון", 0, {}, acc({ wheelchair: true, stepFree: true, toilet: true }), "פארק גדול עם שבילים רחבים, דשאים ופעילויות. הכניסה חופשית."), { address: "פארק הירקון, תל אביב", source: "https://inature.info/wiki/%D7%A4%D7%90%D7%A8%D7%A7_%D7%94%D7%99%D7%A8%D7%A7%D7%95%D7%9F", sourceName: "iNature", checked: CHECKED, note: "שבילים סלולים ושירותים לפי אתרי טיולים. הנגישות משתנה בין חלקי הפארק, וחניה בתשלום" }),
  r(v("real-rg-park", "הפארק הלאומי רמת גן", "nature", "ramat-gan", "פארק קריניצי", 0, {}, acc({ wheelchair: true, stepFree: true, toilet: true }), "פארק גדול עם אגם ומדשאות, פתוח כל היום. הכניסה חופשית. הסירות באגם בתשלום ובשבתות בלבד."), { address: "הפארק הלאומי, רמת גן", source: "https://www.ramat-gan.muni.il/parks/business-units/park-leumi", sourceName: "אתר עיריית רמת גן", checked: CHECKED, note: "לפי העירייה המתחם נגיש לנכים ויש שירותים נגישים. סירות: כ-60-120 ₪, שבת בלבד" }),
  r(v("real-hf-madatech", "מדעטק: מוזיאון המדע בחיפה", "games", "haifa", "הדר הכרמל", 89, {}, acc({}), "מוזיאון מדע וטכנולוגיה אינטראקטיבי, בבניין הטכניון ההיסטורי."), { address: "שמריהו לוין 25, חיפה", source: "https://www.madatech.org.il/times-prices", sourceName: "אתר מדעטק", checked: CHECKED, note: "89 ₪ בקופה מגיל 5. מקורות ישנים מציגים מחירים נמוכים יותר. נגישות לא נמצאה, צריך לברר" }),
  r(v("real-hf-bahai", "הגנים הבהאיים", "nature", "haifa", "הכרמל", 0, {}, acc({}), "גנים מדורגים על הכרמל עם נוף לים. הכניסה חופשית."), { address: "יפה נוף 61, חיפה", source: "https://ganbahai.org.il/he/visit-us-haifa/", sourceName: "האתר הרשמי של הגנים הבהאיים", checked: CHECKED, note: "פתוח בעיקר חמישי-שני בבוקר. מומלץ לבוש צנוע (כתפיים וברכיים מכוסות). מידע הנגישות סותר, לברר בטלפון 04-8313131" }),
  r(v("real-jm-botanic", "הגן הבוטני האוניברסיטאי", "nature", "jerusalem", "גבעת רם", 35, {}, acc({ wheelchair: true }), "גן בוטני עם חממה טרופית ושבילי הליכה. ילדים ובני נוער עד 18 מירושלים נכנסים חינם."), { address: "יהודה בורלא 1, ירושלים", source: "https://www.botanic.co.il/before-you-arrive/", sourceName: "האתר הרשמי של הגן", checked: CHECKED, note: "כרטיס ילד/נוער (3-18): 35 ₪. נגיש ברובו, אבל שבילים צדדיים תלולים ולא נגישים" }),
  r(v("real-jm-zoo", "גן החיות התנ״כי", "nature", "jerusalem", "פארק מנחת", 52, {}, acc({}), "גן חיות עם חיות מהמקרא."), { address: "דרך אהרון שולוב 1, ירושלים", source: "https://www.itraveljerusalem.com/he/attraction/tisch-family-zoological-gardens-the-biblical-zoo", sourceName: "iTravelJerusalem", checked: CHECKED, note: "כרטיס ילד/נוער (3-18) בין 49 ל-64 ₪ לפי המקור. אתר רשמי לא נמצא, צריך לוודא. נגישות לא אומתה" }),
  r(v("real-ta-museum", "מוזיאון תל אביב לאמנות", "creative", "tel-aviv", "שאול המלך", 0, {}, acc({ wheelchair: true }), "מוזיאון לאמנות. כניסה חופשית עד גיל 18."), { address: "שדרות שאול המלך 27, תל אביב", source: "https://www.tiuli.com/attractions/775/%D7%9E%D7%95%D7%96%D7%99%D7%90%D7%95%D7%9F-%D7%AA%D7%9C-%D7%90%D7%91%D7%99%D7%91-%D7%9C%D7%90%D7%9E%D7%A0%D7%95%D7%AA", sourceName: "למטייל בישראל", checked: CHECKED, note: "נוער עד 18 חינם. מבוגר 55 ₪, סטודנט 45 ₪. לפי אתר אחד מונגש לכיסאות גלגלים, יש השאלת כיסאות" }),
  r(v("real-rg-pizza", "פיצה כמעט חינם", "fastfood", "ramat-gan", "ז׳בוטינסקי", 50, { hasFood: true, kosher: true }, acc({}), "פיצריה כשרה."), { address: "ז׳בוטינסקי 89, רמת גן", source: "https://www.rest.co.il/kosher-restaurants/ramat-gan/kosher/cheap/", sourceName: "אתר Rest (רשימת מסעדות)", checked: CHECKED, note: "המחיר הוא אומדן: באתר מסומנת רמת מחיר 1 מתוך 4 (זול), בלי מחיר מנה. כשר לפי האתר. אפשרויות צמחוניות/טבעוניות, גלוטן ונגישות לא צוינו" }),
  r(v("real-rg-burgeranch", "בורגראנץ׳", "fastfood", "ramat-gan", "מרום סנטר", 50, { hasFood: true, kosher: true }, acc({}), "מסעדת המבורגרים כשרה."), { address: "חיים לנדאו 7, מרום סנטר, רמת גן", source: "https://www.rest.co.il/kosher-restaurants/ramat-gan/kosher/cheap/", sourceName: "אתר Rest (רשימת מסעדות)", checked: CHECKED, note: "המחיר הוא אומדן: באתר מסומנת רמת מחיר 1 מתוך 4 (זול), בלי מחיר מנה. כשר לפי האתר. אפשרויות צמחוניות/טבעוניות, גלוטן ונגישות לא צוינו" }),
  r(v("real-rg-hummus-boya", "חומוס בויה", "food", "ramat-gan", "ראש פינה", 60, { hasFood: true, kosher: true }, acc({}), "חומוסיה כשרה."), { address: "ראש פינה 9, רמת גן", source: "https://www.rest.co.il/kosher-restaurants/ramat-gan/kosher/cheap/", sourceName: "אתר Rest (רשימת מסעדות)", checked: CHECKED, note: "המחיר הוא אומדן: באתר מסומנת רמת מחיר 1 מתוך 4 (זול), בלי מחיר מנה. כשר לפי האתר. אפשרויות צמחוניות/טבעוניות, גלוטן ונגישות לא צוינו" }),
  r(v("real-rg-nagisa", "נגיסה סושי בר", "food", "ramat-gan", "דרך בן גוריון", 60, { hasFood: true, kosher: true }, acc({}), "מסעדה אסייתית כשרה."), { address: "דרך בן גוריון 13, רמת גן", source: "https://www.rest.co.il/kosher-restaurants/ramat-gan/kosher/cheap/", sourceName: "אתר Rest (רשימת מסעדות)", checked: CHECKED, note: "המחיר הוא אומדן: באתר מסומנת רמת מחיר 1 מתוך 4 (זול), בלי מחיר מנה. כשר לפי האתר. אפשרויות צמחוניות/טבעוניות, גלוטן ונגישות לא צוינו" }),
  r(v("real-rg-cofix", "קופיקס (cofix)", "cafe", "ramat-gan", "ביאליק", 35, { hasFood: true, kosher: true }, acc({}), "בית קפה כשר."), { address: "ביאליק 46, רמת גן", source: "https://www.rest.co.il/kosher-restaurants/ramat-gan/kosher/cheap/", sourceName: "אתר Rest (רשימת מסעדות)", checked: CHECKED, note: "המחיר הוא אומדן: באתר מסומנת רמת מחיר 1 מתוך 4 (זול), בלי מחיר מנה. כשר לפי האתר. אפשרויות צמחוניות/טבעוניות, גלוטן ונגישות לא צוינו" }),
  r(v("real-rg-falafel", "פלאפל המזרח", "fastfood", "ramat-gan", "מתחם הבורסה", 50, { hasFood: true, kosher: true }, acc({}), "אוכל רחוב כשר."), { address: "תובל 36, מתחם הבורסה, רמת גן", source: "https://www.rest.co.il/kosher-restaurants/ramat-gan/kosher/cheap/", sourceName: "אתר Rest (רשימת מסעדות)", checked: CHECKED, note: "המחיר הוא אומדן: באתר מסומנת רמת מחיר 1 מתוך 4 (זול), בלי מחיר מנה. כשר לפי האתר. אפשרויות צמחוניות/טבעוניות, גלוטן ונגישות לא צוינו" }),
  r(v("real-ta-bukhara", "ארמון בוכרה היפה", "food", "tel-aviv", "שדרות הר ציון", 60, { hasFood: true, kosher: true }, acc({}), "מסעדה בוכרית כשרה."), { address: "שדרות הר ציון 110, תל אביב", source: "https://www.rest.co.il/kosher-restaurants/tel-aviv/kosher/recommended-for-dinner-with-kids/", sourceName: "אתר Rest (רשימת מסעדות)", checked: CHECKED, note: "המחיר הוא אומדן: באתר מסומנת רמת מחיר 1 מתוך 4 (זול), בלי מחיר מנה. כשר לפי האתר. אפשרויות צמחוניות/טבעוניות, גלוטן ונגישות לא צוינו" }),
  r(v("real-ta-pikansin", "פיקנסין", "food", "tel-aviv", "עזריאלי", 60, { hasFood: true, kosher: true }, acc({}), "מסעדה סינית כשרה."), { address: "קניון עזריאלי, דרך מנחם בגין 132, תל אביב", source: "https://www.rest.co.il/kosher-restaurants/tel-aviv/kosher/recommended-for-dinner-with-kids/", sourceName: "אתר Rest (רשימת מסעדות)", checked: CHECKED, note: "המחיר הוא אומדן: באתר מסומנת רמת מחיר 1 מתוך 4 (זול), בלי מחיר מנה. כשר לפי האתר. אפשרויות צמחוניות/טבעוניות, גלוטן ונגישות לא צוינו" }),
  r(v("real-ta-metro-burger", "מטרו בורגר", "fastfood", "tel-aviv", "מקוה ישראל", 50, { hasFood: true, kosher: true }, acc({}), "מסעדת המבורגרים כשרה."), { address: "מקוה ישראל 2, תל אביב", source: "https://www.rest.co.il/kosher-restaurants/tel-aviv/kosher/recommended-for-dinner-with-kids/", sourceName: "אתר Rest (רשימת מסעדות)", checked: CHECKED, note: "המחיר הוא אומדן: באתר מסומנת רמת מחיר 1 מתוך 4 (זול), בלי מחיר מנה. כשר לפי האתר. אפשרויות צמחוניות/טבעוניות, גלוטן ונגישות לא צוינו" }),
  r(v("real-ta-sodukh", "סודוך", "fastfood", "tel-aviv", "קרליבך", 50, { hasFood: true, kosher: true }, acc({}), "אוכל רחוב כשר."), { address: "קרליבך 20, תל אביב", source: "https://www.rest.co.il/kosher-restaurants/tel-aviv/kosher/recommended-for-dinner-with-kids/", sourceName: "אתר Rest (רשימת מסעדות)", checked: CHECKED, note: "המחיר הוא אומדן: באתר מסומנת רמת מחיר 1 מתוך 4 (זול), בלי מחיר מנה. כשר לפי האתר. אפשרויות צמחוניות/טבעוניות, גלוטן ונגישות לא צוינו" }),
  r(v("real-ta-pizzahut", "פיצה האט (רמת החייל)", "fastfood", "tel-aviv", "רמת החייל", 50, { hasFood: true, kosher: true }, acc({}), "פיצריה כשרה."), { address: "הנחושת 1, רמת החייל, תל אביב", source: "https://www.rest.co.il/kosher-restaurants/tel-aviv/kosher/recommended-for-dinner-with-kids/", sourceName: "אתר Rest (רשימת מסעדות)", checked: CHECKED, note: "המחיר הוא אומדן: באתר מסומנת רמת מחיר 1 מתוך 4 (זול), בלי מחיר מנה. כשר לפי האתר. אפשרויות צמחוניות/טבעוניות, גלוטן ונגישות לא צוינו" }),
  r(v("real-ta-double-kitchen", "המטבח הכפול", "food", "tel-aviv", "נחלת בנימין", 60, { hasFood: true, kosher: true }, acc({}), "חומוסיה כשרה."), { address: "נחלת בנימין 2, תל אביב", source: "https://www.rest.co.il/kosher-restaurants/tel-aviv/kosher/recommended-for-dinner-with-kids/", sourceName: "אתר Rest (רשימת מסעדות)", checked: CHECKED, note: "המחיר הוא אומדן: באתר מסומנת רמת מחיר 1 מתוך 4 (זול), בלי מחיר מנה. כשר לפי האתר. אפשרויות צמחוניות/טבעוניות, גלוטן ונגישות לא צוינו" }),
  r(v("real-hf-falafel-zekenim", "פלאפל הזקנים", "fastfood", "haifa", "ואדי ניסנאס", 50, { hasFood: true, kosher: false }, acc({}), "אוכל רחוב."), { address: "ואדי 18, ואדי ניסנאס, חיפה", source: "https://www.rest.co.il/restaurants/haifa/wadi-nisnas/", sourceName: "אתר Rest (רשימת מסעדות)", checked: CHECKED, note: "המחיר הוא אומדן: באתר מסומנת רמת מחיר 1 מתוך 4 (זול), בלי מחיר מנה. כשרות לא צוינה. אפשרויות צמחוניות/טבעוניות, גלוטן ונגישות לא צוינו" }),
  r(v("real-hf-mama", "המסעדה של אמא", "food", "haifa", "ואדי ניסנאס", 60, { hasFood: true, kosher: false }, acc({}), "מסעדה אתיופית."), { address: "הנביאים 20, ואדי ניסנאס, חיפה", source: "https://www.rest.co.il/restaurants/haifa/wadi-nisnas/", sourceName: "אתר Rest (רשימת מסעדות)", checked: CHECKED, note: "המחיר הוא אומדן: באתר מסומנת רמת מחיר 1 מתוך 4 (זול), בלי מחיר מנה. כשרות לא צוינה. אפשרויות צמחוניות/טבעוניות, גלוטן ונגישות לא צוינו" }),
  r(v("real-hf-sky-pizza", "סקאי פיצה", "fastfood", "haifa", "ואדי ניסנאס", 50, { hasFood: true, kosher: false }, acc({}), "פיצריה."), { address: "ח׳ורי 15, ואדי ניסנאס, חיפה", source: "https://www.rest.co.il/restaurants/haifa/wadi-nisnas/", sourceName: "אתר Rest (רשימת מסעדות)", checked: CHECKED, note: "המחיר הוא אומדן: באתר מסומנת רמת מחיר 1 מתוך 4 (זול), בלי מחיר מנה. כשרות לא צוינה. אפשרויות צמחוניות/טבעוניות, גלוטן ונגישות לא צוינו" }),
  r(v("real-rs-mike-burger", "מייק בורגר", "fastfood", "rishon", "קניון הזהב", 50, { hasFood: true, kosher: true }, acc({}), "מסעדת המבורגרים כשרה (למהדרין)."), { address: "סחרוב דוד 17, ראשון לציון", source: "https://www.rest.co.il/kosher-restaurants/rishon-lezion/hamburger/kosher/", sourceName: "אתר Rest (רשימת מסעדות)", checked: CHECKED, note: "המחיר הוא אומדן: באתר מסומנת רמת מחיר 1 מתוך 4 (זול), בלי מחיר מנה. כשר לפי האתר. אפשרויות צמחוניות/טבעוניות, גלוטן ונגישות לא צוינו" }),
];
VENUES.push(...REAL_VENUES);

export const venueById = (id: string | null | undefined) => VENUES.find((x) => x.id === id);

// Approximate door-to-door public transport times in minutes (DEMO estimate, not live data).
const T: Record<string, number> = {
  "tel-aviv|ramat-gan": 20, "tel-aviv|rishon": 30, "tel-aviv|modiin": 45, "tel-aviv|netanya": 45,
  "tel-aviv|jerusalem": 60, "tel-aviv|haifa": 75, "tel-aviv|beer-sheva": 85,
  "ramat-gan|rishon": 40, "ramat-gan|modiin": 50, "ramat-gan|netanya": 45, "ramat-gan|jerusalem": 70,
  "ramat-gan|haifa": 80, "ramat-gan|beer-sheva": 95,
  "rishon|modiin": 50, "rishon|netanya": 70, "rishon|jerusalem": 75, "rishon|haifa": 100, "rishon|beer-sheva": 80,
  "modiin|netanya": 85, "modiin|jerusalem": 40, "modiin|haifa": 110, "modiin|beer-sheva": 110,
  "netanya|jerusalem": 110, "netanya|haifa": 45, "netanya|beer-sheva": 130,
  "jerusalem|haifa": 120, "jerusalem|beer-sheva": 100,
  "haifa|beer-sheva": 160,
};

function transitTime(a: string, b: string) {
  if (a === b) return 20;
  return T[`${a}|${b}`] ?? T[`${b}|${a}`] ?? 150;
}

export type Leg = { minutes: number; mode: string; transfers: number } | null;

// Best estimated trip for one person, given the transport modes they accept.
export function travel(from: string, to: string, modes: string[]): Leg {
  const options: NonNullable<Leg>[] = [];
  const m = modes.length ? modes : ["transit"];
  if (m.includes("walk") && from === to) options.push({ minutes: 20, mode: "walk", transfers: 0 });
  if (m.includes("transit") || m.includes("train")) {
    const t = transitTime(from, to);
    options.push({ minutes: t, mode: m.includes("train") && t >= 40 ? "train" : "transit", transfers: from === to ? 0 : t <= 45 ? 1 : 2 });
  }
  if (m.includes("car")) {
    options.push({ minutes: from === to ? 15 : Math.round(transitTime(from, to) * 0.75), mode: "car", transfers: 0 });
  }
  if (!options.length) return null;
  return options.sort((x, y) => x.minutes - y.minutes)[0];
}
