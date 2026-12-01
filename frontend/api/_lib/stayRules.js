// Minimum / maximum stay by season. The rule is chosen by the check-in date.
// Shared by the booking form (src/lib/stayRules.js re-exports this) and /api/enquiry.
export const STAY_SEASONS = [
  { from: '2027-04-01', to: '2027-09-30', min: 3, max: 30 },
  { from: '2027-10-01', to: '2028-03-15', min: 5, max: 30 },
];

// Check-ins outside the seasons above
export const DEFAULT_STAY = { min: 3, max: 30 };

/** checkIn: 'YYYY-MM-DD' → { min, max } */
export function stayRuleFor(checkIn) {
  if (!checkIn) return null;
  const s = STAY_SEASONS.find(x => checkIn >= x.from && checkIn <= x.to);
  return s ? { min: s.min, max: s.max } : DEFAULT_STAY;
}

/** Range across all seasons, for the hint shown before a check-in date is picked. */
export function stayRuleRange() {
  const all = [...STAY_SEASONS, DEFAULT_STAY];
  const mins = all.map(s => s.min), maxs = all.map(s => s.max);
  const lo = Math.min(...mins), hi = Math.max(...mins), mx = Math.max(...maxs);
  return { min: lo === hi ? String(lo) : `${lo}–${hi}`, max: mx };
}
