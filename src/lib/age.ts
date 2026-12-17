// Age rule for open outings: a joiner must be the same age as the person who opened the
// outing, or up to half a year older. Ages are compared in months (birth month, not exact day).
export const MAX_OLDER_MONTHS = 6;

export function monthsOld(birth: string, now = new Date()): number {
  const [y, m] = birth.split("-").map(Number);
  return (now.getFullYear() - y) * 12 + (now.getMonth() + 1 - m);
}

export function validBirth(birth: string): boolean {
  if (!/^\d{4}-\d{2}$/.test(birth)) return false;
  const a = monthsOld(birth);
  return a >= 10 * 12 && a <= 99 * 12;
}

// creatorBirth may be missing (demo users): then the creator is assumed to have just had a birthday.
export function ageRuleOk(creatorAge: number, creatorBirth: string | null, joinerBirth: string): boolean {
  const c = creatorBirth ? monthsOld(creatorBirth) : creatorAge * 12;
  const j = monthsOld(joinerBirth);
  return j >= c && j <= c + MAX_OLDER_MONTHS;
}
