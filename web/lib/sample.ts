import {
  emptyLedger,
  enter,
  close,
  quote,
  settle,
  vehicles,
} from "./demo-sessions.ts";

// Generate a consistent week through the same transitions as manual demo tickets.
// No reads from this function after the tab has a ledger (including an empty one).
export function sampleWeek(now: number) {
  let ledger = emptyLedger();
  const hour = 3600000,
    midnight =
      Math.floor((now + 19800000) / (24 * hour)) * 24 * hour - 19800000;
  const tariff = { rate: 3000, grace: 0, cap: -1 };
  const counts = [8, 12, 9, 16, 13, 19, 10];
  counts.forEach((count, day) => {
    const start = midnight + (day - 6) * 24 * hour;
    const span = Math.max(
      0,
      Math.min(now - start - (day === 6 ? 2 * hour : 0), 16 * hour),
    );
    if (span === 0) return;
    for (let i = 0; i < count; i++) {
      const id = crypto.randomUUID();
      const at = start + Math.floor((span * i) / count);
      const end = at + Math.floor((span / count) * 0.9);
      ledger = enter(ledger, id, vehicles[i % 12], at, tariff);
      ledger = settle(ledger, quote(ledger, id, end), end);
      ledger = close(ledger, id, end);
    }
  });
  for (const [i, bay] of [3, 9, 6, 2, 10, 5, 8, 12].entries()) {
    const id = crypto.randomUUID();
    ledger = enter(
      ledger,
      id,
      vehicles[bay - 1],
      now - (8 - i) * 11 * 60000,
      tariff,
    );
    if (i === 2)
      ledger = settle(ledger, quote(ledger, id, now - 60000), now - 60000);
  }
  return ledger;
}
