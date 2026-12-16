/** Free or started-hour tariff v1. Grace is a waiver, not deducted from billed duration. */
export function feePaise(entry: number, exit: number, rate: number, grace: number, cap: number): number {
  if (![entry,exit,rate,grace,cap].every(Number.isSafeInteger) || entry < 0 || exit < entry || exit-entry > 31536000000 || rate < 0 || rate > 10000000 || grace < 0 || grace > 1440 || cap < -1 || cap > 10000000000) throw new Error("Invalid tariff or timestamps");
  const elapsed = exit-entry;
  if (elapsed === 0 || elapsed <= grace*60000 || rate === 0) return 0;
  const fee = Math.ceil(elapsed/3600000)*rate;
  return cap === -1 ? fee : Math.min(fee,cap);
}
