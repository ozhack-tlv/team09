// Shared taxi: ALL numbers here are demo estimates. No real taxi is ordered and the driver is an example.
const DRIVERS = [
  { name: "יוסי כהן", car: "סקודה אוקטביה לבנה", plate: "12-345-67", rating: 4.8 },
  { name: "דינה לוי", car: "טויוטה קורולה כסופה", plate: "23-456-78", rating: 4.9 },
  { name: "אחמד חדאד", car: "יונדאי איוניק שחורה", plate: "34-567-89", rating: 4.7 },
  { name: "מיכל אברהם", car: "קיה נירו כחולה", plate: "45-678-90", rating: 4.9 },
];
export const driverFor = (outingId: number) => DRIVERS[outingId % DRIVERS.length];

const PICKUP_STOP_MIN = 6; // extra minutes for every additional pickup
const BASE = 15; // ₪ per direction
const PER_MIN = 2.2; // ₪ per driving minute

const fmt = (m: number) => {
  const t = ((Math.round(m) % 1440) + 1440) % 1440;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};
const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

export function taxiPlan(riderMinutes: number[], windowFrom: string, durationMin: number) {
  const n = riderMinutes.length;
  const oneWay = n ? Math.max(...riderMinutes) + PICKUP_STOP_MIN * (n - 1) : 0;
  const fare = Math.round(BASE + PER_MIN * oneWay);
  const total = fare * 2; // there and back
  return {
    oneWay,
    roundTripMin: oneWay * 2,
    total,
    perPerson: n ? Math.ceil(total / n) : 0,
    leave: fmt(toMin(windowFrom) - oneWay),
    arrive: windowFrom,
    returnPickup: fmt(toMin(windowFrom) + durationMin),
  };
}
